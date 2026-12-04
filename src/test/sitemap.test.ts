import { describe, expect, it } from "vitest";
import { collectSitemapProducts, sitemapXML } from "@/lib/sitemap";

describe("Public sitemap", () => {
  it("reads all product batches, including those after the first", async () => {
    const offsets: number[] = [];
    const rows = await collectSitemapProducts(async offset => {
      offsets.push(offset);
      return offset === 0 ? [{ slug: "one" }, { slug: "two" }] : offset === 2 ? [{ slug: "three" }] : [];
    }, 2);
    expect(rows.map(row => row.slug)).toEqual(["one", "two", "three"]);
    expect(offsets).toEqual([0, 2, 3]);
  });
  it("rejects later batch failures rather than returning a partial list", async () => {
    await expect(collectSitemapProducts(async offset => {
      if (offset === 0) return [{ slug: "first" }];
      throw new Error("Public read failed");
    }, 1)).rejects.toThrow("Public read failed");
  });
  it("uses the public origin and rejects external paths", () => {
    expect(sitemapXML("https://pagecraft-owner-panel.lovable.app", [{ path: "/saas" }])).toContain("<loc>https://pagecraft-owner-panel.lovable.app/saas</loc>");
    expect(() => sitemapXML("https://pagecraft-owner-panel.lovable.app", [{ path: "//other.example" }])).toThrow("Invalid sitemap path");
  });
});