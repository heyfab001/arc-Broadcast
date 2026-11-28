"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import {
  useAccount,
  useConnect,
  useDisconnect,
  useBalance,
  Connector,
} from "wagmi";
import { formatUnits } from "viem";
import { ARC_CHAIN_ID, ARC_TESTNET } from "@/config/chains";
import { CONTRACTS } from "@/config/contracts";
import { getErc20Balance, publicClient } from "@/services/broadcastPayment";
import { truncateAddress } from "@/lib/utils";
import { formatArcUsdc, parseWalletErrorMessage } from "@/lib/arc";
import { useArcNetwork } from "./useArcNetwork";
import { showToast } from "@/hooks/useToast";
import { WalletConnectionStatus } from "@/types/wallet";

export function useArcWallet() {
  const { address, isConnected, isConnecting, isReconnecting, connector } = useAccount();
  const { connectAsync, connectors, isPending: isConnectPending } = useConnect();
  const { disconnect } = useDisconnect();
  const {
    currentChainId,
    actualChainId,
    isArcTestnet,
    isWrongNetwork,
    isSwitching,
    switchToArc,
    syncProviderChainId,
  } = useArcNetwork();

  // Direct on-chain balance state using resilient public client
  const [directBalance, setDirectBalance] = useState<{ raw: bigint; formatted: string } | null>(null);
  const [isDirectLoading, setIsDirectLoading] = useState(false);

  const fetchDirectBalance = useCallback(async () => {
    if (!address || !isConnected) {
      setDirectBalance(null);
      return;
    }
    setIsDirectLoading(true);
    try {
      // 1. Fetch real Arc USDC ERC20 balance (contract 0x3600000000000000000000000000000000000000, 6 decimals)
      const res = await getErc20Balance(address as `0x${string}`, CONTRACTS.arcTestnet.usdc);
      if (res && res.raw > BigInt(0)) {
        const valNum = parseFloat(res.formatted);
        setDirectBalance({
          raw: res.raw,
          formatted: valNum.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
        });
        return;
      }

      // 2. Fallback to native balance via direct public client
      const nativeBal = await publicClient.getBalance({ address: address as `0x${string}` });
      if (nativeBal > BigInt(0)) {
        const formatted = formatUnits(nativeBal, 18);
        const valNum = parseFloat(formatted);
        setDirectBalance({
          raw: nativeBal,
          formatted: valNum.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }),
        });
        return;
      }

      setDirectBalance({ raw: BigInt(0), formatted: "0.00" });
    } catch (e) {
      console.warn("[useArcWallet] Error fetching direct balance:", e);
    } finally {
      setIsDirectLoading(false);
    }
  }, [address, isConnected]);

  // Sync direct balance on address or connection change and poll periodically
  useEffect(() => {
    if (isConnected && address) {
      fetchDirectBalance();
      const interval = setInterval(fetchDirectBalance, 15_000);
      return () => clearInterval(interval);
    } else {
      setDirectBalance(null);
    }
  }, [isConnected, address, fetchDirectBalance]);

  // Query real native USDC balance on Arc Testnet via wagmi
  const {
    data: balanceData,
    isLoading: isWagmiLoading,
    isError: isWagmiError,
    refetch: refetchWagmiBalance,
  } = useBalance({
    address: address,
    chainId: ARC_CHAIN_ID,
    query: {
      enabled: isConnected && !!address && isArcTestnet,
      refetchInterval: 60_000,
      refetchIntervalInBackground: false,
    },
  });

  const refetchBalance = useCallback(async () => {
    await Promise.allSettled([
      fetchDirectBalance(),
      refetchWagmiBalance(),
    ]);
  }, [fetchDirectBalance, refetchWagmiBalance]);

  const shortAddress = useMemo(() => {
    return address ? truncateAddress(address, 4) : "";
  }, [address]);

  const connectionStatus: WalletConnectionStatus = useMemo(() => {
    if (isConnecting || isReconnecting || isConnectPending) return "connecting";
    if (!isConnected) return "disconnected";
    if (isWrongNetwork) return "wrong_network";
    return "connected";
  }, [isConnecting, isReconnecting, isConnectPending, isConnected, isWrongNetwork]);

  // Formatted USDC balance: prioritizes direct on-chain query, with wagmi balance as fallback
  const balanceUSDC = useMemo(() => {
    if (!isConnected || !address || isWrongNetwork) return "0.00";
    if (directBalance) return directBalance.formatted;
    if (isWagmiLoading && !balanceData) return "0.00";
    if (isWagmiError || !balanceData) return "0.00";
    return formatArcUsdc(balanceData.value, 4);
  }, [isConnected, address, isWrongNetwork, directBalance, isWagmiLoading, isWagmiError, balanceData]);

  const balanceRaw = directBalance?.raw ?? balanceData?.value ?? BigInt(0);
  const isBalanceLoading = isDirectLoading || isWagmiLoading;
  const isBalanceError = !directBalance && isWagmiError;

  const connectWallet = useCallback(
    async (targetConnector?: Connector): Promise<boolean> => {
      const conn = targetConnector || connectors[0];
      if (!conn) {
        showToast({
          title: "Wallet not found",
          message: "Please install an EVM wallet extension like MetaMask or Rabby.",
          type: "warning",
        });
        return false;
      }

      try {
        // 20-second timeout safeguard to prevent hanging connection states
        const connectPromise = connectAsync({ connector: conn });
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Connection request timed out. Please check your wallet extension.")), 20000)
        );

        await Promise.race([connectPromise, timeoutPromise]);
        showToast({
          title: "Wallet Connected",
          message: `Connected to ${conn.name || "wallet"}.`,
          type: "success",
        });
        return true;
      } catch (err: unknown) {
        const rawMsg = (err as Error)?.message || "";
        const isUserRejected =
          rawMsg.includes("rejected") ||
          rawMsg.includes("denied") ||
          rawMsg.includes("User rejected") ||
          rawMsg.includes("User denied");

        if (isUserRejected) {
          showToast({
            title: "Connection Cancelled",
            message: "Wallet connection was cancelled.",
            type: "warning",
          });
        } else {
          const friendly = parseWalletErrorMessage(err);
          showToast({
            title: "Connection Failed",
            message: friendly,
            type: "error",
          });
        }
        return false;
      }
    },
    [connectAsync, connectors]
  );

  const disconnectWallet = useCallback(() => {
    disconnect();
    showToast({
      title: "Wallet disconnected",
      type: "info",
    });
  }, [disconnect]);

  return {
    address,
    shortAddress,
    isConnected,
    isConnecting: isConnecting || isConnectPending || isReconnecting,
    isDisconnected: !isConnected,
    status: connectionStatus,
    chainId: actualChainId ?? currentChainId,
    actualChainId,
    isArcTestnet,
    isWrongNetwork,
    isSwitching,
    connector,
    connectors,
    balanceUSDC,
    balanceRaw,
    isBalanceLoading,
    isBalanceError,
    refetchBalance,
    connectWallet,
    disconnectWallet,
    switchToArc,
    syncProviderChainId,
    currentNetwork: ARC_TESTNET,
  };
}
