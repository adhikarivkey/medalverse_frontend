"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Earth, LockKeyhole } from "lucide-react";
import { VerifiedBadgeImage } from "@/components/ui/VerifiedBadgeImage";
import { withBackendAuthHeaders } from "@/shared/auth/backend-access-token.client";
import { apiPath } from "@/shared/constants/routes";
import type { CredentialSource, CredentialVisibility } from "@/modules/credentials/domain/credential.types";

type CredentialCardData = {
  type: string;
  title: string;
  description: string;
  issuedOn: string;
  organization: string;
  isVerified: boolean;
  visibility: CredentialVisibility;
  source: CredentialSource;
  issuerLogo: string;
};

function visibilityLabel(visibility: CredentialVisibility) {
  return visibility === "public" ? "Public" : "Private";
}

export default function CredentialCard({
  credentialId,
  data,
  href,
  onClick,
  onVisibilityChange,
  onVisibilityError,
}: {
  credentialId: string;
  data: CredentialCardData;
  href?: string;
  onClick?: () => void;
  onVisibilityChange?: (visibility: CredentialVisibility) => void;
  onVisibilityError?: (message: string) => void;
}) {
  const [visibility, setVisibility] = useState(visibilityLabel(data.visibility));
  const [showVisibilityMenu, setShowVisibilityMenu] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);

  useEffect(() => {
    setVisibility(visibilityLabel(data.visibility));
  }, [data.visibility]);

  async function handleVisibilitySelect(option: "Public" | "Private") {
    const nextVisibility: CredentialVisibility = option === "Private" ? "private" : "public";
    if (nextVisibility === data.visibility) {
      setShowVisibilityMenu(false);
      return;
    }

    setSavingVisibility(true);
    setShowVisibilityMenu(false);

    try {
      const response = await fetch(apiPath(`/api/credentials/${credentialId}`), {
        method: "PATCH",
        headers: withBackendAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify({
          draft: {
            title: data.title,
            visibility: nextVisibility,
          },
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !payload?.success) {
        setVisibility(visibilityLabel(data.visibility));
        onVisibilityError?.(payload?.error ?? "Unable to update visibility");
        return;
      }

      setVisibility(option);
      onVisibilityChange?.(nextVisibility);
    } catch {
      setVisibility(visibilityLabel(data.visibility));
      onVisibilityError?.("Unable to update visibility");
    } finally {
      setSavingVisibility(false);
    }
  }

  const cardBody = (
    <article className="group flex h-full min-h-[339px] flex-col overflow-hidden rounded-2xl border border-[#d8e7f5] bg-white shadow-[0_1px_3px_rgba(33,33,33,0.10),0_1px_2px_rgba(33,33,33,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_16px_rgba(20,24,24,0.10),0_4px_6px_rgba(20,24,24,0.08)]">
      <div className="relative m-2 h-[104px] shrink-0 rounded-xl bg-gradient-to-b from-[#EEF5FC] to-[#DFECFA]">
        <div className="absolute right-2 top-2 flex items-center gap-2">
          <span className="inline-flex h-6 items-center rounded-full bg-white/80 px-2 text-center text-caption-caption-sm text-text-brand-primary shadow-sm">
            {data.type}
          </span>
          <div className="relative">
            <button
              type="button"
              disabled={savingVisibility}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setShowVisibilityMenu((prev) => !prev);
              }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-text-brand-primary shadow-sm transition hover:bg-white disabled:cursor-wait disabled:opacity-60"
              aria-label="Visibility"
            >
              {visibility === "Public" ? <Earth size={12} /> : <LockKeyhole size={12} />}
            </button>
            {showVisibilityMenu ? (
              <div className="absolute right-0 top-8 z-20 w-[108px] rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                {(["Public", "Private"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={savingVisibility}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      void handleVisibilitySelect(option);
                    }}
                    className={`mb-1 w-full rounded-lg px-2 py-1.5 text-left text-body-sm-medium last:mb-0 ${
                      visibility === option ? "bg-slate-100 text-slate-800" : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 pt-10">
        <div className="absolute left-4 top-[-43px] flex h-[86px] w-[86px] items-center justify-center rounded-full border-4 border-white bg-[#8fb6df] text-slate-700">
          <img src={data.issuerLogo} alt="" className="h-11 w-11 object-contain" />
        </div>

        <h3 className="mt-1 line-clamp-2 text-body-md-semibold text-text-primary">{data.title}</h3>

        <p className="mt-1.5 line-clamp-3 min-h-[48px] text-caption-caption-sm text-text-secondary">
          {data.description}
        </p>

        <div className="mt-auto pt-3">
          <div className="h-px w-full bg-[#e8eef5]" />
          <div className="mt-2.5 grid grid-cols-2 gap-3">
            <div className="min-w-0">
              <p className="mb-1 font-body text-[10px] leading-[100%] text-text-secondary">Issued on</p>
              <p className="text-body-sm-medium text-text-primary">{data.issuedOn}</p>
            </div>
            <div className="min-w-0 text-left">
              <p className="mb-0.5 font-body text-[10px] leading-[100%] text-text-secondary">Organization</p>
              <div className="flex items-start gap-2">
                <span className="line-clamp-2 text-body-sm-medium text-text-primary">{data.organization}</span>
                {data.source === "medalverse" && data.isVerified ? (
                  <VerifiedBadgeImage size={22} />
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );

  if (onClick) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onClick}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onClick();
          }
        }}
        className="h-full w-full cursor-pointer text-left"
      >
        {cardBody}
      </div>
    );
  }

  if (!href) {
    return cardBody;
  }

  return (
    <Link href={href} className="block h-full">
      {cardBody}
    </Link>
  );
}
