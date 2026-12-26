import { GoogleGenAI, Type } from "@google/genai";
import type { Lead, WebsitePrototypeData } from "@/db/schema";

const MODEL_FALLBACKS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3-flash-preview",
];

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum diatur di Environment Variables.");
  }
  return new GoogleGenAI({ apiKey });
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.toLowerCase().includes("high demand") ||
    msg.toLowerCase().includes("overloaded")
  );
}

async function generateWithFallback(params: {
  contents: string;
  config: Record<string, unknown>;
}): Promise<string> {
  const ai = getGeminiClient();
  let lastError: unknown = null;

  for (const model of MODEL_FALLBACKS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      if (response.text) {
        return response.text;
      }
    } catch (err) {
      lastError = err;
      console.warn(`[Gemini] Model ${model} gagal, mencoba fallback...`);
      if (!isRetryableError(err)) {
        // tetap coba fallback berikutnya bila bukan error API key invalid
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("API_KEY_INVALID") || msg.includes("401") || msg.includes("403")) {
          throw err;
        }
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Semua model Gemini sedang sibuk. Silakan coba beberapa saat lagi.");
}

export const DEFAULT_TEMPLATES = [
  {
    title: "Penawaran Ramah + Link Prototype Web",
    isDefault: true,
    systemInstruction:
      "Anda adalah konsultan digital ramah dari Rumah Software & Network (RSN). Tulis pesan WhatsApp bahasa Indonesia yang sopan, natural, tidak terasa seperti broadcast spam, maksimal 3-4 paragraf pendek. Awali dengan apresiasi spesifik berdasarkan rating/ulasan Google Maps bisnis mereka. Jika tersedia link prototype website demo, sampaikan bahwa kami sudah membuatkan contoh tampilan website khusus untuk usaha mereka yang bisa dilihat gratis. Akhiri dengan pertanyaan ringan tanpa memaksa.",
  },
  {
    title: "Fokus Bisnis Tanpa Website (Direct Value)",
    isDefault: false,
    systemInstruction:
      "Anda adalah konsultan web profesional dari RSN. Tulis pesan WhatsApp singkat (maksimal 3 paragraf) untuk pemilik bisnis yang sudah memiliki reputasi bagus di Google Maps namun belum mempunyai website resmi. Jelaskan 1 manfaat konkret website sesuai bidang usaha mereka (misal booking online, katalog produk, atau kredibilitas Google). Sisipkan link demo prototype jika tersedia. Akhiri dengan tawaran diskusi santai.",
  },
  {
    title: "Follow-Up Ringan (Hari ke-3)",
    isDefault: false,
    systemInstruction:
      "Tulis pesan follow-up WhatsApp yang sangat singkat (2 paragraf saja), sopan, dan tidak mengganggu. Tanyakan apakah pemilik usaha sudah sempat melihat contoh prototype website yang sebelumnya dikirimkan, dan sampaikan bahwa jika ingin revisi warna atau isi layanan bisa langsung dibalas lewat chat ini.",
  },
];

export async function generateWhatsAppPitch(params: {
  lead: Lead;
  systemInstruction: string;
  demoUrl?: string | null;
  agencyName?: string | null;
  websitePricing?: {
    priceLanding?: number | null;
    priceCompany?: number | null;
    priceCustom?: number | null;
    pricingNote?: string | null;
  } | null;
}): Promise<string> {
  const { lead, systemInstruction, demoUrl, websitePricing } = params;
  const agencyName =
    (params.agencyName && params.agencyName.trim()) ||
    process.env.NEXT_PUBLIC_AGENCY_NAME ||
    "Rumah Software & Network (RSN)";

  const fmtRp = (v?: number | null) =>
    typeof v === "number" && v > 0
      ? `Rp ${v.toLocaleString("id-ID")}`
      : null;

  const pricingLines = [
    fmtRp(websitePricing?.priceLanding)
      ? `  * Landing Page / One-Page: ${fmtRp(websitePricing?.priceLanding)}`
      : null,
    fmtRp(websitePricing?.priceCompany)
      ? `  * Website Bisnis / Company Profile: ${fmtRp(websitePricing?.priceCompany)}`
      : null,
    fmtRp(websitePricing?.priceCustom)
      ? `  * Website Custom / Toko Online: ${fmtRp(websitePricing?.priceCustom)}`
      : null,
    websitePricing?.pricingNote?.trim()
      ? `  * Catatan Promo / DP / Garansi: ${websitePricing.pricingNote.trim()}`
      : null,
  ].filter(Boolean);

  const pricingBlock =
    pricingLines.length > 0
      ? `- Daftar Harga Jual Website Agensi (gunakan secara natural jika relevan, jangan memaksa):\n${pricingLines.join("\n")}`
      : "- Daftar Harga Jual Website: Belum ditentukan (tawarkan konsultasi biaya gratis)";

  const userPrompt = `
Buat pesan penawaran WhatsApp untuk target pemilik bisnis berikut:
- Nama Bisnis: ${lead.businessName}
- Kategori Usaha: ${lead.category || "Usaha Lokal"}
- Alamat: ${lead.address || "-"}
- Rating Google Maps: ${lead.rating ?? "Belum ada"} (${lead.reviewCount} ulasan)
- Status Website Saat Ini: ${lead.websiteUrl ? `Sudah ada (${lead.websiteUrl})` : "Belum memiliki website resmi"}
- Nama Agensi Pengirim: ${agencyName}
${pricingBlock}
${demoUrl ? `- Link Demo Prototype Website Khusus Mereka (WAJIB DISISIPKAN PERSIS): ${demoUrl}` : "- Link Demo Prototype: Belum dibuat"}

Aturan format:
- Langsung tulis isi pesan WhatsApp siap kirim tanpa kata pengantar seperti "Berikut pesan WA:".
- Gunakan spasi antar paragraf agar nyaman dibaca di HP.
- Jangan gunakan placeholder kosong seperti [Nama Anda], gunakan nama agensi "${agencyName}".
`.trim();

  const text = await generateWithFallback({
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.75,
    },
  });

  return text.trim();
}

const LAYOUT_SUGGESTIONS = [
  "modern_split",
  "editorial_luxury",
  "bold_visual",
  "warm_local",
] as const;

const THEME_SUGGESTIONS = [
  "teal",
  "amber",
  "indigo",
  "rose",
  "emerald",
  "orange",
  "blue",
  "slate",
] as const;

export async function generateWebsitePrototypeJson(
  lead: Lead
): Promise<WebsitePrototypeData> {
  const suggestedLayout = LAYOUT_SUGGESTIONS[lead.id % LAYOUT_SUGGESTIONS.length];
  const suggestedTheme = THEME_SUGGESTIONS[lead.id % THEME_SUGGESTIONS.length];

  const prompt = `
Anda adalah copywriter & art director senior di agensi web Indonesia.
Buat konten landing page website profesional yang TERASA ASLI, NATURAL, HANGAT, dan TIDAK MONOTON untuk bisnis lokal berikut:
- Nama Bisnis: ${lead.businessName}
- Kategori: ${lead.category || "UMKM"}
- Alamat: ${lead.address || "Indonesia"}
- Rating Google Maps: ${lead.rating ?? 4.8} dari ${lead.reviewCount || 25} ulasan

Aturan copywriting (WAJIB DIPATUHI):
- HINDARI frasa klise AI seperti: "Solusi Terbaik", "Terpercaya dan Profesional", "Layanan Berkualitas Tinggi", "Pilihan Terbaik untuk Anda", "Komitmen Kami", "Kepuasan Pelanggan Adalah Prioritas".
- Tulis seperti pemilik usaha Indonesia asli yang berbicara ramah dan meyakinkan kepada calon pelanggan di kotanya.
- Gunakan judul layanan yang konkret & spesifik sesuai jenis usaha (contoh: bukan "Paket Standar", tapi "Nasi Kotak Ayam Bakar Madu (Min. 25 Box)" atau "Private TOEFL Intensif 12 Sesi").
- Buat servicesHeading dan ctaHeading yang kreatif dan relevan dengan industri (bukan "Layanan Kami" atau "Hubungi Kami").
- Buat 2-3 FAQ singkat yang benar-benar sering ditanyakan pelanggan usaha tersebut.
- Sertakan perkiraan openingHours yang realistis (contoh: "Senin–Sabtu, 08.00–20.00 WIB").
- Buat 2 testimoni natural dengan nama orang Indonesia biasa & kalimat pendek yang terasa jujur (bukan promosi kaku).

Aturan visual:
1. industryKey: pilih salah satu yang paling cocok: kuliner, kecantikan, kesehatan, edukasi, otomotif, barbershop, properti, jasa_umum.
2. layoutStyle: prioritaskan "${suggestedLayout}" (kecuali sangat tidak cocok dengan industrinya).
   - modern_split: bersih & modern (edukasi, klinik, jasa)
   - editorial_luxury: elegan & tenang dengan tipografi serif (salon, kafe, butik, properti)
   - bold_visual: tegas, kontras tinggi & dinamis (otomotif, bengkel, katering besar)
   - warm_local: hangat, ramah & membumi (kost, barbershop, bakery, usaha rumahan)
3. themeColor: prioritaskan "${suggestedTheme}" agar warna antar prototype bervariasi.

Buat 3 sampai 4 layanan/produk unggulan realistis beserta priceHint dalam format Rupiah singkat (mis. "Mulai Rp 35.000/porsi").
`.trim();

  const text = await generateWithFallback({
    contents: prompt,
    config: {
      temperature: 0.85,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          themeColor: {
            type: Type.STRING,
            enum: [
              "emerald",
              "blue",
              "amber",
              "rose",
              "indigo",
              "slate",
              "teal",
              "orange",
            ],
          },
          industryKey: {
            type: Type.STRING,
            enum: [
              "kuliner",
              "kecantikan",
              "kesehatan",
              "edukasi",
              "otomotif",
              "barbershop",
              "properti",
              "jasa_umum",
            ],
          },
          layoutStyle: {
            type: Type.STRING,
            enum: [
              "modern_split",
              "editorial_luxury",
              "bold_visual",
              "warm_local",
            ],
          },
          tagline: { type: Type.STRING },
          heroTitle: { type: Type.STRING },
          heroSubtitle: { type: Type.STRING },
          aboutTitle: { type: Type.STRING },
          aboutText: { type: Type.STRING },
          servicesHeading: { type: Type.STRING },
          services: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                desc: { type: Type.STRING },
                priceHint: { type: Type.STRING },
              },
              required: ["name", "desc"],
            },
          },
          highlights: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          testimonials: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                author: { type: Type.STRING },
                quote: { type: Type.STRING },
              },
              required: ["author", "quote"],
            },
          },
          faqs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                q: { type: Type.STRING },
                a: { type: Type.STRING },
              },
              required: ["q", "a"],
            },
          },
          openingHours: { type: Type.STRING },
          ctaHeading: { type: Type.STRING },
          ctaText: { type: Type.STRING },
          footerNote: { type: Type.STRING },
        },
        required: [
          "themeColor",
          "industryKey",
          "layoutStyle",
          "tagline",
          "heroTitle",
          "heroSubtitle",
          "aboutTitle",
          "aboutText",
          "servicesHeading",
          "services",
          "highlights",
          "testimonials",
          "faqs",
          "openingHours",
          "ctaHeading",
          "ctaText",
          "footerNote",
        ],
      },
    },
  });

  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned) as WebsitePrototypeData;
  } catch {
    throw new Error(
      "Format JSON website dari Gemini tidak valid. Silakan coba generate ulang."
    );
  }
}