export interface NormalizedPhone {
  phoneWa: string | null;
  isMobile: boolean;
}

/**
 * Membersihkan nomor telepon dari Google Maps Indonesia.
 * Hanya nomor seluler (08xx / 628xx) yang dianggap valid untuk WhatsApp.
 * Nomor telepon kantor (024xx, 021xx, dll) ditandai isMobile: false.
 */
export function normalizeIndonesianPhone(raw?: string | null): NormalizedPhone {
  if (!raw) return { phoneWa: null, isMobile: false };

  let cleaned = raw.replace(/[^0-9]/g, "");
  if (cleaned.startsWith("08")) {
    cleaned = "62" + cleaned.slice(1);
  } else if (cleaned.startsWith("8")) {
    cleaned = "62" + cleaned;
  }

  const mobileRegex = /^628[1-9][0-9]{6,11}$/;
  if (mobileRegex.test(cleaned)) {
    return { phoneWa: cleaned, isMobile: true };
  }

  return { phoneWa: null, isMobile: false };
}

/**
 * Menghitung skor prioritas prospek (0 - 100)
 */
export function calculatePriorityScore(params: {
  websiteUrl?: string | null;
  isMobile: boolean;
  rating?: number | null;
  reviewCount?: number | null;
}): number {
  let score = 0;
  if (!params.websiteUrl) score += 50; // Belum punya website = target utama
  if (params.isMobile) score += 30; // Nomor HP valid WA
  if ((params.rating ?? 0) >= 4.0 && (params.reviewCount ?? 0) >= 10) {
    score += 20; // Bisnis aktif & reputasi bagus
  } else if ((params.reviewCount ?? 0) > 0) {
    score += 10;
  }
  return score;
}

/**
 * Membuat slug URL ramah SEO untuk link demo prototype
 */
export function createBusinessSlug(businessName: string, id: number): string {
  const base = businessName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 48);
  return `${base || "bisnis"}-${id}`;
}
