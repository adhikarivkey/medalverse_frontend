/** Must match `basePath` in next.config.ts */
export const APP_BASE_PATH = "/app" as const;

/** Prefix Next.js route handlers when `basePath` is set (fetch does not add it automatically). */
export function apiPath(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${APP_BASE_PATH}${normalized}`;
}

/** Prefix a client-visible app page path with `basePath`. */
export function appPath(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${APP_BASE_PATH}${normalized}`;
}

/** Builds an absolute URL for pages served under `basePath` (e.g. share links). */
export function appUrl(origin: string, path: string) {
  return `${origin}${appPath(path)}`;
}

export const ROUTES = {
  home: "/",
  /** Legacy path — middleware redirects to dashboard (login removed). */
  login: "/login",
  dashboard: "/credentials-cloud/credentials",
} as const;
