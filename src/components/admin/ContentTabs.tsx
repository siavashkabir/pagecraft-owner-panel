import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const H = ({ t }: { t: string }) => <h1 className="text-2xl font-black mb-6">{t}</h1>;
const F = ({ l, children }: { l: string; children: React.ReactNode }) => <div className="grid gap-1.5"><Label className="text-xs text-muted-foreground">{l}</Label>{children}</div>;
type Card = { number: string; holder?: string; bank?: string };
type CardCfg = { enabled: boolean; cards: Card[]; instructions_fa: string; instructions_en: string };
type GwCfg = { enabled: boolean; provider: string; sandbox: boolean };

export function PaymentSettingsTab() {
  const [card, setCard] = useState<CardCfg | null>(null);
  const [gw, setGw] = useState<GwCfg | null>(null);
  const [merchant, setMerchant] = useState("");
  const status = useQuery({ queryKey: ["secret-status"], queryFn: async () => (await supabase.rpc("admin_secret_status")).data ?? [] });
  useEffect(() => { void (async () => {
    const { data } = await supabase.from("private_settings").select("key,value").in("key", ["card_to_card", "gateway"]);
    const get = (k: string) => (data?.find(r => r.key === k)?.value ?? {}) as Record<string, unknown>;
    const c = get("card_to_card"), g = get("gateway");
    setCard({ enabled: Boolean(c["enabled"]), cards: Array.isArray(c["cards"]) ? (c["cards"] as Card[]) : [], instructions_fa: String(c["instructions_fa"] ?? ""), instructions_en: String(c["instructions_en"] ?? "") });
    setGw({ enabled: Boolean(g["enabled"]), provider: String(g["provider"] ?? "zarinpal"), sandbox: Boolean(g["sandbox"]) });
  })(); }, []);
  if (!card || !gw) return null;
  const merchantSet = status.data?.some(s => s.key === "gateway_merchant_id" && s.is_set);
  const save = async () => {
    const cards = card.cards.map(c => ({ ...c, number: c.number.replace(/[^\d-]/g, "") })).filter(c => c.number.replace(/-/g, "").length === 16);
    if (card.enabled && !cards.length) { toast.error("برای فعال‌سازی کارت‌به‌کارت حداقل یک شماره کارت ۱۶ رقمی لازم است"); return; }
    const { error } = await supabase.from("private_settings").upsert([{ key: "card_to_card", value: { ...card, cards }, updated_at: new Date().toISOString() }, { key: "gateway", value: gw, updated_at: new Date().toISOString() }]);
    if (error) { toast.error(error.message); return; }
    if (merchant.trim()) { const { error: e } = await supabase.rpc("admin_set_secret", { p_key: "gateway_merchant_id", p_value: merchant.trim() }); if (e) { toast.error(e.message); return; } setMerchant(""); void status.refetch(); }
    toast.success("تنظیمات پرداخت ذخیره شد");
  };
  return <>
    <H t="تنظیمات پرداخت" />
    <section className="glass rounded-2xl p-5 grid gap-4 mb-6">
      <div className="flex items-center gap-3"><Switch checked={card.enabled} onCheckedChange={v => setCard({ ...card, enabled: v })} /><b>کارت‌به‌کارت فعال باشد</b></div>
      {card.cards.map((c, i) => <div key={i} className="grid sm:grid-cols-[2fr_1fr_1fr_auto] gap-2 items-end">
        <F l="شماره کارت"><Input dir="ltr" value={c.number} onChange={e => setCard({ ...card, cards: card.cards.map((x, j) => j === i ? { ...x, number: e.target.value } : x) })} /></F>
        <F l="نام صاحب کارت"><Input value={c.holder ?? ""} onChange={e => setCard({ ...card, cards: card.cards.map((x, j) => j === i ? { ...x, holder: e.target.value } : x) })} /></F>
        <F l="بانک"><Input value={c.bank ?? ""} onChange={e => setCard({ ...card, cards: card.cards.map((x, j) => j === i ? { ...x, bank: e.target.value } : x) })} /></F>
        <Button variant="ghost" size="icon" aria-label="حذف کارت" onClick={() => setCard({ ...card, cards: card.cards.filter((_, j) => j !== i) })}><Trash2 className="h-4 w-4 text-destructive" /></Button>
      </div>)}
      <Button variant="outline" className="justify-self-start" onClick={() => setCard({ ...card, cards: [...card.cards, { number: "" }] })}><Plus className="h-4 w-4" />افزودن کارت</Button>
      <F l="راهنمای واریز برای مشتری"><Textarea value={card.instructions_fa} onChange={e => setCard({ ...card, instructions_fa: e.target.value })} /></F>
    </section>
    <section className="glass rounded-2xl p-5 grid gap-4 mb-6">
      <div className="flex items-center gap-3"><Switch checked={gw.enabled} onCheckedChange={v => setGw({ ...gw, enabled: v })} /><b>درگاه آنلاین فعال باشد</b></div>
      <F l="نام درگاه"><Input dir="ltr" value={gw.provider} onChange={e => setGw({ ...gw, provider: e.target.value })} /></F>
      <F l={`کد مرچنت درگاه ${merchantSet ? "(ثبت شده؛ برای تغییر مقدار جدید وارد کنید)" : "(ثبت نشده)"}`}><Input type="password" dir="ltr" autoComplete="off" value={merchant} onChange={e => setMerchant(e.target.value)} /></F>
      <p className="text-xs text-muted-foreground leading-6">کد مرچنت به‌صورت محرمانه ذخیره می‌شود و دوباره نمایش داده نمی‌شود. پرداخت آنلاین در صفحه خرید تنها پس از اتصال کامل سرویس درگاه نمایش داده می‌شود.</p>
    </section>
    <Button onClick={save}>ذخیره تنظیمات پرداخت</Button>
  </>;
}

type Page = Tables<"service_pages">;
const pageNames: Record<string, string> = { "custom-bot": "ربات سفارشی", "web-design": "طراحی سایت", saas: "اجاره سایت" };
export function ServicePagesTab() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin-service-pages"], queryFn: async () => (await supabase.from("service_pages").select("*").order("slug")).data ?? [] });
  const [rows, setRows] = useState<Page[]>([]);
  useEffect(() => setRows(data), [data]);
  const upd = (i: number, k: keyof Page, v: unknown) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: v } : r));
  const save = async (r: Page) => {
    const { slug, updated_at: _u, ...rest } = r;
    const { error } = await supabase.from("service_pages").update({ ...rest, updated_at: new Date().toISOString() }).eq("slug", slug);
    if (error) { toast.error(error.message); return; }
    toast.success("ذخیره شد"); void qc.invalidateQueries({ queryKey: ["service-pages"] }); void qc.invalidateQueries({ queryKey: ["admin-service-pages"] });
  };
  return <><H t="صفحات خدمات و تعرفه اجاره" /><div className="grid gap-5">{rows.map((r, i) => <div key={r.slug} className="glass rounded-2xl p-5 grid md:grid-cols-2 gap-3">
    <div className="md:col-span-2 flex items-center justify-between"><b>{pageNames[r.slug]}</b><div className="flex items-center gap-2"><Label>نمایش</Label><Switch checked={r.enabled} onCheckedChange={v => upd(i, "enabled", v)} /></div></div>
    <F l="عنوان فارسی"><Input value={r.title_fa} onChange={e => upd(i, "title_fa", e.target.value)} /></F>
    <F l="Title"><Input dir="ltr" value={r.title_en} onChange={e => upd(i, "title_en", e.target.value)} /></F>
    <F l="توضیحات کامل فارسی"><Textarea rows={8} value={r.body_fa} onChange={e => upd(i, "body_fa", e.target.value)} /></F>
    <F l="Full description"><Textarea rows={8} dir="ltr" value={r.body_en} onChange={e => upd(i, "body_en", e.target.value)} /></F>
    {r.slug === "saas" && <>
      <F l="آدرس پلتفرم مادر"><Input dir="ltr" value={r.platform_url ?? ""} onChange={e => upd(i, "platform_url", e.target.value || null)} /></F><div />
      {([1, 3, 6, 12] as const).map(m => <F key={m} l={`قیمت ${m.toLocaleString("fa")} ماهه (تومان)`}><Input type="number" min={1} value={r[`price_${m}`] ?? ""} onChange={e => upd(i, `price_${m}`, e.target.value ? Number(e.target.value) : null)} /></F>)}
    </>}
    <Button className="md:col-span-2 justify-self-start" onClick={() => save(r)}>ذخیره</Button>
  </div>)}</div></>;
}

type Style = Tables<"design_styles">;
export function StylesTab() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin-styles"], queryFn: async () => (await supabase.from("design_styles").select("*").order("sort_order")).data ?? [] });
  const [rows, setRows] = useState<Partial<Style>[]>([]);
  useEffect(() => setRows(data), [data]);
  const upd = (i: number, k: keyof Style, v: unknown) => setRows(rows.map((r, j) => j === i ? { ...r, [k]: v } : r));
  const refresh = () => { void qc.invalidateQueries({ queryKey: ["admin-styles"] }); void qc.invalidateQueries({ queryKey: ["design-styles"] }); };
  const save = async (r: Partial<Style>) => {
    if (!r.slug || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.slug) || !r.title_fa) { toast.error("نامک انگلیسی و عنوان فارسی لازم است"); return; }
    const { id, created_at: _c, ...rest } = r as Style;
    const res = id ? await supabase.from("design_styles").update(rest).eq("id", id) : await supabase.from("design_styles").insert(rest);
    if (res.error) { toast.error(res.error.message); return; } toast.success("ذخیره شد"); refresh();
  };
  const del = async (r: Partial<Style>) => { if (!r.id) { setRows(rows.filter(x => x !== r)); return; } if (confirm("حذف شود؟")) { await supabase.from("design_styles").delete().eq("id", r.id); refresh(); } };
  return <><div className="flex justify-between mb-6"><h1 className="text-2xl font-black">سبک‌های طراحی سایت</h1><Button onClick={() => setRows([...rows, { slug: "", title_fa: "", title_en: "", desc_fa: "", desc_en: "", published: true, sort_order: rows.length + 1 }])}><Plus className="h-4 w-4" />سبک جدید</Button></div>
    <div className="grid gap-4">{rows.map((r, i) => <div key={r.id ?? i} className="glass rounded-2xl p-5 grid md:grid-cols-2 gap-3">
      <F l="عنوان فارسی"><Input value={r.title_fa ?? ""} onChange={e => upd(i, "title_fa", e.target.value)} /></F>
      <F l="نامک انگلیسی"><Input dir="ltr" value={r.slug ?? ""} onChange={e => upd(i, "slug", e.target.value.toLowerCase())} /></F>
      <F l="توضیح کامل فارسی"><Textarea rows={5} value={r.desc_fa ?? ""} onChange={e => upd(i, "desc_fa", e.target.value)} /></F>
      <F l="Description"><Textarea rows={5} dir="ltr" value={r.desc_en ?? ""} onChange={e => upd(i, "desc_en", e.target.value)} /></F>
      <F l="آدرس تصویر پیش‌نمایش (اختیاری)"><Input dir="ltr" value={r.preview_url ?? ""} onChange={e => upd(i, "preview_url", e.target.value || null)} /></F>
      <div className="flex items-center gap-3"><Switch checked={r.published ?? true} onCheckedChange={v => upd(i, "published", v)} /><Label>نمایش در سایت</Label><div className="ms-auto flex gap-2"><Button variant="ghost" size="icon" aria-label="حذف سبک" onClick={() => del(r)}><Trash2 className="h-4 w-4 text-destructive" /></Button><Button onClick={() => save(r)}>ذخیره</Button></div></div>
    </div>)}</div></>;
}

export function TicketsTab() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["admin-tickets"], queryFn: async () => (await supabase.from("tickets").select("*, ticket_messages(id, body, is_staff, created_at)").order("updated_at", { ascending: false }).limit(100)).data ?? [] });
  const [reply, setReply] = useState<Record<string, string>>({});
  const send = async (id: string) => {
    const body = reply[id]?.trim(); if (!body) return;
    const { data: u } = await supabase.auth.getUser(); if (!u.user) return;
    const { error } = await supabase.from("ticket_messages").insert({ ticket_id: id, author_id: u.user.id, body });
    if (error) { toast.error(error.message); return; } setReply({ ...reply, [id]: "" }); void qc.invalidateQueries({ queryKey: ["admin-tickets"] });
  };
  const close = async (id: string) => { await supabase.from("tickets").update({ status: "closed" }).eq("id", id); void qc.invalidateQueries({ queryKey: ["admin-tickets"] }); };
  const label = { open: "باز", answered: "پاسخ داده شد", closed: "بسته" } as const;
  return <><H t="تیکت‌های پشتیبانی" />{!data.length && <p className="text-muted-foreground">تیکتی ثبت نشده است.</p>}<div className="grid gap-4">{data.map(t => <div key={t.id} className="glass rounded-2xl p-5 grid gap-3">
    <div className="flex justify-between gap-2"><b>{t.subject}</b><span className="text-xs text-primary">{label[t.status]}</span></div>
    {[...t.ticket_messages].sort((a, b) => a.created_at.localeCompare(b.created_at)).map(m => <p key={m.id} className={`rounded-lg p-3 text-sm whitespace-pre-line ${m.is_staff ? "bg-primary/10" : "bg-muted"}`}>{m.is_staff ? "پشتیبانی: " : "مشتری: "}{m.body}</p>)}
    {t.status !== "closed" && <><Textarea aria-label="پاسخ" value={reply[t.id] ?? ""} onChange={e => setReply({ ...reply, [t.id]: e.target.value })} /><div className="flex gap-2"><Button onClick={() => send(t.id)}>ارسال پاسخ</Button><Button variant="outline" onClick={() => close(t.id)}>بستن تیکت</Button></div></>}
  </div>)}</div></>;
}
