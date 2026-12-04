import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles, LoaderCircle, Check } from "lucide-react";
import { generateProductCopy, type ProductCopy } from "@/lib/ai.functions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export function AiCopyEditor({ title, platform, onApply }: { title: string; platform: string; onApply: (copy: ProductCopy) => void }) {
  const generate = useServerFn(generateProductCopy);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<ProductCopy | null>(null);
  const run = async () => {
    setBusy(true); setError("");
    try { setDraft(await generate({ data: { title, platform, notes } })); }
    catch { setError("تولید محتوا انجام نشد؛ دسترسی و اعتبار هوش مصنوعی را بررسی کنید و دوباره تلاش کنید."); }
    finally { setBusy(false); }
  };
  return <section className="border-y border-border py-4 space-y-3">
    <Label htmlFor="ai-notes">قابلیت‌های واقعی و نکات محصول برای هوش مصنوعی</Label>
    <Textarea id="ai-notes" maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} />
    <Button type="button" variant="outline" disabled={busy || title.trim().length < 2} onClick={run}>
      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      {busy ? "در حال نوشتن…" : "نوشتن با هوش مصنوعی"}
    </Button>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {draft && <div className="space-y-3" aria-label="پیش‌نویس هوش مصنوعی">
      <p className="text-sm leading-7">{draft.short_fa}</p>
      <ul className="text-sm leading-7 list-disc ps-5">{draft.features_fa.map((f, i) => <li key={i}>{f}</li>)}</ul>
      <details><summary className="cursor-pointer text-sm text-muted-foreground">متن انگلیسی</summary><p dir="ltr" className="text-sm leading-7">{draft.short_en}</p><ul dir="ltr" className="text-sm leading-7 list-disc ps-5">{draft.features_en.map((f, i) => <li key={i}>{f}</li>)}</ul></details>
      <Button type="button" disabled={busy} onClick={() => { onApply(draft); setDraft(null); }}><Check className="h-4 w-4" />اعمال پیش‌نویس در فرم</Button>
    </div>}
  </section>;
}