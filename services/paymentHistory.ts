/**
 * Payment History Service
 * Reads real on-chain transaction history using Arc Testnet Explorer indexer API,
 * with fallbacks and in-memory caching for instant page loads.
 */

import {
  createPublicClient,
  http,
  formatUnits,
  Address,
  parseAbiItem,
  decodeEventLog,
  Hex,
} from "viem";
import { ARC_TESTNET_CHAIN } from "@/config/chains";
import { CONTRACTS, DEFAULT_USDC_DECIMALS } from "@/config/contracts";
import { DEFAULT_TOKEN } from "@/config/tokens";
import { Transaction, PaymentStatus } from "@/types/payment";
import { getOnChainClaim } from "./secretPayment";

export const historyPublicClient = createPublicClient({
  chain: ARC_TESTNET_CHAIN,
  transport: http(ARC_TESTNET_CHAIN.rpcUrls.default.http[0], {
    timeout: 10_000,
    retryCount: 2,
  }),
});

interface CachedHistory {
  transactions: Transaction[];
  isBatchDeployed: boolean;
  isSecretDeployed: boolean;
  timestamp: number;
}

const memoryHistoryCache = new Map<string, CachedHistory>();

export function getCachedUserHistory(userAddress: string): CachedHistory | null {
  const key = userAddress.toLowerCase();
  return memoryHistoryCache.get(key) || null;
}

// ABI Event Definitions
const batchEvent = parseAbiItem(
  "event BatchTransfer(address indexed sender, address indexed token, uint256 recipientCount, uint256 totalAmount, bytes32 indexed batchId)"
);
const claimCreatedEvent = parseAbiItem(
  "event ClaimCreated(bytes32 indexed claimId, address indexed sender, address indexed token, uint256 amount, bytes32 secretHash, uint256 expiry)"
);
const claimedEvent = parseAbiItem(
  "event Claimed(bytes32 indexed claimId, address indexed receiver, address indexed token, uint256 amount)"
);
const refundedEvent = parseAbiItem(
  "event Refunded(bytes32 indexed claimId, address indexed sender, address indexed token, uint256 amount)"
);

const BATCH_TRANSFER_TOPIC = "0xd6846f9727cb2bbe6e68232deaa26b853feef0b54e8e5b40a794de58e3383310";
const CLAIM_CREATED_TOPIC = "0x1fed1db9d12dbf0cc284987c55abf6475c6944533a3a084cedd0258a842d8c63";
const CLAIMED_TOPIC = "0x8b1927e0809f1e7682bb8c52fafe4c0445fea47afef60dd27e037e91fd104d2e";
const REFUNDED_TOPIC = "0x2e0668a62a5f556368dca9c7113e20f2852c05155548243804bf714ce72b25a6";

interface ExplorerLog {
  address: string;
  blockNumber: string;
  data: Hex;
  gasPrice: string;
  gasUsed: string;
  logIndex: string;
  timeStamp: string;
  topics: (Hex | null)[];
  transactionHash: Hex;
  transactionIndex: string;
}

async function fetchExplorerLogs(contractAddress: string, topic0: string): Promise<ExplorerLog[]> {
  const url = `https://explorer.testnet.arc.io/api?module=logs&action=getLogs&address=${contractAddress}&fromBlock=0&toBlock=latest&topic0=${topic0}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return [];
  const data = await res.json();
  if (data && Array.isArray(data.result)) {
    return data.result;
  }
  return [];
}

/**
 * Fetches and resolves complete real on-chain transaction history for a wallet.
 */
export async function fetchUserOnChainHistory(
  userAddress: Address,
  bypassCache = false
): Promise<{
  transactions: Transaction[];
  isBatchDeployed: boolean;
  isSecretDeployed: boolean;
}> {
  const normalizedUser = userAddress.toLowerCase() as Address;
  const cached = memoryHistoryCache.get(normalizedUser);

  // Return cached results if valid (< 60s) unless bypass requested
  if (!bypassCache && cached && Date.now() - cached.timestamp < 60_000) {
    return {
      transactions: cached.transactions,
      isBatchDeployed: cached.isBatchDeployed,
      isSecretDeployed: cached.isSecretDeployed,
    };
  }

  const batchContract = CONTRACTS.arcTestnet.batchPayment;
  const secretContract = CONTRACTS.arcTestnet.secretPayment;

  const transactions: Transaction[] = [];

  try {
    // 1. Fetch all logs using the high-performance Arc Explorer indexer API
    const [batchLogsRes, createdLogsRes, claimedLogsRes, refundedLogsRes] = await Promise.allSettled([
      fetchExplorerLogs(batchContract, BATCH_TRANSFER_TOPIC),
      fetchExplorerLogs(secretContract, CLAIM_CREATED_TOPIC),
      fetchExplorerLogs(secretContract, CLAIMED_TOPIC),
      fetchExplorerLogs(secretContract, REFUNDED_TOPIC),
    ]);

    const batchLogs = batchLogsRes.status === "fulfilled" ? batchLogsRes.value : [];
    const createdLogs = createdLogsRes.status === "fulfilled" ? createdLogsRes.value : [];
    const claimedLogs = claimedLogsRes.status === "fulfilled" ? claimedLogsRes.value : [];
    const refundedLogs = refundedLogsRes.status === "fulfilled" ? refundedLogsRes.value : [];

    // 2. Process BatchTransfer events
    for (const rawLog of batchLogs) {
      try {
        const decoded = decodeEventLog({
          abi: [batchEvent],
          data: rawLog.data,
          topics: rawLog.topics.filter(Boolean) as [Hex, ...Hex[]],
        });
        const args = decoded.args as {
          sender: Address;
          token: Address;
          recipientCount: bigint;
          totalAmount: bigint;
          batchId: Hex;
        };

        if (args.sender && args.sender.toLowerCase() === normalizedUser) {
          const timestamp = Number(rawLog.timeStamp) * 1000;
          transactions.push({
            id: `batch-${rawLog.transactionHash}-${args.batchId || "0"}`,
            type: "broadcast",
            status: "confirmed",
            token: DEFAULT_TOKEN,
            amount: formatUnits(args.totalAmount, DEFAULT_USDC_DECIMALS),
            recipientCount: Number(args.recipientCount || 0n),
            senderAddress: args.sender,
            timestamp,
            txHash: rawLog.transactionHash,
            batchId: args.batchId,
            blockNumber: BigInt(rawLog.blockNumber),
          });
        }
      } catch {
        // Skip unparsable log
      }
    }

    // 3. Process ClaimCreated events
    for (const rawLog of createdLogs) {
      try {
        const decoded = decodeEventLog({
          abi: [claimCreatedEvent],
          data: rawLog.data,
          topics: rawLog.topics.filter(Boolean) as [Hex, ...Hex[]],
        });
        const args = decoded.args as {
          claimId: Hex;
          sender: Address;
          token: Address;
          amount: bigint;
          secretHash: Hex;
          expiry: bigint;
        };

        if (args.sender && args.sender.toLowerCase() === normalizedUser) {
          const timestamp = Number(rawLog.timeStamp) * 1000;
          const claimId = args.claimId;

          let status: PaymentStatus = "available";
          try {
            const onChainData = await getOnChainClaim(claimId);
            if (onChainData) {
              if (onChainData.claimed) {
                status = "claimed";
              } else if (onChainData.refunded) {
                status = "refunded";
              } else if (onChainData.isExpired) {
                status = "expired";
              } else {
                status = "available";
              }
            }
          } catch {
            // Keep default status
          }

          transactions.push({
            id: `secret-${rawLog.transactionHash}-${claimId}`,
            type: "secret_pay",
            status,
            token: DEFAULT_TOKEN,
            amount: formatUnits(args.amount, DEFAULT_USDC_DECIMALS),
            senderAddress: args.sender,
            timestamp,
            txHash: rawLog.transactionHash,
            claimId,
            blockNumber: BigInt(rawLog.blockNumber),
            expiryTimestamp: Number(args.expiry || 0n) * 1000,
          });
        }
      } catch {
        // Skip unparsable log
      }
    }

    // 4. Process Claimed events
    for (const rawLog of claimedLogs) {
      try {
        const decoded = decodeEventLog({
          abi: [claimedEvent],
          data: rawLog.data,
          topics: rawLog.topics.filter(Boolean) as [Hex, ...Hex[]],
        });
        const args = decoded.args as {
          claimId: Hex;
          receiver: Address;
          token: Address;
          amount: bigint;
        };

        if (args.receiver && args.receiver.toLowerCase() === normalizedUser) {
          const timestamp = Number(rawLog.timeStamp) * 1000;
          transactions.push({
            id: `claim-${rawLog.transactionHash}-${args.claimId || "0"}`,
            type: "claim",
            status: "claimed",
            token: DEFAULT_TOKEN,
            amount: formatUnits(args.amount, DEFAULT_USDC_DECIMALS),
            targetAddress: args.receiver,
            timestamp,
            txHash: rawLog.transactionHash,
            claimId: args.claimId,
            blockNumber: BigInt(rawLog.blockNumber),
          });
        }
      } catch {
        // Skip unparsable log
      }
    }

    // 5. Process Refunded events
    for (const rawLog of refundedLogs) {
      try {
        const decoded = decodeEventLog({
          abi: [refundedEvent],
          data: rawLog.data,
          topics: rawLog.topics.filter(Boolean) as [Hex, ...Hex[]],
        });
        const args = decoded.args as {
          claimId: Hex;
          sender: Address;
          token: Address;
          amount: bigint;
        };

        if (args.sender && args.sender.toLowerCase() === normalizedUser) {
          const timestamp = Number(rawLog.timeStamp) * 1000;
          transactions.push({
            id: `refund-${rawLog.transactionHash}-${args.claimId || "0"}`,
            type: "refund",
            status: "refunded",
            token: DEFAULT_TOKEN,
            amount: formatUnits(args.amount, DEFAULT_USDC_DECIMALS),
            senderAddress: args.sender,
            timestamp,
            txHash: rawLog.transactionHash,
            claimId: args.claimId,
            blockNumber: BigInt(rawLog.blockNumber),
          });
        }
      } catch {
        // Skip unparsable log
      }
    }

    // 6. Sort newest first
    transactions.sort((a, b) => {
      if (a.blockNumber && b.blockNumber && a.blockNumber !== b.blockNumber) {
        return b.blockNumber > a.blockNumber ? 1 : -1;
      }
      return b.timestamp - a.timestamp;
    });

    const result = {
      transactions,
      isBatchDeployed: true,
      isSecretDeployed: true,
      timestamp: Date.now(),
    };
    memoryHistoryCache.set(normalizedUser, result);

    return result;
  } catch (err: any) {
    console.error("[PaymentHistory] Error fetching history:", err);
    // If cache exists, return it even if expired rather than failing
    if (cached) {
      return cached;
    }
    return {
      transactions: [],
      isBatchDeployed: true,
      isSecretDeployed: true,
    };
  }
}
