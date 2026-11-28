"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { ARC_TESTNET } from "@/config/chains";
import { CONTRACTS } from "@/config/contracts";
import { promptUpdateArcNetworkInWallet } from "@/lib/arc";
import { useArcWallet } from "@/hooks/useArcWallet";
import { showToast } from "@/hooks/useToast";
import {
  Globe,
  Wallet,
  Shield,
  Sliders,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

export default function SettingsPage() {
  const {
    address,
    isConnected,
    isWrongNetwork,
    isSwitching,
    balanceUSDC,
    isBalanceError,
    switchToArc,
    disconnectWallet,
  } = useArcWallet();

  const [notifyOnClaim, setNotifyOnClaim] = useState(true);
  const [autoValidateAddresses, setAutoValidateAddresses] = useState(true);
  const [showDiagnostics, setShowDiagnostics] = useState(false);

  const handleSavePreferences = () => {
    showToast({
      title: "Settings saved",
      message: "Preferences updated.",
      type: "success",
    });
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl">
      {/* Header */}
      <PageHeader
        title="Settings"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Section 1: Network */}
        <GlassCard variant="default" className="p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200 dark:border-slate-800">
            <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Network</h3>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 space-y-3.5 text-base">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                {ARC_TESTNET.name}
              </span>
              <span className="text-sm font-mono text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-2 py-0.5 rounded shadow-2xs font-semibold">
                Chain {ARC_TESTNET.id}
              </span>
            </div>

            <div className="space-y-2.5 text-gray-700 dark:text-slate-300 font-mono text-sm">
              <div className="flex justify-between py-1 border-b border-gray-200/70 dark:border-slate-800">
                <span className="text-gray-500 dark:text-slate-400 font-sans font-medium">RPC</span>
                <span className="truncate max-w-[200px]" title={ARC_TESTNET.rpcUrl}>
                  {ARC_TESTNET.rpcUrl}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-200/70 dark:border-slate-800">
                <span className="text-gray-500 dark:text-slate-400 font-sans font-medium">USDC</span>
                <span className="truncate max-w-[200px]" title={ARC_TESTNET.contracts?.usdcErc20}>
                  {ARC_TESTNET.contracts?.usdcErc20}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500 dark:text-slate-400 font-sans font-medium">Explorer</span>
                <a
                  href={ARC_TESTNET.explorerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5 font-sans font-semibold"
                >
                  <span>ArcScan</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-200/70 dark:border-slate-800">
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  const success = await promptUpdateArcNetworkInWallet();
                  if (success) {
                    showToast({
                      title: "Network Updated",
                      message: "Arc Testnet RPC synchronized in wallet.",
                      type: "success",
                    });
                  } else {
                    showToast({
                      title: "Update Cancelled",
                      message: "Wallet network update was cancelled or unsupported.",
                      type: "warning",
                    });
                  }
                }}
                className="w-full text-xs sm:text-sm font-semibold h-9"
              >
                Sync Arc RPC in Wallet
              </Button>
            </div>
          </div>
        </GlassCard>

        {/* Section 2: Wallet */}
        <GlassCard variant="default" className="p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200 dark:border-slate-800">
            <Wallet className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Wallet</h3>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 space-y-3.5 text-base">
            <div className="flex items-center justify-between">
              <span className="text-gray-500 dark:text-slate-400 font-medium">Status</span>
              <span className="font-semibold">
                {isConnected ? (
                  isWrongNetwork ? (
                    <span className="text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      Wrong network
                    </span>
                  ) : (
                    <span className="text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      Connected
                    </span>
                  )
                ) : (
                  <span className="text-gray-500 dark:text-slate-500">Disconnected</span>
                )}
              </span>
            </div>

            {isConnected && address ? (
              <div className="space-y-2.5 pt-2 border-t border-gray-200/70 dark:border-slate-800">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-slate-400 font-medium">Address</span>
                  <span className="font-mono text-gray-900 dark:text-slate-100 text-sm font-semibold truncate max-w-[200px]">
                    {address}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-gray-500 dark:text-slate-400 font-medium">Balance</span>
                  <span className="font-mono font-bold text-gray-900 dark:text-white">
                    {isBalanceError ? "Unable to load" : `${balanceUSDC} USDC`}
                  </span>
                </div>

                <div className="pt-2 flex gap-2.5">
                  {isWrongNetwork && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => switchToArc()}
                      isLoading={isSwitching}
                      className="flex-1 h-11 text-base bg-amber-500 hover:bg-amber-600 text-white font-semibold shadow-none"
                    >
                      Switch to Arc
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => disconnectWallet()}
                    className="flex-1 h-11 text-base font-semibold"
                  >
                    Disconnect
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-base text-gray-500 dark:text-slate-400">
                Connect your wallet to view details.
              </p>
            )}
          </div>
        </GlassCard>

        {/* Section 3: Security */}
        <GlassCard variant="default" className="p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200 dark:border-slate-800">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Security</h3>
          </div>

          <div className="space-y-3.5 text-base">
            <div className="p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 space-y-1">
              <span className="text-gray-900 dark:text-white font-semibold block text-base">Client-side generation</span>
              <p className="text-gray-600 dark:text-slate-400 text-[15px] leading-relaxed">
                Claim secrets are generated in your browser and never sent to a server.
              </p>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-800">
              <span className="text-gray-900 dark:text-white font-semibold text-base">Address validation</span>
              <button
                type="button"
                onClick={() => setAutoValidateAddresses(!autoValidateAddresses)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  autoValidateAddresses ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-700"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform shadow-2xs ${
                    autoValidateAddresses ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </GlassCard>

        {/* Section 4: Preferences */}
        <GlassCard variant="default" className="p-6 space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-gray-200 dark:border-slate-800">
            <Sliders className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Preferences</h3>
          </div>

          <div className="space-y-3.5 text-base">
            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-800">
              <div>
                <span className="text-gray-900 dark:text-white font-semibold block text-base">Notifications</span>
                <span className="text-gray-500 dark:text-slate-400 text-sm">Show toast alerts</span>
              </div>
              <button
                type="button"
                onClick={() => setNotifyOnClaim(!notifyOnClaim)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  notifyOnClaim ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-700"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform shadow-2xs ${
                    notifyOnClaim ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-800">
              <div>
                <span className="text-gray-900 dark:text-white font-semibold block text-base">Diagnostics</span>
                <span className="text-gray-500 dark:text-slate-400 text-sm">Show contract addresses</span>
              </div>
              <button
                type="button"
                onClick={() => setShowDiagnostics(!showDiagnostics)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  showDiagnostics ? "bg-blue-600" : "bg-gray-300 dark:bg-slate-700"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform shadow-2xs ${
                    showDiagnostics ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={handleSavePreferences}
                className="w-full h-12 text-base font-semibold"
              >
                Save preferences
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Diagnostics Panel */}
      {showDiagnostics && (
        <GlassCard variant="default" className="p-6 space-y-3.5 text-base font-mono">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white font-sans">Contract diagnostics</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800">
              <span className="text-gray-500 dark:text-slate-400 font-sans text-xs font-semibold block">USDC Address</span>
              <span className="text-gray-900 dark:text-white truncate block text-sm font-semibold">{CONTRACTS.arcTestnet.usdc}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800">
              <span className="text-gray-500 dark:text-slate-400 font-sans text-xs font-semibold block">Batch Payment Contract</span>
              <span className="text-gray-900 dark:text-white truncate block text-sm font-semibold">{CONTRACTS.arcTestnet.batchPayment}</span>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
