import { NextRequest } from "next/server";
import { BACKEND_ACCESS_TOKEN_COOKIE } from "@/shared/auth/backend-access-token";
import { getAppDataMode, getBackendBaseUrl } from "@/shared/config/data-mode";

declare global {
  var __mvDevBackendToken: string | undefined;
}

/** Seed user for API-mode testing (no login UI in this assignment). */
const DEV_LOGIN = {
  email: process.env.DEV_BACKEND_EMAIL ?? "admin@medalverse.io",
  password: process.env.DEV_BACKEND_PASSWORD ?? "P@ssword123",
};

function readTokenFromRequest(request: NextRequest) {
  const authorization = request.headers.get("authorization") ?? "";
  if (authorization.startsWith("Bearer ")) {
    return authorization.slice("Bearer ".length).trim();
  }
  return request.cookies.get(BACKEND_ACCESS_TOKEN_COOKIE)?.value ?? "";
}

async function fetchDevBackendToken() {
  if (globalThis.__mvDevBackendToken) {
    return globalThis.__mvDevBackendToken;
  }

  try {
    const response = await fetch(`${getBackendBaseUrl()}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(DEV_LOGIN),
      cache: "no-store",
    });

    if (!response.ok) {
      return "";
    }

    const payload = (await response.json().catch(() => null)) as { token?: string } | null;
    const token = payload?.token ?? "";
    if (token) {
      globalThis.__mvDevBackendToken = token;
    }
    return token;
  } catch {
    return "";
  }
}

/** Resolves JWT for BFF → Go API calls (request token, or dev seed login in API mode). */
export async function resolveBackendToken(request: NextRequest) {
  const fromRequest = readTokenFromRequest(request);
  if (fromRequest) {
    return fromRequest;
  }

  if (getAppDataMode() !== "api") {
    return "";
  }

  return fetchDevBackendToken();
}
