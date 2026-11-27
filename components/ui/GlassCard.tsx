import React from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "subtle" | "interactive" | "flat";
}

export function GlassCard({
  children,
  className,
  variant = "default",
  ...props
}: GlassCardProps) {
  const variantStyles = {
    default: "bg-white dark:bg-[#111827] border border-gray-200 dark:border-slate-800 shadow-card",
    subtle: "bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800",
    interactive:
      "bg-white dark:bg-[#111827] border border-gray-200 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700 shadow-card hover:shadow-md transition-all duration-150 cursor-pointer",
    flat: "bg-white dark:bg-[#111827] border border-gray-200 dark:border-slate-800",
  };

  return (
    <div
      className={cn(
        "rounded-xl p-5 sm:p-6",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
