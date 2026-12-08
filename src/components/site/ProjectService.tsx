import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Bot, Globe, CheckCircle2, ArrowLeft, Send, Sparkles, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { projectSchema, platforms, models, styles } from "@/lib/store";
import { submitProject } from "@/lib/content.functions";
import { useLang } from "@/lib/lang";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export function ProjectService({ kind }: { kind: "bot" | "website" }) {
  const { lang } = useLang(); const fa = lang === "fa"; const website = kind === "website";
  const slug = website ? "web-design" : "custom-bot";

  const { data: pageData } = useQuery({
    queryKey: ["service-page", slug],
    queryFn: async () => {
      const { data } = await supabase.from("service_pages").select("*").eq("slug", slug).maybeSingle();
      return data;
    },
    staleTime: 60_000,
  });

  const { data: dbStyles = [] } = useQuery({
    queryKey: ["service-design-styles"],
    queryFn: async () => {
      const { data } = await supabase.from("design_styles").select("*").eq("published", true).order("sort_order");
      return data ?? [];
    },
    enabled: website,
    staleTime: 60_000,
  });

  const [form, setForm] = useState({ kind, name: "", contact: "", platform: "telegram", model: "corporate", style: "neon", budget: "", idea: "" });
  const [busy, setBusy] = useState(false); const [sent, setSent] = useState(false); const submit = useServerFn(submitProject);
  const update = (key: string, value: string) => setForm(f => ({ ...f, [key]: value }));
  const steps = fa ? ["ایده و نیازسنجی", "مشاوره و برآورد", "طراحی و ساخت", "آزمایش و تحویل"] : ["Idea & requirements", "Consultation & estimate", "Design & build", "Testing & delivery"];

  const defaultTitle = website ? (fa ? "طراحی سایت اختصاصی" : "Custom website design") : (fa ? "ساخت ربات سفارشی" : "Custom bot development");
  const title = (fa ? pageData?.title_fa : pageData?.title_en) || defaultTitle;

  const defaultDesc = website 
    ? (fa ? "صفحه‌ای که در آن هستید خودش نمونه کار ماست؛ سایت بعدی می‌تواند برای شما باشد." : "The website you are visiting is our own portfolio. Your website could be next.") 
    : (fa ? "از یک ایده تا رباتی متناسب با نیاز شما؛ مطابق امکانات واقعی هر پلتفرم." : "From your idea to a tailored bot, within each platform’s actual capabilities.");
  const desc = (fa ? pageData?.body_fa : pageData?.body_en) || defaultDesc;

  function options(field: "platform" | "model" | "style", label: string, list: ReadonlyArray<{ id: string; fa: string; en: string }>) { 
    return <div className="space-y-2"><Label htmlFor={field}>{label}</Label><Select value={form[field]} onValueChange={v => update(field,v)}><SelectTrigger id={field}><SelectValue/></SelectTrigger><SelectContent>{list.map(item => <SelectItem key={item.id} value={item.id}>{fa ? item.fa : item.en}</SelectItem>)}</SelectContent></Select></div>; 
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-12">
      <div className="flex gap-4 items-center mb-6">
        {website ? <Globe className="w-10 h-10 text-accent"/> : <Bot className="w-10 h-10 text-accent"/>}
        <h1 className="text-3xl md:text-4xl font-black">{title}</h1>
      </div>
      
      <p className="text-muted-foreground leading-8 max-w-3xl whitespace-pre-line text-lg mb-8">
        {desc}
      </p>

      <ol className="grid grid-cols-2 md:grid-cols-4 gap-5 my-10 border-y border-border py-7">
        {steps.map((step,i) => <li key={step}><span className="text-accent text-sm" dir="ltr">0{i+1}</span><p className="font-bold mt-2">{step}</p></li>)}
      </ol>

      {website && (
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-6 h-6 text-accent" />
            <h2 className="text-2xl font-black">{fa ? "سبک‌های طراحی سایت (همراه با پیش‌نمایش و توضیحات)" : "Website Design Styles"}</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-8">
            {dbStyles.length > 0 ? (
              dbStyles.map((st) => (
                <div key={st.id} className="glass rounded-2xl p-5 border border-border hover:border-accent/50 transition-all flex flex-col justify-between">
                  <div>
                    {st.preview_url ? (
                      <img src={st.preview_url} alt={st.title_fa} className="w-full h-40 object-cover rounded-xl mb-4 border border-border/50" />
                    ) : (
                      <div className="w-full h-32 bg-card rounded-xl mb-4 flex items-center justify-center border border-border/30 text-muted-foreground">
                        <ImageIcon className="w-8 h-8 opacity-40" />
                      </div>
                    )}
                    <h3 className="font-bold text-lg mb-2 text-primary">{fa ? st.title_fa : st.title_en}</h3>
                    <p className="text-sm text-muted-foreground leading-6 whitespace-pre-line">
                      {fa ? st.desc_fa : st.desc_en}
                    </p>
                  </div>
                  <Button 
                    variant={form.style === st.slug ? "default" : "outline"} 
                    size="sm" 
                    className="mt-4 w-full"
                    onClick={() => update("style", st.slug)}
                  >
                    {form.style === st.slug ? (fa ? "سبک انتخاب‌شده" : "Selected") : (fa ? "انتخاب این سبک" : "Select this style")}
                  </Button>
                </div>
              ))
            ) : (
              styles.map((m) => (
                <div key={m.id} className="glass rounded-2xl p-5 border border-border">
                  <h3 className="font-bold text-lg mb-2 text-primary">{fa ? m.fa : m.en}</h3>
                  <Button variant={form.style === m.id ? "default" : "outline"} size="sm" className="mt-4 w-full" onClick={() => update("style", m.id)}>
                    {fa ? "انتخاب سبک" : "Select"}
                  </Button>
                </div>
              ))
            )}
          </div>

          <div className="mb-10">
            <h3 className="text-xl font-bold mb-4">{fa ? "مدل‌های کاربردی سایت" : "Website models"}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {models.map(m => <Button key={m.id} variant={form.model === m.id ? "default" : "outline"} className="h-14 font-medium" onClick={() => update("model", m.id)}>{fa ? m.fa : m.en}</Button>)}
            </div>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10">
        <div>
          <h2 className="text-2xl font-bold mb-5">{fa ? "درخواست برآورد پروژه" : "Request an estimate"}</h2>
          <p className="text-muted-foreground leading-8">
            {fa ? "هزینه و زمان تحویل پس از بررسی ایده و دامنه پروژه اعلام می‌شود. ثبت درخواست به معنی پرداخت یا شروع ساخت نیست." : "Cost and delivery time are quoted after reviewing your requirements. Sending a request does not start billing or development."}
          </p>
          <div className="mt-6 flex items-center gap-2 text-accent">
            <ArrowLeft className="h-5 w-5 ltr:rotate-180"/>
            {fa ? "مرحله فعلی: ایده و نیازسنجی" : "Current stage: idea & requirements"}
          </div>
        </div>

        {sent ? (
          <div role="status" className="border border-border rounded-lg p-8 bg-card">
            <CheckCircle2 className="text-accent w-10 h-10 mb-4"/>
            <h2 className="font-bold text-xl mb-3">{fa ? "درخواست شما ثبت شد" : "Request received"}</h2>
            <p className="text-muted-foreground leading-7 mb-6">
              {fa ? "ایده شما برای بررسی و برآورد به تیم ارسال شد؛ از راه ارتباطی واردشده با شما تماس می‌گیریم." : "Your idea is ready for review. We will contact you using the details you provided."}
            </p>
            <Button variant="outline" onClick={() => { setSent(false); setForm(f => ({ ...f, idea: "", budget: "" })); }}>
              {fa ? "درخواست دیگر" : "Another request"}
            </Button>
          </div>
        ) : (
          <form className="border border-border rounded-lg p-6 bg-card grid gap-5" onSubmit={async e => {
            e.preventDefault();
            const result = projectSchema.safeParse(form);
            if (!result.success) {
              toast.error(fa ? "نام، راه ارتباطی و ایده را کامل وارد کنید." : "Please complete your name, contact and idea.");
              return;
            }
            setBusy(true);
            try {
              await submit({ data: result.data });
              const { data: authData } = await supabase.auth.getUser();
              if (authData.user) {
                const { error: orderError } = await supabase.from("orders").insert({
                  user_id: authData.user.id,
                  type: kind === "bot" ? "custom_bot" : "custom_site",
                  status: "pending",
                  details: result.data
                });
                if (orderError) toast.error(fa ? "درخواست ارسال شد، اما ثبت آن در داشبورد انجام نشد." : "Request sent, but it could not be added to your dashboard.");
              }
              setSent(true);
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "خطا در ارسال");
            } finally {
              setBusy(false);
            }
          }}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="project-name">{fa ? "نام" : "Name"}</Label><Input id="project-name" required maxLength={100} value={form.name} onChange={e => update("name", e.target.value)}/></div>
              <div className="space-y-2"><Label htmlFor="project-contact">{fa ? "ایمیل، موبایل یا آیدی تلگرام" : "Email, phone or Telegram ID"}</Label><Input id="project-contact" required maxLength={200} value={form.contact} onChange={e => update("contact", e.target.value)}/></div>
            </div>
            {website ? <div className="grid sm:grid-cols-2 gap-4">{options("model", fa ? "مدل سایت" : "Website model", models)}{options("style", fa ? "سبک طراحی" : "Design style", styles)}</div> : options("platform", fa ? "پلتفرم" : "Platform", platforms)}
            <div className="space-y-2"><Label htmlFor="project-idea">{fa ? "ایده و قابلیت‌های موردنیاز" : "Idea & required features"}</Label><Textarea id="project-idea" required rows={5} maxLength={2000} value={form.idea} onChange={e => update("idea", e.target.value)}/></div>
            <div className="space-y-2"><Label htmlFor="project-budget">{fa ? "بودجه پیشنهادی (اختیاری، تومان)" : "Estimated budget (optional, toman)"}</Label><Input id="project-budget" maxLength={100} value={form.budget} onChange={e => update("budget", e.target.value)}/></div>
            <Button type="submit" disabled={busy}><Send className="w-4 h-4"/>{busy ? (fa ? "در حال ارسال…" : "Sending…") : (fa ? "ارسال ایده و درخواست برآورد" : "Send idea & request estimate")}</Button>
          </form>
        )}
      </div>
    </div>
  );
}
