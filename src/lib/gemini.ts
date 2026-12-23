import { GoogleGenAI, Type } from "@google/genai";
import type { Lead, WebsitePrototypeData } from "@/db/schema";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY belum diatur di Environment Variables.");
  }
  return new GoogleGenAI({ apiKey });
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
}): Promise<string> {
  const ai = getGeminiClient();
  const { lead, systemInstruction, demoUrl } = params;
  const agencyName =
    process.env.NEXT_PUBLIC_AGENCY_NAME || "Rumah Software & Network (RSN)";

  const userPrompt = `
Buat pesan penawaran WhatsApp untuk target pemilik bisnis berikut:
- Nama Bisnis: ${lead.businessName}
- Kategori Usaha: ${lead.category || "Usaha Lokal"}
- Alamat: ${lead.address || "-"}
- Rating Google Maps: ${lead.rating ?? "Belum ada"} (${lead.reviewCount} ulasan)
- Status Website Saat Ini: ${lead.websiteUrl ? `Sudah ada (${lead.websiteUrl})` : "Belum memiliki website resmi"}
- Nama Agensi Pengirim: ${agencyName}
${demoUrl ? `- Link Demo Prototype Website Khusus Mereka (WAJIB DISISIPKAN PERSIS): ${demoUrl}` : "- Link Demo Prototype: Belum dibuat"}

Aturan format:
- Langsung tulis isi pesan WhatsApp siap kirim tanpa kata pengantar seperti "Berikut pesan WA:".
- Gunakan spasi antar paragraf agar nyaman dibaca di HP.
- Jangan gunakan placeholder kosong seperti [Nama Anda], gunakan nama agensi "${agencyName}".
`.trim();

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: userPrompt,
    config: {
      systemInstruction,
      temperature: 0.7,
    },
  });

  return (response.text || "").trim();
}

export async function generateWebsitePrototypeJson(
  lead: Lead
): Promise<WebsitePrototypeData> {
  const ai = getGeminiClient();

  const prompt = `
Buat konten landing page website profesional berbahasa Indonesia untuk bisnis berikut:
- Nama Bisnis: ${lead.businessName}
- Kategori: ${lead.category || "UMKM"}
- Alamat: ${lead.address || "Indonesia"}
- Rating Google Maps: ${lead.rating ?? 4.8} dari ${lead.reviewCount || 25} ulasan

Aturan pemilihan enum:
1. industryKey (WAJIB sesuai jenis usaha agar foto dummy akurat):
   - kuliner (resto, kafe, katering, bakery, warung, minuman)
   - kecantikan (salon, klinik kecantikan, spa, skincare, florist, wedding)
   - kesehatan (klinik umum/gigi, apotek, dokter, fisioterapi, herbal)
   - edukasi (kursus bahasa, bimbel, les privat, sekolah, pelatihan)
   - otomotif (bengkel, cuci mobil, variasi, kursus stir mobil)
   - barbershop (barbershop, pangkas rambut pria)
   - properti (kost, hotel, homestay, interior, kontraktor)
   - jasa_umum (bisnis/UMKM lainnya)
2. layoutStyle (pilih variasi agar desain tidak monoton):
   - modern_split (bersih & modern: edukasi, kesehatan, jasa)
   - editorial_luxury (elegan & atmosferik: kecantikan, kuliner/kafe, barbershop, properti)
   - bold_visual (tegas & dinamis: otomotif, bengkel, katering, UMKM)
3. themeColor: emerald, blue, amber, rose, indigo, atau slate.

Buat 3 sampai 4 layanan/produk unggulan realistis beserta estimasi harga (priceHint) dalam Rupiah, serta 2 testimoni pelanggan yang natural (nama orang Indonesia wajar).
`.trim();

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
    config: {
      temperature: 0.75,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          themeColor: {
            type: Type.STRING,
            enum: ["emerald", "blue", "amber", "rose", "indigo", "slate"],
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
            enum: ["modern_split", "editorial_luxury", "bold_visual"],
          },
          tagline: { type: Type.STRING },
          heroTitle: { type: Type.STRING },
          heroSubtitle: { type: Type.STRING },
          aboutTitle: { type: Type.STRING },
          aboutText: { type: Type.STRING },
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
          "services",
          "highlights",
          "testimonials",
          "ctaText",
          "footerNote",
        ],
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Gemini tidak mengembalikan data JSON website.");
  }

  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned) as WebsitePrototypeData;
  } catch {
    throw new Error("Format JSON website dari Gemini tidak valid. Silakan coba generate ulang.");
  }
}