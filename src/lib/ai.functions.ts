import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const input = z.object({ title: z.string().trim().min(2).max(120), platform: z.string().trim().max(40), notes: z.string().trim().max(500).default("") });
export type ProductCopy = { short_fa: string; short_en: string; features_fa: string[]; features_en: string[] };

export const generateProductCopy = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => input.parse(d))
  .handler(async ({ data, context }): Promise<ProductCopy> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("فقط مدیر سایت به دستیار هوش مصنوعی دسترسی دارد.");
    const { streamResponse } = await import("@lovable.dev/ai-gateway");
    let text = "";
    try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: "You write honest, persuasive product copy for SK Team, an Iranian software studio selling bots, SaaS and website rental. Never promise illegal, spammy or aggressive features. Persian must be fluent and natural.",
      input: `Product: ${data.title}\nPlatform/category: ${data.platform}\nOwner notes: ${data.notes || "none"}\nWrite a 1-2 sentence short description and 6 concrete features, in Persian and English.`,
      text: { format: { type: "json_schema", name: "product_copy", strict: true, schema: { type: "object", additionalProperties: false, required: ["short_fa", "short_en", "features_fa", "features_en"], properties: { short_fa: { type: "string" }, short_en: { type: "string" }, features_fa: { type: "array", items: { type: "string" } }, features_en: { type: "array", items: { type: "string" } } } } } },
    });
      for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
    } catch (err) {
      console.error("AI copy failed", err);
      throw new Error("دستیار هوش مصنوعی پاسخ نداد؛ کمی بعد دوباره امتحان کنید.");
    }
    let value: unknown;
    try { value = JSON.parse(text || "{}"); } catch { throw new Error("پاسخ هوش مصنوعی کامل نبود؛ دوباره امتحان کنید."); }
    const parsed = z.object({ short_fa: z.string(), short_en: z.string(), features_fa: z.array(z.string()), features_en: z.array(z.string()) }).safeParse(value);
    if (!parsed.success) throw new Error("پاسخ هوش مصنوعی کامل نبود؛ دوباره امتحان کنید.");
    return parsed.data;
  });
