import { createFileRoute } from "@tanstack/react-router";
import { botsQuery } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { Storefront } from "@/components/site/Storefront";
export const Route = createFileRoute("/shop/")({ staticData: { sitemap: true }, validateSearch: (search: Record<string, unknown>): { q?: string } => typeof search['q'] === 'string' && search['q'] ? { q: search['q'].slice(0, 200) } : {}, head: () => ({ meta: pageMeta("محصولات و پلتفرم‌ها | فروشگاه SK Team", "اجاره سایت اصناف، ربات‌های هوشمند، راهکارهای هوش مصنوعی، طراحی سایت و توسعه اختصاصی در فروشگاه SK Team.") }), loader: ({ context }) => context.queryClient.ensureQueryData(botsQuery), component: Storefront });