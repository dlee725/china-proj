"use client";

import { CheckCircle2 } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-xl border border-[#1B4332]/20 bg-[#1B4332] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
    >
      <CheckCircle2 className="h-4 w-4 text-emerald-300" />
      <span className="font-cjk">{message}</span>
    </div>
  );
}
