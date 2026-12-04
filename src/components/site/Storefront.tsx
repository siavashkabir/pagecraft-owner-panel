import { useState } from "react";
import { Search, SlidersHorizontal, PackageOpen } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { botsQuery } from "@/lib/content";
import { platforms, categories, filterProducts } from "@/lib/store";
import { useLang } from "@/lib/lang";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BotCard } from "./BotCard";
import { Link, useSearch, useNavigate } from "@tanstack/react-router";
import { productSections } from "@/lib/waas";

export function Storefront() {
  const { data } = useSuspenseQuery(botsQuery);
  const { lang } = useLang(); const fa = lang === "fa";
  const { q } = useSearch({ strict: false });
  const search = q ?? "";
  const navigate = useNavigate();
  const setSearch = (q: string) => { void navigate({ to: "/shop", search: { q }, replace: true }); };
  const [platform, setPlatform] = useState("all"); const [category, setCategory] = useState("all");
  const products = filterProducts(data, platform, category, search);
  return <div className="mx-auto max-w-7xl px-4 pt-12">
    <div className="flex items-end justify-between gap-6 flex-wrap pb-8 border-b border-border"><div><p className="text-accent text-sm mb-3" dir="ltr">SK.TEAM / STORE</p><h1 className="text-3xl md:text-5xl font-black mb-4">{fa ? "محصولات و پلتفرم‌های SK Team" : "SK Team products & platforms"}</h1><p className="text-muted-foreground">{fa ? "پلتفرم اجاره سایت، ربات‌ها، هوش مصنوعی، طراحی سایت و توسعه سفارشی" : "Site rental, bots, AI, web design and custom development"}</p></div><div className="relative w-full sm:w-72"><Search className="absolute start-3 top-3 h-4 w-4 text-muted-foreground"/><Input aria-label={fa ? "جستجوی محصولات" : "Search products"} placeholder={fa ? "جستجوی ربات…" : "Search bots…"} className="ps-10 h-10" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
    <nav aria-label={fa ? "بخش‌های محصولات" : "Product sections"} className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-6">{productSections.map(sec => sec.id === "bots" || sec.id === "ai"
      ? <button key={sec.id} type="button" onClick={() => { setPlatform("all"); setCategory(sec.id === "ai" ? "ai" : "all"); }} aria-pressed={sec.id === "ai" ? category === "ai" : category !== "ai"} className="glass rounded-2xl p-4 text-start hover:border-primary aria-pressed:border-primary transition-colors"><div className="font-bold text-sm">{fa ? sec.fa : sec.en}</div><div className="text-xs text-muted-foreground mt-1">{fa ? sec.descFa : sec.descEn}</div></button>
      : <Link key={sec.id} to={sec.to} className="glass rounded-2xl p-4 hover:border-primary transition-colors"><div className="font-bold text-sm">{fa ? sec.fa : sec.en}</div><div className="text-xs text-muted-foreground mt-1">{fa ? sec.descFa : sec.descEn}</div></Link>)}</nav>
    <div className="flex flex-wrap gap-2 py-6" aria-label="platform filters"><Button variant={platform === "all" ? "default" : "outline"} onClick={() => setPlatform("all")}>{fa ? "همه پلتفرم‌ها" : "All platforms"}</Button>{platforms.map(p => <Button key={p.id} variant={platform === p.id ? "default" : "outline"} aria-pressed={platform === p.id} onClick={() => setPlatform(p.id)}>{fa ? p.fa : p.en}<span className="text-xs opacity-70">{data.filter(b => b.published && b.platform === p.id).length.toLocaleString(lang)}</span></Button>)}</div>
    <div className="flex flex-wrap items-center gap-2 pb-6"><SlidersHorizontal className="w-4 h-4 text-accent me-2"/><Button size="sm" variant={category === "all" ? "secondary" : "ghost"} onClick={() => setCategory("all")}>{fa ? "همه دسته‌ها" : "All categories"}</Button>{categories.map(c => <Button key={c.id} size="sm" variant={category === c.id ? "secondary" : "ghost"} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>{fa ? c.fa : c.en}</Button>)}</div>
    <p className="text-sm text-muted-foreground mb-5">{products.length.toLocaleString(lang)} {fa ? "محصول" : "products"}</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{products.map(bot => <BotCard key={bot.id} bot={bot}/>)}</div>
    {!products.length && <div className="text-center py-20"><PackageOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4"/><h2 className="font-bold text-xl mb-3">{fa ? "محصولی پیدا نشد" : "No products found"}</h2><p className="text-muted-foreground mb-5">{fa ? "برای این انتخاب موردی موجود نیست؛ فیلترها را تغییر دهید." : "No items match this selection; try changing the filters."}</p><Button variant="outline" onClick={() => { setPlatform("all"); setCategory("all"); setSearch(""); }}>{fa ? "پاک کردن فیلترها" : "Clear filters"}</Button></div>}
  </div>;
}