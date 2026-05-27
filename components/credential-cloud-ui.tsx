"use client";

import React, { createContext, useContext, useLayoutEffect, useMemo, useState } from "react";

type CredentialCloudUIContextValue = {
  isSubmenuOpen: boolean;
  setIsSubmenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSubmenu: () => void;
  closeSubmenu: () => void;
  openSubmenu: () => void;
};

const CredentialCloudUIContext = createContext<CredentialCloudUIContextValue | null>(null);

export function CredentialCloudUIProvider({ children }: { children: React.ReactNode }) {
  // Keep server + first client render consistent (true) to avoid hydration mismatch.
  const [isSubmenuOpen, setIsSubmenuOpen] = useState(true);

  useLayoutEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const syncToViewport = () => {
      // Desktop (lg+) defaults open; mobile/tablet defaults closed on refresh/resize.
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync submenu to viewport
      setIsSubmenuOpen(mql.matches);
    };

    syncToViewport();
    mql.addEventListener("change", syncToViewport);
    return () => mql.removeEventListener("change", syncToViewport);
  }, []);

  const value = useMemo(
    () => ({
      isSubmenuOpen,
      setIsSubmenuOpen,
      toggleSubmenu: () => setIsSubmenuOpen((v) => !v),
      closeSubmenu: () => setIsSubmenuOpen(false),
      openSubmenu: () => setIsSubmenuOpen(true),
    }),
    [isSubmenuOpen]
  );

  return <CredentialCloudUIContext.Provider value={value}>{children}</CredentialCloudUIContext.Provider>;
}

export function useCredentialCloudUI() {
  const ctx = useContext(CredentialCloudUIContext);
  if (!ctx) throw new Error("useCredentialCloudUI must be used within CredentialCloudUIProvider");
  return ctx;
}
