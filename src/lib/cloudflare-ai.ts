import type { IndustryKey } from "@/db/schema";

const INDUSTRY_PROMPT_HINTS: Record<IndustryKey, string> = {
  kuliner:
    "appetizing artisan food catering buffet spread, warm natural restaurant lighting, editorial food photography, clean modern table setting",
  kecantikan:
    "luxury minimalist beauty salon and skincare spa interior, soft warm daylight, serene aesthetic, marble and botanical accents, editorial interior photography",
  kesehatan:
    "bright clean modern medical clinic reception and consultation room, calming natural light, trustworthy minimalist healthcare architecture",
  edukasi:
    "modern bright classroom and learning center, engaged students collaborating with laptops and notebooks, inspiring natural daylight",
  otomotif:
    "clean modern professional car workshop and auto detailing studio, dramatic sleek studio lighting, polished vehicles, organized bay",
  barbershop:
    "stylish modern vintage barbershop interior, warm tungsten lighting, leather barber chairs, clean mirrors, editorial lifestyle photography",
  properti:
    "modern minimalist Indonesian house and cozy contemporary living room interior, warm natural sunlight, clean architectural photography",
  jasa_umum:
    "clean modern bright creative business office and welcoming client lounge, natural daylight, minimalist corporate photography",
};

/**
 * Menghasilkan gambar hero unik menggunakan Cloudflare Workers AI (FLUX.1 [schnell]).
 * Free tier: 10.000 Neurons/hari (~170-230 gambar/hari).
 * Jika kredensial belum diatur atau kuota habis, mengembalikan null agar otomatis fallback ke stock photo.
 */
export async function generateHeroImageWithCloudflare(params: {
  businessName: string;
  category?: string | null;
  industryKey?: IndustryKey;
}): Promise<string | null> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();

  if (!accountId || !apiToken) {
    return null;
  }

  const industryHint =
    INDUSTRY_PROMPT_HINTS[params.industryKey || "jasa_umum"] ||
    INDUSTRY_PROMPT_HINTS.jasa_umum;

  const categoryHint = params.category ? `(${params.category})` : "";
  const prompt = [
    `Professional editorial hero banner photograph for a local Indonesian business ${categoryHint}.`,
    industryHint,
    "High resolution, realistic DSLR photography, shallow depth of field, inviting atmosphere.",
    "No text, no words, no letters, no logos, no watermarks.",
  ].join(" ");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          steps: 4,
        }),
        signal: controller.signal,
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn(
        `[Cloudflare AI] Gagal generate gambar (${res.status}): ${errText.slice(0, 200)}`
      );
      return null;
    }

    const data = (await res.json()) as {
      result?: { image?: string };
      success?: boolean;
    };

    const base64 = data?.result?.image;
    if (!base64 || typeof base64 !== "string") {
      return null;
    }

    return `data:image/jpeg;base64,${base64}`;
  } catch (err) {
    console.warn("[Cloudflare AI] Error saat memanggil Workers AI:", err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
