"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { CredentialCloudSubmenu } from "@/components/CredentialCloudSubmenu";
import { useCredentialCloudUI } from "@/components/credential-cloud-ui";

const MOBILE_DRAWER_MQ = "(max-width: 1023px)";

function useHasMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function CredentialCloudMainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isSubmenuOpen, closeSubmenu } = useCredentialCloudUI();
  const hasMounted = useHasMounted();

  const isEventView = searchParams.get("view") === "event";
  const isCredentialDetail = /^\/credentials-cloud\/credentials\/[^/]+$/.test(pathname) && !isEventView;
  const shouldShowSubmenuArea = !isCredentialDetail;

  useEffect(() => {
    if (!shouldShowSubmenuArea || !isSubmenuOpen) {
      document.body.style.overflow = "";
      return;
    }

    const media = window.matchMedia(MOBILE_DRAWER_MQ);
    const syncBodyScroll = () => {
      document.body.style.overflow = media.matches ? "hidden" : "";
    };

    syncBodyScroll();
    media.addEventListener("change", syncBodyScroll);
    return () => {
      document.body.style.overflow = "";
      media.removeEventListener("change", syncBodyScroll);
    };
  }, [isSubmenuOpen, shouldShowSubmenuArea]);

  return (
    <main className="relative flex min-w-0 flex-1 overflow-x-hidden pr-1.5 pl-0">
      {shouldShowSubmenuArea && isSubmenuOpen && hasMounted ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={closeSubmenu}
        />
      ) : null}

      {shouldShowSubmenuArea ? (
        <>
          {/* Desktop: submenu in document flow (unchanged) */}
          <div
            className={[
              "z-20 hidden h-full shrink-0 lg:block",
              "transition-all duration-500 ease-in-out",
              isSubmenuOpen
                ? "w-[206px] opacity-100"
                : "w-0 overflow-hidden opacity-0 pointer-events-none",
            ].join(" ")}
          >
            <div className="h-full w-[206px]">
              <CredentialCloudSubmenu variant="inline" />
            </div>
          </div>

          {/* Mobile / tablet: fixed overlay drawer (does not shrink main content) */}
          <div
            className={[
              "fixed bottom-0 left-0 top-0 z-40 w-[206px] overflow-visible bg-white transition-transform duration-300 ease-out lg:hidden",
              isSubmenuOpen && hasMounted
                ? "translate-x-0 pointer-events-auto"
                : "-translate-x-full pointer-events-none",
            ].join(" ")}
            aria-hidden={!(isSubmenuOpen && hasMounted)}
          >
            <CredentialCloudSubmenu variant="drawer" />
          </div>
        </>
      ) : null}

      <div
        className={`min-w-0 w-full flex-1 overflow-x-hidden overflow-y-auto transition-all duration-500 ease-in-out ${
          isCredentialDetail ? "p-2.5" : "rounded-r-3xl p-2"
        }`}
      >
        {children}
      </div>
    </main>
  );
}
