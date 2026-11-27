"use client";

import React from "react";
import Link from "next/link";
import { GlassCard } from "@/components/ui/GlassCard";
import { ActivityTable } from "@/components/history/ActivityTable";
import { usePaymentHistory } from "@/hooks/usePaymentHistory";
import { Send, KeyRound, ArrowRight } from "lucide-react";

export default function DashboardPage() {
  // autoFetch: false prevents triggering heavy on-chain log queries on Overview navigation
  const { transactions, isLoading, error, refresh } = usePaymentHistory({ autoFetch: false });

  return (
    <div className="space-y-8 animate-fade-in max-w-5xl">
      {/* Page Heading */}
      <div className="pb-5 border-b border-gray-200 dark:border-slate-800 space-y-1.5">
        <h1 className="text-[30px] sm:text-[36px] font-semibold tracking-tight text-gray-900 dark:text-white leading-tight">
          Send USDC on Arc
        </h1>
        <p className="text-base text-gray-600 dark:text-slate-400 leading-relaxed">
          Send to multiple wallets or create a private claim link.
        </p>
      </div>

      {/* Two Primary Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Broadcast Payment Card */}
        <Link href="/broadcast" className="block group" prefetch>
          <GlassCard variant="interactive" className="p-6 sm:p-7 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Send className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  Broadcast Payment
                </h2>
                <p className="text-base text-gray-600 dark:text-slate-400 leading-relaxed">
                  Send USDC to up to 100 wallets.
                </p>
              </div>
            </div>

            <div className="pt-3 flex items-center gap-2 text-base font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300">
              <span>Start payment</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </GlassCard>
        </Link>

        {/* Secret Pay Card */}
        <Link href="/secret-pay" className="block group" prefetch>
          <GlassCard variant="interactive" className="p-6 sm:p-7 space-y-5 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <KeyRound className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  Secret Pay
                </h2>
                <p className="text-base text-gray-600 dark:text-slate-400 leading-relaxed">
                  Create a private link to send USDC.
                </p>
              </div>
            </div>

            <div className="pt-3 flex items-center gap-2 text-base font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300">
              <span>Create payment</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </GlassCard>
        </Link>
      </div>

      {/* Recent Activity Section */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Recent activity
          </h2>
          <Link
            href="/history"
            prefetch
            className="text-[15px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View all
          </Link>
        </div>

        <ActivityTable
          transactions={transactions.slice(0, 5)}
          isLoading={isLoading}
          error={error}
          onRetry={refresh}
        />
      </div>
    </div>
  );
}
