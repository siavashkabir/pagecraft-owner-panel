import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { botsQuery } from "@/lib/content";
import { useLang } from "@/lib/lang";
import { matchSearch, staticSearchItems, type SearchItem } from "@/lib/waas";

export function GlobalSearch() {
  const { lang } = useLang(); const fa = lang === "fa";
  const [open, setOpen] = useState(false); const [q, setQ] = useState("");
  const nav = useNavigate();
  const { data: bots = [] } = useQuery({ ...botsQuery, enabled: open });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(o => !o); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  const products: SearchItem[] = useMemo(() => bots.filter(b => b.published).map(b => ({ title: (fa ? b.title_fa : b.title_en) || b.title_fa, hint: `${b.platform} ${b.title_en} ${b.title_fa} ${(fa ? b.short_fa : b.short_en) ?? ""}`, to: "/shop/$id", params: { id: b.slug } })), [bots, fa]);
  const pages = matchSearch(staticSearchItems(fa), q); const found = matchSearch(products, q);
  const go = (i: SearchItem) => { setOpen(false); setQ(""); if (i.params) nav({ to: "/shop/$id", params: i.params }); else nav({ to: i.to }); };
  return <>
    <Button variant="ghost" size="sm" onClick={() => setOpen(true)} aria-label={fa ? "جستجو در سایت" : "Search site"} className="gap-2"><Search className="h-4 w-4" /><kbd className="hidden lg:inline text-[10px] opacity-60" dir="ltr">Ctrl K</kbd></Button>
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={fa ? "جستجوی محصول، صنف یا خدمت…" : "Search products, industries, services…"} value={q} onValueChange={setQ} />
      <CommandList>
        {found.length === 0 && pages.length === 0 && <CommandEmpty>{fa ? "نتیجه‌ای پیدا نشد." : "No results."}</CommandEmpty>}
        {found.length > 0 && <CommandGroup heading={fa ? "محصولات" : "Products"}>{found.slice(0, 12).map(i => <CommandItem key={i.params?.id} value={`${i.title} ${i.hint}`} forceMount onSelect={() => go(i)}>{i.title}</CommandItem>)}</CommandGroup>}
        {pages.length > 0 && <CommandGroup heading={fa ? "بخش‌ها و صنف‌ها" : "Sections & industries"}>{pages.map(i => <CommandItem key={i.title} value={`${i.title} ${i.hint}`} forceMount onSelect={() => go(i)}><span className="truncate">{i.title}</span><span className="ms-auto text-xs text-muted-foreground truncate max-w-[45%]">{i.hint}</span></CommandItem>)}</CommandGroup>}
      </CommandList>
    </CommandDialog>
  </>;
}
