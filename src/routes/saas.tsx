import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Building2, Check, Sparkles, Send, Bot, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageMeta } from "@/lib/seo";
import { settingsQuery } from "@/lib/content";
import { useLang } from "@/lib/lang";
import { industries, waasBenefits, waasSteps, rentalPlans } from "@/lib/waas";

export const Route = createFileRoute("/saas")({ staticData: { sitemap: true },
  head: () => ({ meta: pageMeta("اجاره سایت اصناف | پلتفرم SaaS اس‌کی تیم", "اجاره سایت آماده و اختصاصی برای املاک، پزشکان، رستوران، فروشگاه و هر صنف؛ با هاست، SSL، پنل فارسی، چت‌بات هوش مصنوعی و سئو.") }),
  component: SaasPage,
});

function SaasPage() {
  const { lang } = useLang(); const fa = lang === "fa";
  const { data: s } = useQuery(settingsQuery);
  const tg = s?.telegram_support || "https://t.me/Siavashska";
  return <div className="mx-auto max-w-7xl px-4 pt-12">
    <section className="grid-bg rounded-3xl glass p-8 md:p-14 mb-14">
      <p className="text-accent text-sm mb-3" dir="ltr">SK.TEAM / SAAS · WEBSITE RENTAL</p>
      <h1 className="text-3xl md:text-5xl font-black leading-[1.4] mb-5"><span className="text-gradient">{fa ? "سایت تخصصی صنف خود را اجاره کنید" : "Rent a website built for your industry"}</span></h1>
      <p className="text-muted-foreground text-lg leading-8 max-w-3xl mb-8">{fa ? "پلتفرم مادر SK Team برای هر صنف و شغل یک وب‌سایت آماده و حرفه‌ای می‌سازد و به‌صورت اجاره‌ای در اختیار شما قرار می‌دهد. به‌جای پرداخت هزینه سنگین طراحی، هاست و نگهداری، با یک اشتراک ماهانه یا سالانه سایت کامل، امن و مجهز به هوش مصنوعی دارید و پشتیبانی فنی کاملاً با ماست." : "SK Team's mother platform builds a ready, professional website for every industry and rents it to you. Instead of paying heavily for design, hosting and upkeep, a monthly or yearly subscription gets you a complete, secure, AI-equipped site with full technical support."}</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild size="lg" className="rounded-full bg-gradient-primary text-primary-foreground shadow-glow"><a href={tg} target="_blank" rel="noreferrer"><Send className="h-4 w-4" />{fa ? "درخواست سایت اجاره‌ای" : "Request a rental site"}</a></Button>
        <Button asChild size="lg" variant="outline" className="rounded-full"><Link to="/services/web-design">{fa ? "ترجیح می‌دهم سایت اختصاصی بخرم" : "I'd rather own a custom site"}</Link></Button>
      </div>
    </section>

    <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-2"><Building2 className="text-accent" />{fa ? "صنف‌های تحت پوشش" : "Industries we cover"}</h2>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">{industries.map(i => <div key={i.id} className="glass rounded-2xl p-5 hover:border-primary transition-colors"><h3 className="font-bold mb-3">{fa ? i.fa : i.en}</h3><ul className="space-y-2 text-sm text-muted-foreground">{(fa ? i.fFa : i.fEn).map(f => <li key={f} className="flex gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{f}</li>)}</ul></div>)}</div>
    <p className="text-sm text-muted-foreground -mt-10 mb-14">{fa ? "صنف شما در فهرست نیست؟ پلتفرم برای هر شغلی قابل تنظیم است؛ کافی است پیام بدهید." : "Not listed? The platform adapts to any business — just message us."}</p>

    <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-2"><Sparkles className="text-accent" />{fa ? "چرا اجاره به‌جای خرید؟" : "Why rent instead of buy?"}</h2>
    <div className="grid md:grid-cols-3 gap-4 mb-14">{waasBenefits.map(b => <div key={b.fa} className="glass rounded-2xl p-6"><h3 className="font-bold mb-2 text-primary">{fa ? b.fa : b.en}</h3><p className="text-sm text-muted-foreground leading-7">{fa ? b.dFa : b.dEn}</p></div>)}</div>

    <section className="glass rounded-3xl p-8 mb-14 grid md:grid-cols-[auto_1fr] gap-6 items-center">
      <Bot className="h-14 w-14 text-accent" />
      <div><h2 className="text-xl md:text-2xl font-black mb-3">{fa ? "هوش مصنوعی در هر سایت اجاره‌ای" : "AI inside every rental site"}</h2>
      <p className="text-muted-foreground leading-8">{fa ? "هر سایت می‌تواند یک منشی هوشمند داشته باشد که شبانه‌روز به سؤال مشتریان درباره خدمات، قیمت و ساعت کاری پاسخ می‌دهد و درخواست‌ها را ثبت می‌کند؛ و یک دستیار محتوا که توضیح خدمات و مطالب سایت را برای صاحب کسب‌وکار در چند ثانیه می‌نویسد." : "Each site can include a smart receptionist answering customers 24/7 about services, prices and hours, and a content assistant that writes service descriptions and posts in seconds."}</p></div>
    </section>

    <h2 className="text-2xl md:text-3xl font-black mb-6 flex items-center gap-2"><Rocket className="text-accent" />{fa ? "مراحل راه‌اندازی" : "How it works"}</h2>
    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">{waasSteps.map((st, i) => <li key={st.fa} className="glass rounded-2xl p-5"><span className="text-3xl font-black text-gradient" dir="ltr">0{i + 1}</span><p className="font-bold mt-2">{fa ? st.fa : st.en}</p></li>)}</ol>

    <h2 className="text-2xl md:text-3xl font-black mb-3">{fa ? "پلن‌های اجاره" : "Rental plans"}</h2>
    <p className="text-muted-foreground mb-6">{fa ? "قیمت هر پلن بسته به صنف و امکانات اعلام می‌شود؛ پلن طولانی‌تر به‌صرفه‌تر است." : "Prices depend on industry and features; longer plans cost less per month."}</p>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{rentalPlans.map(m => <div key={m} className={`glass rounded-2xl p-6 text-center ${m === 12 ? "border-primary shadow-glow" : ""}`}><div className="text-4xl font-black text-gradient mb-1">{m.toLocaleString(lang)}</div><div className="text-muted-foreground mb-5">{fa ? "ماهه" : m === 1 ? "month" : "months"}</div><Button asChild className="w-full rounded-full" variant={m === 12 ? "default" : "outline"}><a href={tg} target="_blank" rel="noreferrer">{fa ? "استعلام قیمت" : "Get a quote"}</a></Button></div>)}</div>
  </div>;
}
