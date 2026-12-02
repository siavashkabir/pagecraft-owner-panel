export function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return undefined;
  return value;
}

export const CANONICAL_SITE_ORIGIN = "https://skteam.ir";

export function canonicalSiteUrl(url: Pick<URL, "hostname" | "pathname" | "search" | "hash">): string | undefined {
  if (url.hostname !== "pagecraft-owner-panel.lovable.app" && url.hostname !== "www.skteam.ir") return undefined;
  return `${CANONICAL_SITE_ORIGIN}${url.pathname}${url.search}${url.hash}`;
}

export function authCallbackError(hash: string): string | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (params.get("error") !== "access_denied") return undefined;
  return params.get("error_code") ?? "unknown";
}

export function isRecoveryCallback(hash: string): boolean {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  return params.get("type") === "recovery" && Boolean(params.get("access_token"));
}
