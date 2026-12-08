import os, sys, json, subprocess

print("🚀 شروع اعمال تغییرات یکپارچه SK Team...")

# ۱. مایگریشن 0011
m11_sql = """-- 0011_ai_and_custom_industries.sql
ALTER TABLE public.service_pages DROP CONSTRAINT IF EXISTS service_pages_slug_check;
ALTER TABLE public.service_pages ADD CONSTRAINT service_pages_slug_check CHECK (slug IN ('custom-bot','web-design','saas','ai'));

INSERT INTO public.service_pages (slug, title_fa, title_en, body_fa, body_en, platform_url)
VALUES (
  'ai',
  'پلتفرم هوش مصنوعی SK AI',
  'SK AI Intelligent Workspace',
  'فضای کاری یکپارچه هوش مصنوعی با ابزارهای پیشرفته کدنویسی (Coding Agent)، گفت‌وگو و تولید محتوا، مسیر اعتبار رایگان و اپلیکیشن اختصاصی اندروید.',
  'Unified AI workspace featuring Coding Agent, smart conversations, credit controls, free credit path, and dedicated Android application.',
  'https://ai.skteam.ir'
) ON CONFLICT (slug) DO UPDATE SET
  title_fa = EXCLUDED.title_fa,
  title_en = EXCLUDED.title_en,
  body_fa = EXCLUDED.body_fa,
  body_en = EXCLUDED.body_en,
  platform_url = EXCLUDED.platform_url;

CREATE OR REPLACE FUNCTION public.is_public_site_setting(setting_key text, setting_value jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path TO 'public' AS $$
SELECT COALESCE(
  CASE
    WHEN jsonb_typeof(setting_value) NOT IN ('object', 'array') THEN false
    ELSE
      CASE setting_key
        WHEN 'general' THEN (setting_value - array['hero_title_fa','hero_title_en','hero_desc_fa','hero_desc_en','about_fa','about_en','telegram_support','telegram_channel','email','instagram','website','ai_android_app_url']::text[]) = '{}'::jsonb
        WHEN 'toggles' THEN NOT EXISTS (SELECT 1 FROM jsonb_each(setting_value) e WHERE jsonb_typeof(e.value) <> 'boolean')
        WHEN 'trust_badge' THEN (setting_value - array['href','image_url','alt_fa','alt_en','code']::text[]) = '{}'::jsonb
        WHEN 'home_stats' THEN (setting_value - array['show_bots','show_customers','show_support','customers_count']::text[]) = '{}'::jsonb
        WHEN 'seo' THEN (setting_value - array['site_name_fa','site_name_en','description_fa','description_en','og_image']::text[]) = '{}'::jsonb
        WHEN 'waas_industries' THEN jsonb_typeof(setting_value) = 'array'
        WHEN 'ai_settings' THEN jsonb_typeof(setting_value) = 'object'
        ELSE false
      END
  END,
  false
);
$$;
"""

os.makedirs("drizzle/migrations", exist_ok=True)
with open("drizzle/migrations/0011_ai_and_custom_industries.sql", "w", encoding="utf-8") as f:
    f.write(m11_sql)

# به‌روزرسانی ژورنال مایگریشن
journal_path = "drizzle/migrations/meta/_journal.json"
if os.path.exists(journal_path):
    with open(journal_path, "r", encoding="utf-8") as f:
        j = json.load(f)
    if not any(e.get("tag") == "0011_ai_and_custom_industries" for e in j.get("entries", [])):
        j["entries"].append({
            "idx": len(j["entries"]),
            "version": "7",
            "when": 1796500000000,
            "tag": "0011_ai_and_custom_industries",
            "breakpoints": True
        })
        with open(journal_path, "w", encoding="utf-8") as f:
            json.dump(j, f, indent=2)
print("✅ مایگریشن دیتابیس 0011 ثبت شد.")

# ۲. صفحه جدید /ai
ai_page_code = """import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { 
  Bot, 
  Sparkles, 
  Coins, 
  Download, 
  ExternalLink, 
  CheckCircle2, 
  Smartphone, 
  Code2, 
  Globe2, 
  ShieldCheck 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";
import { settingsQuery } from "@/lib/content";
import { useLang } from "@/lib/lang";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/ai")({
  staticData: { sitemap: true },
  head: () => ({
    meta: pageMeta(
      "هوش مصنوعی SK AI · فضای کاری هوشمند | SK Team",
      "پلتفرم یکپارچه هوش مصنوعی SK AI؛ چت هوشمند، دستیار کدنویسی (Coding Agent)، مدیریت و سهمیه رایگان اعتبار، اپلیکیشن اندروید."
    ),
  }),
  component: AiPage,
});

function AiPage() {
  const { lang } = useLang();
  const fa = lang === "fa";
  const { data: s } = useQuery(settingsQuery);

  const { data: aiPage } = useQuery({
    queryKey: ["service-page", "ai"],
    queryFn: async () => {
      const { data } = await supabase.from("service_pages").select("*").eq("slug", "ai").maybeSingle();
      return data;
    },
    staleTime: 60_000,
  });

  const workspaceUrl = aiPage?.platform_url || "https://ai.skteam.ir";
  const androidAppUrl = (s as any)?.ai_android_app_url || "";

  const desc = (fa ? aiPage?.body_fa : aiPage?.body_en) || (fa 
    ? "پلتفرم جامع هوش مصنوعی با قابلیت‌های چت پیشرفته، دستیار برنامه‌نویسی و کدنویسی خودکار، کنترل شفاف اعتبار، و اپلیکیشن اختصاصی اندروید."
    : "Unified AI workspace featuring Coding Agent, smart conversations, credit controls, free credit path, and dedicated Android application.");

  return (
    <div className="mx-auto max-w-7xl px-4 pt-12">
      <section className="grid-bg rounded-3xl glass p-8 md:p-14 mb-14 relative overflow-hidden">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-semibold mb-4" dir="ltr">
          <Sparkles className="w-3.5 h-3.5" />
          <span>SK AI · Intelligent Workspace</span>
        </div>
        
        <h1 className="text-3xl md:text-5xl font-black leading-[1.3] mb-4">
          <span className="text-gradient">{fa ? "هوش مصنوعی، با کنترل کامل در دستان شما" : "AI, with you in control."}</span>
        </h1>

        <p className="text-muted-foreground text-lg leading-8 max-w-3xl mb-8">
          {desc}
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow gap-2 font-bold px-8">
            <a href={workspaceUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-4 w-4" />
              {fa ? "ورود به فضای کاری (ai.skteam.ir)" : "Open your workspace"}
            </a>
          </Button>

          {androidAppUrl ? (
            <Button asChild size="lg" variant="outline" className="rounded-full gap-2 border-accent/40 text-accent hover:bg-accent/10">
              <a href={androidAppUrl} target="_blank" rel="noreferrer">
                <Smartphone className="h-4 w-4" />
                {fa ? "دانلود اپلیکیشن اندروید" : "Download Android App"}
              </a>
            </Button>
          ) : (
            <Button size="lg" variant="outline" className="rounded-full gap-2 border-border text-muted-foreground cursor-pointer" onClick={() => alert(fa ? "لینک دانلود اپلیکیشن پس از تنظیم در پنل ادمین فعال می‌شود." : "Android app will be available soon.")}>
              <Smartphone className="h-4 w-4" />
              {fa ? "اپلیکیشن اندروید (به‌زودی)" : "Android App (Soon)"}
            </Button>
          )}
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-6 mb-14">
        <div className="glass rounded-3xl p-8 border border-accent/20 hover:border-accent/40 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-primary/20 text-primary">
              <Code2 className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black">{fa ? "دستیار برنامه‌نویسی و کد (Coding Agent)" : "Coding Agent"}</h2>
              <p className="text-xs text-muted-foreground" dir="ltr">Step-by-step code execution & review</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-7 mb-6">
            {fa 
              ? "اجرای پروژه‌ها و بازبینی کد با کنترل مرحله‌به‌مرحله؛ بدون اعمال کورکورانه تغییرات. می‌توانید هر فایل و دستور ترمینال را پیش از اجرا بررسی و تأیید کنید."
              : "Review code step by step before applying changes. Inspect files, terminal commands, and live previews with full transparency."}
          </p>
          <ul className="space-y-2.5 text-sm">
            {[
              fa ? "مشاهده تفاوت خط‌به‌خط کدها (Git Diff) قبل از اعمال" : "Inspect code diffs before approving",
              fa ? "ویرایش و رفع باگ در پروژه‌های فرانت‌اند و بک‌اند" : "Debug and build frontend & backend apps",
              fa ? "پیش‌نمایش زنده در مرورگر حین انجام کار" : "Live interactive browser preview",
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-foreground/90">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="glass rounded-3xl p-8 border border-border hover:border-primary/40 transition-colors">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-accent/20 text-accent">
              <Bot className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-black">{fa ? "گفت‌وگو و محتوا (AI Conversations)" : "AI Conversations"}</h2>
              <p className="text-xs text-muted-foreground" dir="ltr">Fast, contextual chat & generation</p>
            </div>
          </div>
          <p className="text-muted-foreground leading-7 mb-6">
            {fa 
              ? "دسترسی به قدرتمندترین مدل‌های زبانی روز دنیا برای تولید محتوا، ترجمه، تحلیل و پاسخ به سؤالات عمومی و تخصصی در تمام زمینه‌ها."
              : "High-speed contextual conversations, text generation, translation, and analysis powered by modern LLMs."}
          </p>
          <ul className="space-y-2.5 text-sm">
            {[
              fa ? "پشتیبانی عمیق از زبان‌های فارسی، انگلیسی و ترکی" : "Native Persian, English & Turkish support",
              fa ? "تولید مقاله، کپشن، سناریو و تحلیل داده" : "Content, copywriting and data analysis",
              fa ? "تولید تصویر با کیفیت بالا" : "High-fidelity AI image generation",
            ].map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-foreground/90">
                <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="glass rounded-3xl p-8 md:p-10 mb-14 border border-border">
        <div className="grid md:grid-cols-[1fr_1.2fr] gap-8 items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-primary font-bold mb-3">
              <Coins className="w-5 h-5" />
              <span>{fa ? "شفافیت و مدیریت مصرف" : "Credit Controls"}</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-black mb-4">
              {fa ? "مسیر اعتبار و سهمیه رایگان (Free Credit Path)" : "Free Credit Path"}
            </h2>
            <p className="text-muted-foreground leading-8 mb-4">
              {fa 
                ? "در SK AI مصرف توکن‌ها و هزینه‌ها کاملاً شفاف است و کاربران روزانه و هفتگی سهمیه رایگان برای گفت‌وگو و کارهای ضروری دریافت می‌کنند."
                : "No hidden charges. Clear credit consumption per request with generous daily and weekly free quotas."}
            </p>
            <div className="flex items-center gap-3 text-sm text-accent">
              <ShieldCheck className="w-4 h-4" />
              <span>{fa ? "حریم خصوصی کامل: داده‌های شما برای آموزش مدل‌ها استفاده نمی‌شود." : "Data privacy guaranteed."}</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-card border border-border">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" />
                {fa ? "سهمیه رایگان روزانه" : "Daily Quota"}
              </h3>
              <p className="text-xs text-muted-foreground leading-6">
                {fa ? "شارژ خودکار اعتبار در ابتدای هر روز برای چت و سوالات فوری" : "Automatic credit recharge at 00:00 UTC every day."}
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-card border border-border">
              <h3 className="font-bold mb-2 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-accent" />
                {fa ? "چندزبانه و بومی" : "Multilingual"}
              </h3>
              <p className="text-xs text-muted-foreground leading-6">
                {fa ? "رابط کاربری کاملاً راست‌چین و مسلط به زبان‌های مختلف" : "Full RTL and multilingual native support."}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="text-center pb-16">
        <h3 className="text-2xl font-bold mb-3">{fa ? "آماده‌اید تجربه هوش مصنوعی را آغاز کنید؟" : "Ready to get started?"}</h3>
        <p className="text-muted-foreground text-sm mb-6">{fa ? "عضویت در چند ثانیه؛ بدون نیاز به کارت اعتباری خارجی" : "Sign up in seconds, no credit card required."}</p>
        <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow px-10">
          <a href={workspaceUrl} target="_blank" rel="noreferrer">
            {fa ? "ورود به سامانه هوش مصنوعی (ai.skteam.ir)" : "Launch SK AI"}
          </a>
        </Button>
      </div>
    </div>
  );
}
"""

with open("src/routes/ai.tsx", "w", encoding="utf-8") as f:
    f.write(ai_page_code)
print("✅ صفحه اختصاصی هوش مصنوعی (src/routes/ai.tsx) ساخته شد.")

# ۳. اتصال کامل و زنده متون خدمات ProjectService.tsx به دیتابیس ادمین
project_service_code = """import { useState } from "react";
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
"""

with open("src/components/site/ProjectService.tsx", "w", encoding="utf-8") as f:
    f.write(project_service_code)
print("✅ کامپوننت ProjectService به دیتابیس متصل شد.")

# ۴. اضافه شدن /ai به هدر Layout.tsx
layout_file = "src/components/site/Layout.tsx"
if os.path.exists(layout_file):
    with open(layout_file, "r", encoding="utf-8") as f:
        lcontent = f.read()
    
    if '"/ai"' not in lcontent:
        lcontent = lcontent.replace(
            '{ to: "/saas", k: "saas" },',
            '{ to: "/saas", k: "saas" },\n  { to: "/ai", k: "ai" as any },'
        )
        lcontent = lcontent.replace(
            'if (k === "saas") return lang === "fa" ? "اجاره سایت" : "Site rental";',
            'if (k === "saas") return lang === "fa" ? "اجاره سایت" : "Site rental";\n  if ((k as string) === "ai") return lang === "fa" ? "هوش مصنوعی" : "SK AI";'
        )
        with open(layout_file, "w", encoding="utf-8") as f:
            f.write(lcontent)
        print("✅ لینک هوش مصنوعی به هدر سایت اضافه شد.")

# ۵. خواندن پویای اصناف در saas.tsx
saas_file = "src/routes/saas.tsx"
if os.path.exists(saas_file):
    with open(saas_file, "r", encoding="utf-8") as f:
        scontent = f.read()
    
    if 'customIndustries' not in scontent:
        scontent = scontent.replace(
            'const tg = s?.telegram_support || "https://t.me/Siavashska";',
            '''const tg = s?.telegram_support || "https://t.me/Siavashska";
  const { data: customIndustries } = useQuery({
    queryKey: ["waas_industries"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("value").eq("key", "waas_industries").maybeSingle();
      if (data?.value && Array.isArray(data.value) && data.value.length > 0) return data.value as typeof industries;
      return null;
    },
    staleTime: 60_000,
  });
  const displayIndustries = (customIndustries && customIndustries.length > 0) ? customIndustries : industries;'''
        )
        scontent = scontent.replace(
            '{industries.map(i =>',
            '{displayIndustries.map(i =>'
        )
        scontent = scontent.replace(
            'import { useLang } from "@/lib/lang";',
            'import { useLang } from "@/lib/lang";\nimport { supabase } from "@/integrations/supabase/client";'
        )
        with open(saas_file, "w", encoding="utf-8") as f:
            f.write(scontent)
        print("✅ صفحه اجاره سایت برای اصناف داینامیک شد.")

# ۶. افزودن مدیریت اصناف و فیلد اپلیکیشن در پنل ادمین (ContentTabs.tsx)
ctabs_file = "src/components/admin/ContentTabs.tsx"
if os.path.exists(ctabs_file):
    with open(ctabs_file, "r", encoding="utf-8") as f:
        ccontent = f.read()
    
    # افزودن ai به pageNames
    if '"ai":' not in ccontent:
        ccontent = ccontent.replace(
            'const pageNames: Record<string, string> = { "custom-bot": "ربات سفارشی", "web-design": "طراحی سایت", saas: "اجاره سایت" };',
            'const pageNames: Record<string, string> = { "custom-bot": "ربات سفارشی", "web-design": "طراحی سایت", saas: "اجاره سایت", ai: "هوش مصنوعی (SK AI)" };'
        )
    
    # افزودن WaasIndustriesManager به انتهای ServicePagesTab
    manager_code = """
export function WaasIndustriesManager() {
  const qc = useQueryClient();
  const { data: saved = [] } = useQuery({
    queryKey: ["admin_waas_industries"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("value").eq("key", "waas_industries").maybeSingle();
      return (data?.value as any[]) ?? [];
    },
  });
  const [list, setList] = useState<any[]>([]);
  useEffect(() => {
    if (saved.length) setList(saved);
  }, [saved]);

  const [newItem, setNewItem] = useState({ fa: "", en: "", features: "" });

  const add = () => {
    if (!newItem.fa.trim()) { toast.error("نام صنف الزامی است"); return; }
    const id = "ind_" + Date.now();
    const fFa = newItem.features.split(/[،,\\n]/).map(s => s.trim()).filter(Boolean);
    const fEn = fFa.map(s => s);
    setList([...list, { id, fa: newItem.fa, en: newItem.en || newItem.fa, fFa: fFa.length ? fFa : ["سایت اختصاصی", "پشتیبانی کامل"], fEn }]);
    setNewItem({ fa: "", en: "", features: "" });
  };

  const remove = (id: string) => {
    setList(list.filter(x => x.id !== id));
  };

  const save = async () => {
    const { error } = await supabase.from("site_settings").upsert({
      key: "waas_industries",
      value: list,
      updated_at: new Date().toISOString(),
    });
    if (error) { toast.error(error.message); return; }
    toast.success("اصناف با موفقیت ذخیره شدند");
    void qc.invalidateQueries({ queryKey: ["waas_industries"] });
    void qc.invalidateQueries({ queryKey: ["admin_waas_industries"] });
  };

  return (
    <div className="glass rounded-2xl p-6 mt-8 border border-border">
      <h2 className="text-xl font-bold mb-4">مدیریت اصناف سایت‌های اجاره‌ای (WaaS)</h2>
      <div className="grid gap-3 mb-4">
        {list.map(i => (
          <div key={i.id} className="flex items-center justify-between p-3 rounded-xl bg-card border border-border">
            <div>
              <span className="font-bold">{i.fa}</span>
              <span className="text-xs text-muted-foreground ms-2">({i.en})</span>
              <p className="text-xs text-muted-foreground mt-1">{(i.fFa || []).join(" · ")}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(i.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-2 mb-3">
        <Input placeholder="نام فارسی صنف (مثال: طلا و جواهر)" value={newItem.fa} onChange={e => setNewItem({ ...newItem, fa: e.target.value })} />
        <Input dir="ltr" placeholder="English name" value={newItem.en} onChange={e => setNewItem({ ...newItem, en: e.target.value })} />
        <Input placeholder="ویژگی‌ها (با کاما جدا کنید)" value={newItem.features} onChange={e => setNewItem({ ...newItem, features: e.target.value })} />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={add}><Plus className="h-4 w-4" />افزودن صنف</Button>
        <Button onClick={save}>ذخیره اصناف در سایت</Button>
      </div>
    </div>
  );
}
"""
    if 'WaasIndustriesManager' not in ccontent:
        ccontent = ccontent + manager_code
        # قراردادن WaasIndustriesManager در انتهای ServicePagesTab
        ccontent = ccontent.replace(
            '</div></>;\n}',
            '</div><WaasIndustriesManager /></>;\n}',
            1
        )
        with open(ctabs_file, "w", encoding="utf-8") as f:
            f.write(ccontent)
        print("✅ پنل مدیریت اصناف دستی به تنظیمات ادمین متصل شد.")

# ۷. فیلد لینک دانلود اندروید در admin.tsx
admin_file = "src/routes/admin.tsx"
if os.path.exists(admin_file):
    with open(admin_file, "r", encoding="utf-8") as f:
        acontent = f.read()
    if 'ai_android_app_url' not in acontent:
        acontent = acontent.replace(
            '["website", "آدرس سایت (برای QR)"],',
            '["website", "آدرس سایت (برای QR)"],\n  ["ai_android_app_url" as any, "لینک دانلود مستقیم اپلیکیشن اندروید SK AI"],'
        )
        with open(admin_file, "w", encoding="utf-8") as f:
            f.write(acontent)
        print("✅ فیلد تنظیم لینک اپلیکیشن اندروید به پنل تنظیمات افزوده شد.")

print("🏁 همه فایل‌ها با موفقیت ساخته و به‌روزرسانی شدند!")

# ۸. اجرای Git Commit و Git Push به گیت‌هاب
print("📦 در حال ثبت کامیت و ارسال به مخزن گیت‌هاب...")
subprocess.run(["git", "add", "."], check=True)
commit_msg = "feat: live dynamic service pages, custom waas industries, and SK AI platform landing"
subprocess.run(["git", "commit", "-m", commit_msg], check=False)
push_res = subprocess.run(["git", "push", "origin", "main"], capture_output=True, text=True)

print(push_res.stdout)
if push_res.stderr:
    print(push_res.stderr)

if push_res.returncode == 0:
    print("🎉 تبریک! تمام تغییرات با موفقیت کامیت و روی گیت‌هاب پوش شدند.")
else:
    print("⚠️ کامیت ذخیره شد اما پوش با پیام بالا روبرو شد.")
