"use client";

import { X } from "lucide-react";

type Props = {
  title: string;
  subtitle?: string;
  onClose: () => void;
  body: React.ReactNode;
  footer: React.ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function CredentialEditorDialogShell({
  title,
  subtitle,
  onClose,
  body,
  footer,
  className,
  bodyClassName,
}: Props) {
  return (
    <div
      className={`mx-auto w-full max-w-[724px] overflow-hidden rounded-2xl border border-slate-200 bg-white ${className ?? ""}`}
    >
      <div className="flex items-start justify-between border-b border-slate-200 px-6 pb-3 pt-3">
        <div>
          <h3 className="text-heading-h4 text-text-primary">{title}</h3>
          {subtitle ? <p className="mt-1 text-caption-caption-md text-text-secondary">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-text-secondary transition hover:bg-background-bg-primary-hover hover:text-text-primary"
          aria-label="Close dialog"
        >
          <X size={16} />
        </button>
      </div>

      <div className={bodyClassName ?? "max-h-[68vh] overflow-y-auto bg-[#eaf4ff] px-6 py-4"}>{body}</div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-3">{footer}</div>
    </div>
  );
}
