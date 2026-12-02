export function safeRedirect(value: unknown): string | undefined {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return undefined;
  return value;
}

export function authCallbackError(hash: string): string | undefined {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  if (params.get("error") !== "access_denied") return undefined;
  return params.get("error_code") ?? "unknown";
}
