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
      className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-full bg-[#1C201C] px-4 py-2.5 text-xs font-semibold text-white shadow-xl ring-1 ring-white/10"
    >
      <CheckCircle2 className="h-4 w-4 text-[#86D145]" />
      <span className="font-cjk">{message}</span>
    </div>
  );
}
