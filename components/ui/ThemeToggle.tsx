"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={isDark ? "Switch to Day mode" : "Switch to Night mode"}
      className={cn(
        "flex items-center justify-center gap-2 p-2 rounded-lg border transition-all duration-150",
        "bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:text-gray-900 shadow-2xs",
        "dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white",
        className
      )}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-400 animate-fade-in" />
      ) : (
        <Moon className="w-5 h-5 text-slate-600 animate-fade-in" />
      )}
      {showLabel && (
        <span className="text-sm font-medium">
          {isDark ? "Day Mode" : "Night Mode"}
        </span>
      )}
    </button>
  );
}
