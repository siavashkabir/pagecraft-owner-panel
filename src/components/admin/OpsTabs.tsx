import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, X, Copy, Trash2, Download } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const fa = (n: number | null | undefined) => (n ?? 0).toLocaleString("fa-IR");
const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("fa-IR") : "—");
const payStatus: Record<string, string> = { initiated: "شروع‌شده", awaiting_review: "در انتظار بررسی", paid: "پرداخت‌شده", failed: "ناموفق", rejected: "ردشده", refunded: "بازگشت وجه" };
const Title = ({ t }: { t: string }) => <h1 className="text-2xl font-black mb-6">{t}</h1>;
const Empty = ({ t }: { t: string }) => <p className="text-muted-foreground">{t}</p>;

function exportCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const keys = Object.keys(rows[0] ?? {});
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = "\uFEFF" + [keys.join(","), ...rows.map((r) => keys.map((k) => esc(r[k])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  a.download = `${name}.csv`;
  a.click();
}

export function PaymentsTab() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"awaiting_review" | "all">("awaiting_review");
  const { data = [] } = useQuery({
    queryKey: ["admin-payments", filter],
    queryFn: async () => {
      let q = supabase.from("payments").select("*, orders(id, bot_id, plan_months, type, bots(title:title_fa))").order("created_at", { ascending: false }).limit(200);
      if (filter !== "all") q = q.eq("status", filter);
      const { data, error } = await q;
      if (error) throw error;
      return data ?? [];
    },
  });
  const review = async (id: string, approve: boolean) => {
    const note = approve ? null : prompt("دلیل رد (اختیاری):");
    const { error } = await supabase.rpc("admin_review_payment", { p_payment: id, p_approve: approve, p_note: note ?? "" });
    if (error) { toast.error("انجام نشد: " + error.message); return; }
    toast.success(approve ? "تأیید شد و لایسنس صادر شد" : "رد شد");
    qc.invalidateQueries({ queryKey: ["admin-payments"] });
    qc.invalidateQueries({ queryKey: ["admin-licenses"] });
  };
  const openReceipt = async (path: string) => {
    const { data } = await supabase.storage.from("receipts").createSignedUrl(path, 300);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
    else toast.error("رسید پیدا نشد");
  };
  return (
    <>
      <Title t="سفارش‌ها و پرداخت‌ها" />
      <div className="flex flex-wrap gap-2 mb-4">
        <Button size="sm" variant={filter === "awaiting_review" ? "default" : "outline"} onClick={() => setFilter("awaiting_review")}>در انتظار بررسی</Button>
        <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>همه</Button>
        <Button size="sm" variant="ghost" onClick={() => exportCsv("payments", data.map(({ orders: _o, ...p }) => p))}><Download className="h-4 w-4 me-1" />خروجی اکسل</Button>
      </div>
      {data.length === 0 && <Empty t="موردی نیست." />}
      <div className="grid gap-3">
        {data.map((p) => (
          <div key={p.id} className="glass rounded-2xl p-5 grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-bold">{fa(p.amount)} تومان <span className="text-xs text-muted-foreground">({p.method === "card_to_card" ? "کارت‌به‌کارت" : "درگاه"})</span></span>
              <span className="text-xs rounded-full px-3 py-1 bg-primary/15 text-primary">{payStatus[p.status]}</span>
            </div>
            <div className="text-sm text-muted-foreground">{((p.orders ?? []) as { type: string; plan_months: number | null; bots: { title: string } | null }[]).map((o) => `${o.bots?.title ?? o.type}${o.plan_months ? ` (${fa(o.plan_months)} ماهه)` : ""}`).join("، ")}</div>
            <div className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString("fa-IR")}{p.receipt_reference && <> · پیگیری: <span dir="ltr">{p.receipt_reference}</span></>}{p.payer_note && <> · {p.payer_note}</>}</div>
            <div className="flex flex-wrap gap-2">
              {p.receipt_path && <Button size="sm" variant="outline" onClick={() => openReceipt(p.receipt_path!)}>مشاهده رسید</Button>}
              {p.status === "awaiting_review" && <>
                <Button size="sm" onClick={() => review(p.id, true)}><Check className="h-4 w-4 me-1" />تأیید و تحویل</Button>
                <Button size="sm" variant="destructive" onClick={() => review(p.id, false)}><X className="h-4 w-4 me-1" />رد</Button>
              </>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

export function LicensesTab() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-licenses"],
    queryFn: async () => (await supabase.from("licenses").select("*, bots(title:title_fa)").order("created_at", { ascending: false }).limit(300)).data ?? [],
  });
  const revoke = async (id: string) => {
    if (!confirm("این لایسنس باطل شود؟")) return;
    const { error } = await supabase.from("licenses").update({ status: "revoked" }).eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["admin-licenses"] });
  };
  return (
    <>
      <Title t="لایسنس‌ها" />
      <Button size="sm" variant="ghost" className="mb-4" onClick={() => exportCsv("licenses", data.map(({ bots, ...l }) => ({ ...l, bot: bots?.title })))}><Download className="h-4 w-4 me-1" />خروجی اکسل</Button>
      {data.length === 0 && <Empty t="هنوز لایسنسی صادر نشده است." />}
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((l) => (
          <div key={l.id} className="glass rounded-2xl p-4 grid gap-2 text-sm">
            <div className="flex justify-between"><b>{l.bots?.title ?? "—"}</b><span className={l.status === "active" ? "text-primary" : "text-destructive"}>{l.status === "active" ? "فعال" : l.status === "expired" ? "منقضی" : "باطل"}</span></div>
            <button className="flex items-center gap-2 font-mono text-xs text-start" dir="ltr" onClick={() => { navigator.clipboard.writeText(l.license_key); toast.success("کپی شد"); }}><Copy className="h-3 w-3" />{l.license_key}</button>
            <div className="text-xs text-muted-foreground">{fa(l.plan_months)} ماهه · {date(l.starts_at)} تا {date(l.expires_at)}</div>
            {l.status === "active" && <Button size="sm" variant="outline" className="justify-self-start" onClick={() => revoke(l.id)}>ابطال</Button>}
          </div>
        ))}
      </div>
    </>
  );
}

type Customer = { id: string; email: string; display_name: string | null; created_at: string; last_sign_in_at: string | null; orders_count: number; active_licenses_count: number };

export function MembersTab() {
  const { data = [] } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: async () => {
      const { data, error } = await (supabase.rpc as unknown as (n: string) => Promise<{ data: Customer[] | null; error: Error | null }>)("admin_list_customers");
      if (error) throw error;
      return data ?? [];
    },
  });
  const [q, setQ] = useState("");
  const rows = data.filter((m) => !q || `${m.email} ${m.display_name ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Title t={`اعضا (${fa(data.length)})`} />
      <div className="flex flex-wrap gap-2 mb-4">
        <Input placeholder="جستجوی نام یا ایمیل" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <Button size="sm" variant="ghost" onClick={() => exportCsv("members", data)}><Download className="h-4 w-4 me-1" />خروجی اکسل</Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {rows.map((m) => (
          <div key={m.id} className="glass rounded-2xl p-4 text-sm grid gap-1">
            <b>{m.display_name || "بدون نام"}</b>
            <span dir="ltr" className="text-primary text-start">{m.email}</span>
            <span className="text-xs text-muted-foreground">عضویت: {date(m.created_at)} · آخرین ورود: {date(m.last_sign_in_at)}</span>
            <span className="text-xs">سفارش‌ها: {fa(Number(m.orders_count))} · لایسنس فعال: {fa(Number(m.active_licenses_count))}</span>
          </div>
        ))}
      </div>
    </>
  );
}

export function CouponsTab() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({
    queryKey: ["admin-coupons"],
    queryFn: async () => (await supabase.from("coupons").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const [f, setF] = useState({ code: "", kind: "percent" as "percent" | "fixed", value: "", max_uses: "", expires_at: "" });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-coupons"] });
  const add = async () => {
    const value = Number(f.value);
    if (!f.code.trim() || !value) { toast.error("کد و مقدار را وارد کنید"); return; }
    const { error } = await supabase.from("coupons").insert({
      code: f.code.trim().toUpperCase(), kind: f.kind, value,
      max_uses: f.max_uses ? Number(f.max_uses) : null,
      expires_at: f.expires_at ? new Date(f.expires_at).toISOString() : null,
    });
    if (error) { toast.error(error.message); return; }
    setF({ code: "", kind: "percent", value: "", max_uses: "", expires_at: "" });
    toast.success("کد ساخته شد");
    refresh();
  };
  const toggle = async (id: string, active: boolean) => { await supabase.from("coupons").update({ active }).eq("id", id); refresh(); };
  const del = async (id: string) => { if (confirm("حذف شود؟")) { await supabase.from("coupons").delete().eq("id", id); refresh(); } };
  return (
    <>
      <Title t="کدهای تخفیف" />
      <div className="glass rounded-2xl p-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end mb-6">
        <div><Label>کد</Label><Input dir="ltr" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} /></div>
        <div><Label>نوع</Label>
          <select className="w-full h-9 rounded-md border bg-background px-2 text-sm" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as "percent" | "fixed" })}>
            <option value="percent">درصدی</option><option value="fixed">مبلغی (تومان)</option>
          </select></div>
        <div><Label>مقدار</Label><Input type="number" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} /></div>
        <div><Label>حداکثر استفاده</Label><Input type="number" value={f.max_uses} onChange={(e) => setF({ ...f, max_uses: e.target.value })} /></div>
        <div><Label>تاریخ انقضا</Label><Input type="date" value={f.expires_at} onChange={(e) => setF({ ...f, expires_at: e.target.value })} /></div>
        <Button onClick={add} className="sm:col-span-2 lg:col-span-5">افزودن کد</Button>
      </div>
      {data.length === 0 && <Empty t="هنوز کدی ساخته نشده است." />}
      <div className="grid gap-3 md:grid-cols-2">
        {data.map((c) => (
          <div key={c.id} className="glass rounded-2xl p-4 flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0">
              <b dir="ltr" className="font-mono">{c.code}</b>
              <div className="text-xs text-muted-foreground">{c.kind === "percent" ? `${fa(c.value)}٪` : `${fa(c.value)} تومان`} · استفاده {fa(c.used_count)}{c.max_uses ? ` از ${fa(c.max_uses)}` : ""} · انقضا {date(c.expires_at)}</div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Switch checked={c.active} onCheckedChange={(v) => toggle(c.id, v)} />
              <Button size="icon" variant="ghost" onClick={() => del(c.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
