"use client";

import React from "react";
import { cn } from "@/lib/utils";

export interface AmountInputProps {
  value: string;
  onChange: (value: string) => void;
  maxBalance?: number;
  symbol?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function AmountInput({
  value,
  onChange,
  maxBalance,
  symbol = "USDC",
  placeholder = "0.00",
  error,
  disabled = false,
  className,
}: AmountInputProps) {
  const numValue = parseFloat(value) || 0;
  const isInsufficient = maxBalance !== undefined && maxBalance > 0 && numValue > maxBalance;

  const handleMax = () => {
    if (maxBalance !== undefined && maxBalance > 0) {
      onChange(maxBalance.toString());
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d*$/.test(val)) {
      onChange(val);
    }
  };

  const displayError = error || (isInsufficient ? "Not enough USDC" : undefined);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative flex items-center">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={handleChange}
          disabled={disabled}
          placeholder={placeholder}
          className={cn(
            "w-full h-12 bg-white dark:bg-slate-900 border rounded-lg pl-4 pr-24 text-base font-mono font-medium text-gray-900 dark:text-white placeholder:text-base placeholder:text-gray-400 dark:placeholder:text-slate-500 shadow-2xs transition-colors outline-none",
            displayError
              ? "border-red-400 dark:border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
              : "border-gray-300 dark:border-slate-700 focus:border-blue-600 focus:ring-1 focus:ring-blue-600",
            disabled && "opacity-50 cursor-not-allowed bg-gray-50 dark:bg-slate-800"
          )}
        />
        <div className="absolute right-3 flex items-center gap-2">
          {maxBalance !== undefined && maxBalance > 0 && (
            <button
              type="button"
              onClick={handleMax}
              disabled={disabled}
              className="px-2.5 py-1 text-xs font-semibold rounded bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-800 dark:text-slate-200 transition-colors disabled:opacity-50"
            >
              Max
            </button>
          )}
          <span className="text-base font-semibold text-gray-700 dark:text-slate-300 pr-1">{symbol}</span>
        </div>
      </div>
      {displayError && <p className="text-sm text-red-600 pl-0.5 font-medium">{displayError}</p>}
    </div>
  );
}
