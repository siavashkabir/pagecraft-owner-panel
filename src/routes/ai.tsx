import { createFileRoute } from "@tanstack/react-router";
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
