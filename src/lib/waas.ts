// Browser-safe catalogue for the site-rental (WaaS) platform and the store's top-level sections.
export const productSections = [
  { id: "saas", to: "/saas", fa: "پلتفرم اجاره سایت (SaaS)", en: "Website rental (SaaS)", descFa: "سایت آماده و اختصاصی هر صنف، اجاره‌ای", descEn: "Ready-made sites per industry, on rent" },
  { id: "bots", to: "/shop", fa: "ربات‌ها و اتوماسیون", en: "Bots & automation", descFa: "تلگرام، اینستاگرام، بله، ایتا، روبیکا", descEn: "Telegram, Instagram, Bale, Eitaa, Rubika" },
  { id: "ai", to: "/shop", fa: "راهکارهای هوش مصنوعی", en: "AI solutions", descFa: "ادمین هوشمند، چت‌بات و دستیار AI", descEn: "AI admin, chatbots and assistants" },
  { id: "web", to: "/services/web-design", fa: "طراحی سایت اختصاصی", en: "Custom web design", descFa: "۶ سبک، مالکیت کامل کد", descEn: "6 styles, full code ownership" },
  { id: "custom", to: "/services/custom-bot", fa: "توسعه سفارشی", en: "Custom development", descFa: "ربات، API و سامانه اختصاصی", descEn: "Bots, APIs and bespoke systems" },
] as const;

export const industries = [
  { id: "realestate", fa: "املاک و مستغلات", en: "Real estate", fFa: ["ثبت و جستجوی فایل ملک", "گالری و نقشه", "فرم درخواست بازدید"], fEn: ["Listings & search", "Gallery & map", "Viewing requests"] },
  { id: "clinic", fa: "پزشکان و کلینیک‌ها", en: "Doctors & clinics", fFa: ["نوبت‌دهی آنلاین", "معرفی پزشکان و خدمات", "یادآور نوبت"], fEn: ["Online booking", "Doctors & services", "Reminders"] },
  { id: "restaurant", fa: "رستوران و کافه", en: "Restaurants & cafés", fFa: ["منوی دیجیتال QR", "سفارش آنلاین", "رزرو میز"], fEn: ["QR digital menu", "Online orders", "Table booking"] },
  { id: "shop", fa: "فروشگاه و پوشاک", en: "Retail & fashion", fFa: ["سبد خرید و درگاه", "مدیریت موجودی", "کد تخفیف"], fEn: ["Cart & payments", "Inventory", "Coupons"] },
  { id: "law", fa: "وکلا و مشاوران", en: "Lawyers & consultants", fFa: ["رزرو مشاوره", "معرفی سوابق", "فرم پرونده"], fEn: ["Consult booking", "Track record", "Case intake"] },
  { id: "beauty", fa: "آرایشگاه و زیبایی", en: "Beauty salons", fFa: ["نوبت‌دهی خدمات", "نمونه‌کار", "باشگاه مشتریان"], fEn: ["Service booking", "Portfolio", "Loyalty club"] },
  { id: "edu", fa: "آموزشگاه و مدرسین", en: "Schools & tutors", fFa: ["ثبت‌نام دوره", "فروش دوره ویدئویی", "پنل دانشجو"], fEn: ["Course sign-up", "Video courses", "Student panel"] },
  { id: "company", fa: "شرکت‌های خدماتی و صنعتی", en: "Service & industrial firms", fFa: ["معرفی خدمات و محصولات", "کاتالوگ", "فرم استعلام قیمت"], fEn: ["Services & products", "Catalogue", "Quote requests"] },
] as const;

export const waasBenefits = [
  { fa: "تحویل سریع", en: "Fast launch", dFa: "سایت آماده صنف شما بدون انتظار طولانی راه‌اندازی می‌شود.", dEn: "Your industry site goes live without long waits." },
  { fa: "بدون هزینه سنگین اولیه", en: "No big upfront cost", dFa: "به‌جای خرید یکجا، اجاره ماهانه یا سالانه می‌پردازید.", dEn: "Pay monthly or yearly instead of a lump sum." },
  { fa: "هاست، SSL و امنیت", en: "Hosting, SSL & security", dFa: "میزبانی، گواهی امنیتی و به‌روزرسانی با ماست.", dEn: "Hosting, certificates and updates are on us." },
  { fa: "پنل مدیریت فارسی", en: "Persian admin panel", dFa: "متن، عکس، محصول و نوبت‌ها را خودتان ویرایش می‌کنید.", dEn: "Edit text, photos, products and bookings yourself." },
  { fa: "هوش مصنوعی داخلی", en: "Built-in AI", dFa: "چت‌بات پاسخگوی ۲۴ ساعته و دستیار تولید محتوا.", dEn: "24/7 answering chatbot and content assistant." },
  { fa: "سئو و دیده‌شدن در گوگل", en: "SEO & Google visibility", dFa: "ساختار استاندارد برای رتبه گرفتن در جستجو.", dEn: "Standard structure for ranking in search." },
] as const;

export const waasSteps = [
  { fa: "انتخاب صنف و پلن", en: "Pick industry & plan" },
  { fa: "ارسال اطلاعات و لوگو", en: "Send details & logo" },
  { fa: "شخصی‌سازی و تحویل", en: "Customise & launch" },
  { fa: "پشتیبانی و تمدید", en: "Support & renewal" },
] as const;

export const rentalPlans = [1, 3, 6, 12] as const;

export type SearchItem = { title: string; hint: string; to: string; params?: { id: string } };
export function staticSearchItems(fa: boolean): SearchItem[] {
  return [
    ...productSections.map(s => ({ title: fa ? s.fa : s.en, hint: fa ? s.descFa : s.descEn, to: s.to })),
    ...industries.map(i => ({ title: fa ? `اجاره سایت ${i.fa}` : `${i.en} website rental`, hint: (fa ? i.fFa : i.fEn).join(" · "), to: "/saas" })),
    { title: fa ? "درباره ما" : "About", hint: "SK Team", to: "/about" },
    { title: fa ? "تماس" : "Contact", hint: fa ? "پشتیبانی و سفارش" : "Support & orders", to: "/contact" },
    { title: fa ? "سبد خرید" : "Cart", hint: "", to: "/cart" },
  ];
}
// Normalises Arabic/Persian letter variants and digits so search tolerates keyboard differences.
export function normalizeSearch(s: string) {
  return s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\s]+/g, " ").replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).trim();
}
export function matchSearch(items: SearchItem[], q: string) {
  const terms = normalizeSearch(q).split(" ").filter(Boolean);
  if (!terms.length) return items;
  return items.filter(i => { const hay = normalizeSearch(`${i.title} ${i.hint}`); return terms.every(t => hay.includes(t)); });
}
