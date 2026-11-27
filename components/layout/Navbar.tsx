"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NetworkBadge } from "@/components/wallet/NetworkBadge";
import { WalletButton } from "@/components/wallet/WalletButton";
import { ArcLogo } from "@/components/common/ArcLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { name: "Overview", href: "/" },
  { name: "Broadcast", href: "/broadcast" },
  { name: "Secret Pay", href: "/secret-pay" },
  { name: "Activity", href: "/history" },
  { name: "Settings", href: "/settings" },
];

export function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const getPageTitle = () => {
    if (pathname === "/") return "Overview";
    if (pathname.startsWith("/broadcast")) return "Broadcast";
    if (pathname.startsWith("/secret-pay")) return "Secret Pay";
    if (pathname.startsWith("/history")) return "Activity";
    if (pathname.startsWith("/settings")) return "Settings";
    if (pathname.startsWith("/claim")) return "Claim";
    return "Arc Broadcast";
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-sm transition-colors">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Mobile Toggle & Logo */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>

          <Link href="/" prefetch className="flex items-center gap-2.5">
            <ArcLogo size="sm" withText={false} />
            <span className="font-semibold text-lg text-gray-900 dark:text-white">
              Arc Broadcast
            </span>
          </Link>
        </div>

        {/* Desktop Left: Current Section Title */}
        <div className="hidden lg:flex items-center gap-2.5">
          <span className="text-base font-semibold text-gray-900 dark:text-white">
            {getPageTitle()}
          </span>
          <span className="text-gray-300 dark:text-slate-700">•</span>
          <span className="text-sm text-gray-500 dark:text-slate-400 font-medium">
            Payments on Arc
          </span>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <ThemeToggle />
          <NetworkBadge />
          <WalletButton />
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-b border-gray-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3 space-y-1 animate-fade-in shadow-lg">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            if (item.href === "/settings") {
              return (
                <React.Fragment key={item.href}>
                  <div className="px-3.5 py-2 text-sm text-[#111827] dark:text-slate-200 font-medium border-t border-gray-100 dark:border-slate-800 my-1">
                    <a
                      href="https://x.com/cd_sh73839"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
                    >
                      <span>Built by HeyFab</span>
                      <span className="text-gray-400 dark:text-slate-500">·</span>
                      <span className="text-xs font-mono leading-none">𝕏</span>
                    </a>
                  </div>

                  <Link
                    href={item.href}
                    prefetch
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "block px-3.5 py-2.5 rounded-lg text-base font-medium transition-colors",
                      isActive
                        ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                        : "text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800"
                    )}
                  >
                    {item.name}
                  </Link>
                </React.Fragment>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  "block px-3.5 py-2.5 rounded-lg text-base font-medium transition-colors",
                  isActive
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-semibold"
                    : "text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-slate-800"
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
