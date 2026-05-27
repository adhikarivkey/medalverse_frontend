"use client";

import { useState, useRef, useLayoutEffect, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Cloud, X } from "lucide-react";

const DESKTOP_MQ = "(min-width: 1024px)";

function useStoragePopoverLayout(
  anchorRef: React.RefObject<HTMLDivElement | null>,
  open: boolean
) {
  const [panelStyle, setPanelStyle] = useState<CSSProperties | null>(null);
  const [showBackdrop, setShowBackdrop] = useState(false);

  useLayoutEffect(() => {
    if (!open || !anchorRef.current) {
      setPanelStyle(null);
      setShowBackdrop(false);
      return;
    }

    const update = () => {
      const el = anchorRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const isDesktop = window.matchMedia(DESKTOP_MQ).matches;

      if (isDesktop) {
        setShowBackdrop(false);
        setPanelStyle({
          position: "fixed",
          left: rect.right + 12,
          bottom: Math.max(12, window.innerHeight - rect.bottom),
          zIndex: 10050,
        });
      } else {
        setShowBackdrop(true);
        setPanelStyle({
          position: "fixed",
          left: 16,
          bottom: 80,
          zIndex: 10050,
        });
      }
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, anchorRef]);

  return { panelStyle, showBackdrop };
}

export type StorageCategory = {
  name: string;
  percent: number;
  color: string;
};

export type StorageMockData = {
  totalGB: number;
  usedGB: number;
  categories: StorageCategory[];
};

export const mockNormalStorage: StorageMockData = {
  totalGB: 30,
  usedGB: 9.6,
  categories: [
    { name: "Portfolio", percent: 2.3, color: "bg-blue-500" },
    { name: "Medal", percent: 4.0, color: "bg-orange-500" },
    { name: "Reference", percent: 1.2, color: "bg-indigo-500" },
    { name: "Badge", percent: 9.5, color: "bg-rose-500" },
    { name: "Event", percent: 8.0, color: "bg-emerald-500" },
    { name: "Certificate", percent: 5.0, color: "bg-purple-500" },
    { name: "Trophy", percent: 2.0, color: "bg-amber-500" },
  ],
};

export const mockCriticalStorage: StorageMockData = {
  totalGB: 128,
  usedGB: 120,
  categories: [
    { name: "Portfolio", percent: 10, color: "bg-blue-500" },
    { name: "Medal", percent: 25, color: "bg-orange-500" },
    { name: "Reference", percent: 13, color: "bg-indigo-500" },
    { name: "Badge", percent: 12, color: "bg-rose-500" },
    { name: "Event", percent: 23, color: "bg-emerald-500" },
    { name: "Certificate", percent: 8, color: "bg-purple-500" },
    { name: "Trophy", percent: 2, color: "bg-amber-500" },
  ],
};

export function StorageWidget() {
  const [isCriticalMock, setIsCriticalMock] = useState(false);
  const [showPopover, setShowPopover] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const { panelStyle, showBackdrop } = useStoragePopoverLayout(anchorRef, showPopover);
  const MIN_PX = 4;

  const data = isCriticalMock ? mockCriticalStorage : mockNormalStorage;
  const usagePercent = Math.round((data.usedGB / data.totalGB) * 100);
  const isCritical = usagePercent >= 90;

  const popoverPanel = panelStyle ? (
    <div
      role="dialog"
      aria-label="Storage details"
      style={panelStyle}
      className="w-[min(280px,calc(100vw-2rem))] max-h-[min(480px,calc(100vh-6rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <span className="inline-flex items-center gap-2 text-body-sm-medium text-text-primary">
          <Cloud size={16} />
          Storage
        </span>
        <button
          type="button"
          onClick={() => setShowPopover(false)}
          className="text-slate-400 transition-colors hover:text-slate-600"
          aria-label="Close"
        >
          <X size={16} />
        </button>
      </div>

      <div className="max-h-[calc(100vh-12rem)] overflow-y-auto p-4">
        <div className="mb-6 flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-50">
          {data.categories.map((cat, idx) => (
            <div
              key={idx}
              className={`h-full rounded-full ${cat.color}`}
              style={{ width: `${Math.max(cat.percent, MIN_PX)}%` }}
            />
          ))}
        </div>

        <div className="mb-6 flex flex-col gap-3">
          {data.categories.map((cat, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className={`h-1.5 w-1.5 rounded-full ${cat.color}`} />
                <span className="text-body-sm-regular text-text-primary">{cat.name}</span>
              </div>
              <span className="text-body-sm-medium text-text-primary">{cat.percent} %</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="mb-2 flex justify-between text-body-sm-medium text-text-primary">
            <span>Total used</span>
            <span>{usagePercent} %</span>
          </div>
          <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCritical ? "bg-rose-600" : "bg-blue-500"
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>

          <button
            type="button"
            className="w-full rounded-xl bg-[#222222] py-2.5 text-body-md-medium text-white transition hover:bg-black"
          >
            Upgrade Plan
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {process.env.NODE_ENV === "development" ? (
        <button
          type="button"
          onClick={() => setIsCriticalMock(!isCriticalMock)}
          className="mb-4 text-[10px] text-slate-400 underline"
        >
          Toggle State (Dev)
        </button>
      ) : null}

      <div ref={anchorRef} className="relative mt-auto shrink-0 border-t border-slate-100 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={() => setShowPopover((prev) => !prev)}
          className={`w-full cursor-pointer text-left transition-all ${
            isCritical
              ? "rounded-2xl px-2 pt-2 hover:bg-slate-50"
              : "mb-2 rounded-xl p-2 hover:bg-slate-50"
          } ${showPopover ? "bg-slate-50" : ""}`}
          aria-expanded={showPopover}
          aria-haspopup="dialog"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-body-sm-medium text-text-secondary">
              <Cloud size={16} />
              Storage
            </span>
            <span className="text-right text-[10px] leading-none text-text-secondary">{data.totalGB} GB</span>
          </div>

          {isCritical ? (
            <p className="mb-3 text-caption-caption-sm text-text-secondary">
              This credential cloud has used {data.usedGB} GB of {data.totalGB} GB storage limit ({usagePercent}%).
            </p>
          ) : null}

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-background-bg-primary">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isCritical ? "bg-foreground-fg-error-primary" : "bg-foreground-fg-brand-secondary"
              }`}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        </button>

        {isCritical ? (
          <button
            type="button"
            className="mb-2 mt-4 w-full rounded-xl border border-slate-200 bg-white py-2 text-body-sm-medium text-text-primary shadow-sm transition hover:bg-slate-50"
          >
            Upgrade Plan
          </button>
        ) : null}

        {showPopover && popoverPanel
          ? createPortal(
              <>
                {showBackdrop ? (
                  <button
                    type="button"
                    aria-label="Close storage details"
                    className="fixed inset-0 z-[10049] bg-black/25"
                    onClick={() => setShowPopover(false)}
                  />
                ) : null}
                {popoverPanel}
              </>,
              document.body,
            )
          : null}
      </div>
    </>
  );
}
