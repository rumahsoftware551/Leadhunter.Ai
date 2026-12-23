import type { IndustryKey, LayoutStyle } from "@/db/schema";

export const ALL_LAYOUTS: LayoutStyle[] = [
  "modern_split",
  "editorial_luxury",
  "bold_visual",
  "warm_local",
  "bento_grid",
  "swiss_minimal",
  "dark_prestige",
  "magazine_story",
];

/**
 * Pemetaan kategori industri ke desain yang paling cocok secara visual.
 * Setiap industri punya beberapa kandidat agar hasil generate tetap variatif.
 */
export const INDUSTRY_LAYOUT_POOL: Partial<Record<IndustryKey, LayoutStyle[]>> = {
  kuliner: ["warm_local", "magazine_story", "editorial_luxury", "bento_grid"],
  kecantikan: ["editorial_luxury", "magazine_story", "warm_local", "bento_grid"],
  kesehatan: ["modern_split", "bento_grid", "magazine_story", "warm_local"],
  edukasi: ["modern_split", "bento_grid", "warm_local", "bold_visual"],
  otomotif: ["dark_prestige", "bold_visual", "swiss_minimal", "bento_grid"],
  barbershop: ["dark_prestige", "editorial_luxury", "swiss_minimal", "bold_visual"],
  properti: ["editorial_luxury", "modern_split", "bento_grid", "magazine_story"],
  jasa_umum: ALL_LAYOUTS,
};

/**
 * Memilih desain secara otomatis.
 * - Jika `seed` diisi (mis. lead.id), hasilnya deterministik/stabil.
 * - Jika `seed` kosong, hasilnya acak berdasarkan industri & menghindari `avoidLayout`.
 */
export function pickAutoLayout(options?: {
  industryKey?: IndustryKey;
  seed?: number;
  avoidLayout?: LayoutStyle;
}): LayoutStyle {
  const pool =
    (options?.industryKey && INDUSTRY_LAYOUT_POOL[options.industryKey]) ||
    ALL_LAYOUTS;

  const filtered =
    options?.avoidLayout && pool.length > 1
      ? pool.filter((l) => l !== options.avoidLayout)
      : pool;

  if (typeof options?.seed === "number" && Number.isFinite(options.seed)) {
    return filtered[Math.abs(Math.floor(options.seed)) % filtered.length];
  }

  return filtered[Math.floor(Math.random() * filtered.length)];
}

/**
 * Deteksi crawler / link preview bot (WhatsApp, Googlebot, Telegram, dll.)
 * agar tidak menggelembungkan angka `demo_views` atau mengirim notifikasi palsu.
 */
const BOT_UA_PATTERN =
  /(bot|crawler|spider|preview|whatsapp|facebookexternalhit|facebot|telegrambot|twitterbot|linkedinbot|slackbot|discordbot|googlebot|bingbot|yandex|duckduckbot|headlesschrome|lighthouse|curl|wget|python-requests)/i;

export function isLikelyBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_PATTERN.test(userAgent);
}
