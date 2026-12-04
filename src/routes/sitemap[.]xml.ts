import { createFileRoute } from "@tanstack/react-router";
import { getRouterInstance } from "@tanstack/react-start";
import { isSitemapRouteIncluded, sitemapStaticPaths, sitemapXML, sitemapPathForLocation, collectSitemapProducts, type SitemapEntry } from "@/lib/sitemap";
import type { Database } from "@/integrations/supabase/types";

const BASE_URL = "https://pagecraft-owner-panel.lovable.app";
export const Route = createFileRoute("/sitemap.xml")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async () => {
    try {
      const router = await getRouterInstance();
      const entries: SitemapEntry[] = sitemapStaticPaths(router).map(path => ({ path }));
      const routeId = "/shop/$id";
      if (isSitemapRouteIncluded(router.routesById[routeId])) {
        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env['SUPABASE_URL'];
        const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
        if (!url || !key) throw new Error("Public content configuration missing");
        const client = createClient<Database>(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { fetch: (input, init) => {
            const headers = new Headers(init?.headers);
            if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
            headers.set("apikey", key);
            return fetch(input, { ...init, headers });
          } },
        });
        const products = await collectSitemapProducts(async (offset, end) => {
          const { data, error } = await client.from("bots").select("slug").eq("published", true).order("id").range(offset, end);
          if (error) throw error;
          return data;
        });
        for (const product of products) {
          const location = router.buildLocation({ to: "/shop/$id", params: { id: product.slug }, search: () => ({}), hash: "" });
          const path = sitemapPathForLocation(router, location, routeId);
          if (path) entries.push({ path });
        }
      }
      if (!entries.length) return new Response("No public pages", { status: 404, headers: { "Cache-Control": "no-store" } });
      return new Response(sitemapXML(BASE_URL, entries), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    } catch {
      return new Response("Sitemap temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
    }
  } } },
});