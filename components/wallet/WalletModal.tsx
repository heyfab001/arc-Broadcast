"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { useArcWallet } from "@/hooks/useArcWallet";
import { Connector } from "wagmi";
import { ArrowRight, Loader2, ExternalLink, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MetaMaskLogo,
  RabbyLogo,
  CoinbaseLogo,
  OKXLogo,
  TrustWalletLogo,
  RainbowLogo,
  BitgetLogo,
  GenericWalletLogo,
} from "./WalletLogos";

export interface WalletModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface WalletPreset {
  id: string;
  name: string;
  description: string;
  tag: string;
  downloadUrl: string;
  matchPattern: RegExp;
  renderLogo: () => React.ReactNode;
}

const WALLET_PRESETS: WalletPreset[] = [
  {
    id: "metamask",
    name: "MetaMask",
    description: "The most popular EVM wallet",
    tag: "Popular",
    downloadUrl: "https://metamask.io/download/",
    matchPattern: /metamask|io\.metamask/i,
    renderLogo: () => <MetaMaskLogo className="w-8 h-8" />,
  },
  {
    id: "rabby",
    name: "Rabby Wallet",
    description: "Game-changing Web3 DeFi wallet",
    tag: "DeFi",
    downloadUrl: "https://rabby.io",
    matchPattern: /rabby|io\.rabby/i,
    renderLogo: () => <RabbyLogo className="w-8 h-8" />,
  },
  {
    id: "coinbase",
    name: "Coinbase Wallet",
    description: "Extension & mobile smart wallet",
    tag: "Mobile & Ext",
    downloadUrl: "https://www.coinbase.com/wallet",
    matchPattern: /coinbase/i,
    renderLogo: () => <CoinbaseLogo className="w-8 h-8" />,
  },
  {
    id: "okx",
    name: "OKX Wallet",
    description: "Multi-chain Web3 portal",
    tag: "Web3",
    downloadUrl: "https://www.okx.com/web3",
    matchPattern: /okx|okex/i,
    renderLogo: () => <OKXLogo className="w-8 h-8" />,
  },
  {
    id: "trust",
    name: "Trust Wallet",
    description: "Secure multi-crypto wallet",
    tag: "Mobile & Ext",
    downloadUrl: "https://trustwallet.com",
    matchPattern: /trust/i,
    renderLogo: () => <TrustWalletLogo className="w-8 h-8" />,
  },
  {
    id: "rainbow",
    name: "Rainbow",
    description: "Simple, fun & secure Ethereum wallet",
    tag: "Mobile & Ext",
    downloadUrl: "https://rainbow.me",
    matchPattern: /rainbow/i,
    renderLogo: () => <RainbowLogo className="w-8 h-8" />,
  },
  {
    id: "bitget",
    name: "Bitget Wallet",
    description: "Web3 trading and asset management",
    tag: "Web3",
    downloadUrl: "https://web3.bitget.com",
    matchPattern: /bitget|bitkeep/i,
    renderLogo: () => <BitgetLogo className="w-8 h-8" />,
  },
];

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
  const { connectors, connectWallet } = useArcWallet();
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const handleConnect = async (connector: Connector, id: string) => {
    setConnectingId(id);
    try {
      const success = await connectWallet(connector);
      if (success) {
        setConnectingId(null);
        onClose();
      } else {
        setConnectingId(null);
      }
    } catch {
      setConnectingId(null);
    }
  };

  const handleInstallClick = (url: string) => {
    if (typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const handleCancelConnection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setConnectingId(null);
  };

  // Build mapped wallet items
  const presetItems = WALLET_PRESETS.map((preset) => {
    // 1. Find matching connector from wagmi's detected list
    let connector = connectors.find(
      (c) =>
        preset.matchPattern.test(c.name) ||
        preset.matchPattern.test(c.id)
    );

    // 2. Fallback check for installed extension in window
    let isWindowDetected = false;
    if (typeof window !== "undefined") {
      const win = window as any;
      if (preset.id === "metamask" && (win.ethereum?.isMetaMask || win.ethereum?.providers?.some((p: any) => p.isMetaMask))) isWindowDetected = true;
      if (preset.id === "rabby" && (win.ethereum?.isRabby || win.rabby)) isWindowDetected = true;
      if (preset.id === "coinbase" && (win.ethereum?.isCoinbaseWallet || win.coinbaseWalletExtension)) isWindowDetected = true;
      if (preset.id === "okx" && (win.okxwallet || win.ethereum?.isOkxWallet)) isWindowDetected = true;
      if (preset.id === "trust" && (win.trustwallet || win.ethereum?.isTrust)) isWindowDetected = true;
      if (preset.id === "rainbow" && win.ethereum?.isRainbow) isWindowDetected = true;
      if (preset.id === "bitget" && (win.bitkeep || win.ethereum?.isBitKeep)) isWindowDetected = true;
    }

    if (!connector && isWindowDetected) {
      connector = connectors[0];
    }

    const isInstalled = Boolean(connector) || isWindowDetected;

    return {
      ...preset,
      connector: connector || connectors[0],
      isInstalled,
    };
  });

  // Find any other detected connectors not in presets
  const otherConnectors = connectors.filter((c) => {
    // Avoid showing duplicate generic "Injected" if any preset wallet is already detected
    if (c.id === "injected" && presetItems.some((p) => p.isInstalled)) {
      return false;
    }
    return !WALLET_PRESETS.some(
      (p) => p.matchPattern.test(c.name) || p.matchPattern.test(c.id)
    );
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        setConnectingId(null);
        onClose();
      }}
      title="Connect Wallet"
      description="Choose your preferred EVM wallet to connect."
      maxWidth="md"
    >
      <div className="space-y-4 pt-1 text-base">
        {/* Connecting Banner if any wallet is connecting */}
        {connectingId && (
          <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/60 flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
              <div className="text-sm">
                <span className="font-semibold text-blue-900 dark:text-blue-200 block">
                  Waiting for wallet confirmation...
                </span>
                <span className="text-blue-700 dark:text-blue-400 text-xs">
                  Please approve connection in your wallet extension.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCancelConnection}
              className="text-xs font-semibold px-2.5 py-1 rounded-md bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 border border-gray-200 dark:border-slate-700 transition-colors shadow-2xs shrink-0"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Wallet List */}
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {presetItems.map((wallet) => {
            const isThisConnecting = connectingId === wallet.id;

            return (
              <button
                key={wallet.id}
                type="button"
                onClick={() => {
                  if (wallet.isInstalled && wallet.connector) {
                    handleConnect(wallet.connector, wallet.id);
                  } else if (wallet.id === "coinbase") {
                    // Try coinbase connector if available
                    const cbConn = connectors.find((c) => c.id.toLowerCase().includes("coinbase"));
                    if (cbConn) {
                      handleConnect(cbConn, wallet.id);
                    } else {
                      handleInstallClick(wallet.downloadUrl);
                    }
                  } else {
                    handleInstallClick(wallet.downloadUrl);
                  }
                }}
                className={cn(
                  "w-full flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-all text-left group shadow-2xs",
                  isThisConnecting
                    ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-600"
                    : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800/80 hover:border-gray-300 dark:hover:border-slate-700"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center shrink-0 p-1.5 shadow-2xs">
                    {wallet.renderLogo()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 dark:text-white text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {wallet.name}
                      </span>
                      {wallet.isInstalled ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                          Detected
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400">
                          {wallet.tag}
                        </span>
                      )}
                    </div>
                    <span className="text-sm text-gray-500 dark:text-slate-400 font-normal block mt-0.5">
                      {wallet.description}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {isThisConnecting ? (
                    <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin" />
                  ) : wallet.isInstalled ? (
                    <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                  ) : (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                      <span>Get</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {/* Any Other Detected Connectors */}
          {otherConnectors.map((connector) => {
            const isThisConnecting = connectingId === connector.uid;
            return (
              <button
                key={connector.uid}
                type="button"
                onClick={() => handleConnect(connector, connector.uid)}
                className={cn(
                  "w-full flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-all text-left group shadow-2xs",
                  isThisConnecting
                    ? "border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 dark:border-blue-600"
                    : "border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800/80 hover:border-gray-300 dark:hover:border-slate-700"
                )}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 flex items-center justify-center shrink-0 p-1.5 shadow-2xs text-blue-600 dark:text-blue-400">
                    <GenericWalletLogo className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 dark:text-white text-base group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {connector.name}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                        Detected
                      </span>
                    </div>
                    <span className="text-sm text-gray-500 dark:text-slate-400 font-normal block mt-0.5">
                      Browser extension wallet
                    </span>
                  </div>
                </div>

                {isThisConnecting ? (
                  <Loader2 className="w-5 h-5 text-blue-600 dark:text-blue-400 animate-spin" />
                ) : (
                  <ArrowRight className="w-5 h-5 text-gray-400 dark:text-slate-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all" />
                )}
              </button>
            );
          })}
        </div>

        <div className="pt-2 text-center border-t border-gray-100 dark:border-slate-800">
          <p className="text-xs text-gray-500 dark:text-slate-400">
            By connecting a wallet, you agree to Arc Broadcast Terms of Service.
          </p>
        </div>
      </div>
    </Modal>
  );
}
