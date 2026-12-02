# راهنمای Deploy روی Cloudflare

پروژه برای deployment روی Cloudflare Workers و دامنه‌های `skteam.ir` و
`www.skteam.ir` آماده است.

## مراحل Deploy:

### 1️⃣ Login به Cloudflare
```bash
npx wrangler login
```
این دستور مرورگر شما را باز می‌کند تا با حساب Cloudflare وارد شوید.

### 2️⃣ Deploy پروژه
```bash
npm run deploy
```

دامنه `skteam.ir` باید پیش از deploy در همان حساب Cloudflare ثبت و فعال باشد.
Wrangler هر دو نام `skteam.ir` و `www.skteam.ir` را به‌صورت Custom Domain به
Worker متصل می‌کند.

---

## نکات مهم:

- **Build Output**: `.output/` توسط Nitro تولید می‌شود
- **Server Entry**: `.output/server/index.mjs`
- **Static Assets**: `.output/public`
- **Environment Variables**: متغیرهای عمومی در فایل محیط پروژه قرار دارند؛
  مقدارهای محرمانه باید با `npx wrangler secret put SECRET_NAME` تعریف شوند.

---

## مشکلات؟

اگر مشکلی داشتید، دستور زیر را اجرا کنید:
```bash
npx wrangler tail
```
این لاگهای realtime Cloudflare را نشان می‌دهد.
