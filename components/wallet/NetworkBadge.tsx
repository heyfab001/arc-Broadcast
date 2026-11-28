"use client";

import React, { useState } from "react";
import { useArcWallet } from "@/hooks/useArcWallet";
import { ARC_TESTNET } from "@/config/chains";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Check, AlertTriangle, RefreshCw, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function NetworkBadge() {
  const { isConnected, isWrongNetwork, isArcTestnet, isSwitching, switchToArc, actualChainId } = useArcWallet();
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[15px] font-medium text-gray-700 dark:text-slate-300 select-none">
        <span className="w-2 h-2 rounded-full bg-gray-400 dark:bg-slate-500" />
        <span className="hidden sm:inline">Arc Testnet</span>
      </div>
    );
  }

  if (isWrongNetwork) {
    return (
      <>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-200 text-[15px] font-semibold transition-colors"
        >
          {isSwitching ? (
            <RefreshCw className="w-4 h-4 text-amber-600 dark:text-amber-400 animate-spin shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <span>{isSwitching ? "Switching..." : "Switch to Arc Testnet"}</span>
          <ChevronDown className="w-4 h-4 text-amber-700 dark:text-amber-400" />
        </button>

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Wrong network"
          description="Switch your wallet to Arc Testnet to continue."
          maxWidth="sm"
        >
          <div className="space-y-4 pt-1">
            <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/40 text-[15px] space-y-2">
              <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-semibold">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Connected to unsupported chain</span>
              </div>
              <p className="text-sm text-amber-800 dark:text-amber-300">
                Current wallet chain ID: <span className="font-mono font-semibold">{actualChainId ?? "Unknown"}</span>.
                Arc Broadcast requires Arc Testnet (<span className="font-mono font-semibold">5042002</span>).
              </p>
            </div>

            <Button
              variant="primary"
              size="md"
              onClick={async () => {
                const success = await switchToArc();
                if (success) {
                  setIsModalOpen(false);
                }
              }}
              isLoading={isSwitching}
              leftIcon={<RefreshCw className="w-5 h-5" />}
              className="w-full h-12 text-base font-semibold bg-amber-500 hover:bg-amber-600 text-white shadow-none"
            >
              Switch to Arc Testnet
            </Button>
          </div>
        </Modal>
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 hover:border-gray-400 dark:hover:border-slate-600 text-gray-800 dark:text-slate-200 text-[15px] font-semibold transition-colors shadow-2xs"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
        <span>Arc Testnet ✓</span>
        <ChevronDown className="w-4 h-4 text-gray-500 dark:text-slate-400" />
      </button>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Network"
        description="Connected to Arc Testnet."
        maxWidth="sm"
      >
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 text-[15px]">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <div>
                <span className="font-semibold text-gray-900 dark:text-white block">{ARC_TESTNET.name}</span>
                <span className="text-xs text-gray-500 dark:text-slate-400 font-mono">Chain ID: {ARC_TESTNET.id}</span>
              </div>
            </div>
            <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
        </div>
      </Modal>
    </>
  );
}
