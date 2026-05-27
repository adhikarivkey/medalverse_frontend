"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

export type AppToastPayload = {
  type: "success" | "fail" | "error";
  message: string;
  title?: string;
};

type Props = {
  toast: AppToastPayload | null;
  onClose: () => void;
  className?: string;
};

export function AppToast({ toast, onClose, className }: Props) {
  if (!toast) {
    return null;
  }

  const isSuccess = toast.type === "success";
  const title = toast.title ?? (isSuccess ? "Successfully updated" : "Update failed");

  const toastNode = (
    <div
      className={
        className ??
        "fixed left-1/2 top-4 z-[30000] w-[calc(100%-2rem)] max-w-[420px] -translate-x-1/2 sm:left-auto sm:right-8 sm:top-8 sm:w-[min(420px,calc(100vw-2rem))] sm:translate-x-0"
      }
    >
      <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xl">
        <div className="mt-0.5">
          {isSuccess ? (
            <Image src="/app/assets/icons/toast-success-icon.svg" alt="Success" width={22} height={22} />
          ) : (
            <Image src="/app/assets/icons/toast-fail-icon.svg" alt="Failed" width={22} height={22} />
          )}
        </div>

        <div className="flex-1">
          <p className="text-base font-semibold text-slate-800">{title}</p>
          <p className="mt-1 text-sm text-slate-500">{toast.message}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close notification"
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );

  return createPortal(toastNode, document.body);
}
