"use client";

import React, { useRef, useEffect } from "react";
import { Recipient } from "@/types/payment";
import { Trash2, Check } from "lucide-react";
import { isValidEthereumAddress, isValidAmount } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface RecipientRowProps {
  index: number;
  recipient: Recipient;
  tokenSymbol: string;
  isDuplicate?: boolean;
  onUpdate: (id: string, field: "address" | "amount", value: string) => void;
  onRemove: (id: string) => void;
  isRemovable: boolean;
  autoFocus?: boolean;
}

export function RecipientRow({
  index,
  recipient,
  tokenSymbol,
  isDuplicate = false,
  onUpdate,
  onRemove,
  isRemovable,
  autoFocus = false,
}: RecipientRowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const isAddressFilled = recipient.address.trim() !== "";
  const isAddressValid = isAddressFilled && isValidEthereumAddress(recipient.address) && !isDuplicate;
  const isAddressError = isAddressFilled && (!isValidEthereumAddress(recipient.address) || isDuplicate);

  const isAmountFilled = recipient.amount.trim() !== "";
  const isAmountValid = isAmountFilled && isValidAmount(recipient.amount);
  const isAmountError = isAmountFilled && !isAmountValid;

  const numLabel = (index + 1).toString().padStart(2, "0");

  return (
    <div className="grid grid-cols-12 gap-2.5 items-start py-1 transition-all duration-150">
      {/* Index */}
      <div className="col-span-1 flex items-center justify-center h-12">
        <span className="font-mono text-sm text-gray-500 dark:text-slate-400 font-semibold">
          {numLabel}
        </span>
      </div>

      {/* Address */}
      <div className="col-span-7 space-y-1">
        <div className="relative">
          <input
            ref={inputRef}
            type="text"
            value={recipient.address}
            onChange={(e) => onUpdate(recipient.id, "address", e.target.value)}
            placeholder="Paste wallet address"
            className={cn(
              "w-full h-12 bg-white dark:bg-slate-900 border rounded-lg pl-3.5 pr-9 text-base font-mono font-medium text-gray-900 dark:text-white placeholder:text-base placeholder:text-gray-400 dark:placeholder:text-slate-500 shadow-2xs outline-none transition-colors",
              isAddressError
                ? "border-red-400 dark:border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                : isAddressValid
                ? "border-emerald-500 dark:border-emerald-500 focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                : "border-gray-300 dark:border-slate-700 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            )}
          />
          {isAddressValid && (
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 absolute right-3 top-4 pointer-events-none" />
          )}
        </div>

        {isAddressError && (
          <p className="text-sm text-red-600 dark:text-red-400 pl-0.5 font-medium">
            {isDuplicate ? "Duplicate wallet address" : "Enter a valid wallet address"}
          </p>
        )}
        {isAddressValid && (
          <p className="text-sm text-emerald-700 dark:text-emerald-400 pl-0.5 flex items-center gap-1 font-medium">
            <span>✓ Valid address</span>
          </p>
        )}
      </div>

      {/* Amount */}
      <div className="col-span-3 space-y-1">
        <div className="relative">
          <input
            type="text"
            inputMode="decimal"
            value={recipient.amount}
            onChange={(e) => {
              const val = e.target.value;
              if (val === "" || /^\d*\.?\d*$/.test(val)) {
                onUpdate(recipient.id, "amount", val);
              }
            }}
            placeholder="0.00"
            className={cn(
              "w-full h-12 bg-white dark:bg-slate-900 border rounded-lg pl-3.5 pr-14 text-base font-mono font-medium text-gray-900 dark:text-white placeholder:text-base placeholder:text-gray-400 dark:placeholder:text-slate-500 shadow-2xs outline-none transition-colors",
              isAmountError
                ? "border-red-400 dark:border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                : "border-gray-300 dark:border-slate-700 focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
            )}
          />
          <span className="absolute right-3 top-3.5 text-sm font-semibold text-gray-600 dark:text-slate-400 pointer-events-none">
            {tokenSymbol}
          </span>
        </div>
        {isAmountError && (
          <p className="text-sm text-red-600 dark:text-red-400 pl-0.5 font-medium">
            Invalid amount
          </p>
        )}
      </div>

      {/* Action */}
      <div className="col-span-1 flex items-center justify-center h-12">
        <button
          type="button"
          onClick={() => onRemove(recipient.id)}
          disabled={!isRemovable}
          title="Remove wallet"
          aria-label="Remove recipient"
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center transition-colors",
            isRemovable
              ? "text-gray-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              : "text-gray-300 dark:text-slate-700 cursor-not-allowed opacity-40"
          )}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
