"use client";

import React, { useState } from "react";
import { useArcWallet } from "@/hooks/useArcWallet";
import { WalletModal } from "./WalletModal";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ARC_TESTNET } from "@/config/chains";
import { showToast } from "@/hooks/useToast";
import {
  Wallet,
  ChevronDown,
  Copy,
  ExternalLink,
  LogOut,
  Check,
  RefreshCw,
} from "lucide-react";
import { promptUpdateArcNetworkInWallet } from "@/lib/arc";
import { cn } from "@/lib/utils";

export function WalletButton() {
  const {
    isConnected,
    shortAddress,
    address,
    balanceUSDC,
    isBalanceError,
    isBalanceLoading,
    refetchBalance,
    disconnectWallet,
  } = useArcWallet();

  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      showToast({
        title: "Address copied",
        message: "Wallet address copied.",
        type: "success",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast({
        title: "Copy failed",
        message: "Could not copy address.",
        type: "error",
      });
    }
  };

  if (!isConnected) {
    return (
      <>
        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsConnectModalOpen(true)}
          leftIcon={<Wallet className="w-4 h-4" />}
          className="h-10 px-4 text-base font-semibold"
        >
          Connect wallet
        </Button>
        <WalletModal
          isOpen={isConnectModalOpen}
          onClose={() => setIsConnectModalOpen(false)}
        />
      </>
    );
  }

  const explorerUrl = `${ARC_TESTNET.explorerUrl}/address/${address}`;

  return (
    <>
      <button
        onClick={() => setIsDetailsModalOpen(true)}
        className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 hover:border-gray-400 dark:hover:border-slate-600 text-gray-900 dark:text-slate-100 transition-colors shadow-2xs group"
      >
        <span className="font-mono text-base font-semibold text-gray-900 dark:text-white hidden sm:inline">
          {isBalanceError ? "-" : `${balanceUSDC} USDC`}
        </span>
        <span className="hidden sm:inline text-gray-300 dark:text-slate-600">|</span>
        <span className="font-mono text-[15px] text-gray-700 dark:text-slate-300 font-medium">
          {shortAddress}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-500 dark:text-slate-400 group-hover:text-gray-900 dark:group-hover:text-white" />
      </button>

      {/* Wallet Details Modal */}
      <Modal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        title="Wallet account"
        description="Connected to Arc Testnet."
        maxWidth="sm"
      >
        <div className="space-y-4 pt-1 text-base">
          {/* Address Box */}
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Address</span>
              <button
                onClick={handleCopy}
                className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <p className="font-mono text-[15px] font-semibold text-gray-900 dark:text-slate-100 break-all select-all">
              {address}
            </p>
          </div>

          {/* Balance Box */}
          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">USDC Balance</span>
              <button
                type="button"
                onClick={() => refetchBalance()}
                title="Refresh balance"
                className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-slate-200 hover:bg-gray-200 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", isBalanceLoading && "animate-spin text-blue-600 dark:text-blue-400")} />
              </button>
            </div>
            <span className="font-mono font-bold text-gray-900 dark:text-white text-lg">
              {balanceUSDC} USDC
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={async () => {
                const ok = await promptUpdateArcNetworkInWallet();
                if (ok) {
                  showToast({
                    title: "Network Updated",
                    message: "Arc Testnet RPC synchronized in wallet.",
                    type: "success",
                  });
                }
              }}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-100/60 dark:hover:bg-blue-900/50 text-[15px] font-medium text-blue-700 dark:text-blue-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Sync Arc RPC in Wallet
              </span>
              <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5 rounded bg-blue-100/60 dark:bg-blue-900/60">
                Fix RPC
              </span>
            </button>

            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800 text-[15px] font-medium text-gray-700 dark:text-slate-300 transition-colors"
            >
              <span className="flex items-center gap-2">
                <ExternalLink className="w-4 h-4 text-gray-500 dark:text-slate-400" />
                View on ArcScan
              </span>
              <span className="text-gray-400 dark:text-slate-500 font-mono text-xs">↗</span>
            </a>

            <button
              onClick={() => {
                disconnectWallet();
                setIsDetailsModalOpen(false);
              }}
              className="w-full flex items-center justify-between p-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/40 hover:bg-red-100/80 dark:hover:bg-red-900/60 text-[15px] font-semibold text-red-700 dark:text-red-400 transition-colors"
            >
              <span className="flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                Disconnect
              </span>
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
