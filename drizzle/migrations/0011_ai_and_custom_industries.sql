-- 0011_ai_and_custom_industries.sql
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
