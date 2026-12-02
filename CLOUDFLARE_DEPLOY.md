# راهنمای Deploy روی Cloudflare

پروژه شما آماده برای deployment روی Cloudflare است. برای نهایی کردن:

## مراحل Deploy:

### 1️⃣ Login به Cloudflare
```bash
wrangler login
```
این دستور مرورگر شما را باز می‌کند تا با حساب Cloudflare وارد شوید.

### 2️⃣ تنظیم wrangler.toml
فایل `wrangler.toml` در ریشه پروژه ایجاد شده است. نیاز دارید:

- **account_id**: از Cloudflare Dashboard بگیرید
  - به https://dash.cloudflare.com/ بروید
  - Account ID را از sidebar کپی کنید

- **zone_id** (اختیاری): اگر دامنه قبلاً روی Cloudflare است

### 3️⃣ Deploy پروژه
```bash
wrangler deploy
```

### 4️⃣ اضافه کردن دامنه سفارشی
بعد از Deploy موفق:
1. به https://dash.cloudflare.com/ بروید
2. دامنه خود را اضافه کنید
3. DNS recordهای Cloudflare را تنظیم کنید
4. دامنه را به Worker متصل کنید

---

## نکات مهم:

✅ **Build Output**: `.output/` توسط Nitro تولید شده است
✅ **Server Entry**: `src/server.ts` استفاده می‌شود
✅ **Environment Variables**: `.env` برای متغیرهای محیط استفاده کنید

---

## مشکلات؟

اگر مشکلی داشتید، دستور زیر را اجرا کنید:
```bash
wrangler tail
```
این لاگهای realtime Cloudflare را نشان می‌دهد.
