import { describe, expect, it } from "vitest";
import { authCallbackError, canonicalSiteUrl, isRecoveryCallback, safeRedirect } from "@/lib/auth";
import { remainingDays } from "@/lib/dashboard";

describe("customer auth redirect", () => {
  it("keeps local paths", () => {
    expect(safeRedirect("/dashboard")).toBe("/dashboard");
    expect(safeRedirect("/shop/admin-ai?plan=3")).toBe("/shop/admin-ai?plan=3");
  });

  it("rejects external and protocol-relative destinations", () => {
    expect(safeRedirect("https://example.com")).toBeUndefined();
    expect(safeRedirect("//example.com/dashboard")).toBeUndefined();
    expect(safeRedirect(undefined)).toBeUndefined();
  });

  it("recognizes expired and other denied auth callbacks", () => {
    expect(authCallbackError("#error=access_denied&error_code=otp_expired")).toBe("otp_expired");
    expect(authCallbackError("#error=access_denied")).toBe("unknown");
    expect(authCallbackError("#type=recovery&access_token=token")).toBeUndefined();
  });

  it("moves alternate hosts to the canonical site without losing auth callbacks", () => {
    expect(canonicalSiteUrl({
      hostname: "pagecraft-owner-panel.lovable.app",
      pathname: "/auth",
      search: "?source=email",
      hash: "#access_token=token&type=recovery",
    })).toBe("https://skteam.ir/auth?source=email#access_token=token&type=recovery");
    expect(canonicalSiteUrl({
      hostname: "skteam.ir",
      pathname: "/auth",
      search: "",
      hash: "",
    })).toBeUndefined();
    expect(canonicalSiteUrl({
      hostname: "www.skteam.ir",
      pathname: "/auth",
      search: "",
      hash: "#type=recovery",
    })).toBe("https://skteam.ir/auth#type=recovery");
  });

  it("recognizes implicit recovery tokens after a cross-domain redirect", () => {
    expect(isRecoveryCallback("#access_token=token&type=recovery")).toBe(true);
    expect(isRecoveryCallback("#access_token=token&type=signup")).toBe(false);
    expect(isRecoveryCallback("#type=recovery")).toBe(false);
  });
});

describe("subscription remaining days", () => {
  const now = new Date("2026-11-07T00:00:00.000Z");

  it("rounds a partial remaining day up", () => {
    expect(remainingDays("2026-11-08T12:00:00.000Z", now)).toBe(2);
  });

  it("returns zero at expiry and after expiry", () => {
    expect(remainingDays("2026-11-07T00:00:00.000Z", now)).toBe(0);
    expect(remainingDays("2026-11-01T00:00:00.000Z", now)).toBe(0);
  });
});
