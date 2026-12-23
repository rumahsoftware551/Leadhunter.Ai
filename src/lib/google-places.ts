export interface PlaceSearchResult {
  placeId: string;
  businessName: string;
  category: string;
  address: string;
  phoneRaw: string | null;
  websiteUrl: string | null;
  rating: number | null;
  reviewCount: number;
}

interface SerperPlaceItem {
  position?: number;
  title?: string;
  address?: string;
  rating?: number;
  ratingCount?: number;
  type?: string;
  types?: string[];
  category?: string;
  phoneNumber?: string;
  website?: string;
  cid?: string;
  placeId?: string;
}

/**
 * Memanggil Serper.dev Google Maps API (https://google.serper.dev/maps)
 * Mengembalikan data asli Google Maps tanpa perlu billing Google Cloud.
 */
export async function searchGooglePlaces(
  keyword: string,
  location: string,
  maxResultCount = 20
): Promise<PlaceSearchResult[]> {
  const apiKey = process.env.SERPER_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    throw new Error(
      "SERPER_API_KEY belum diatur di Environment Variables (.env.local / Vercel)."
    );
  }

  const query = `${keyword.trim()} di ${location.trim()}`;

  const response = await fetch("https://google.serper.dev/maps", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: query,
      gl: "id",
      hl: "id",
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Serper Maps API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as { places?: SerperPlaceItem[] };
  const places = (data.places ?? []).slice(0, maxResultCount);

  return places
    .filter((p) => p.title)
    .map((p, idx) => {
      // Gunakan placeId / cid sebagai kunci anti-duplikat di database
      const fallbackId = `serper-${p.title!.toLowerCase().replace(/[^a-z0-9]/g, "")}-${idx}`;
      return {
        placeId: p.placeId || p.cid || fallbackId,
        businessName: p.title!,
        category: p.category || p.type || p.types?.[0] || keyword,
        address: p.address || location,
        phoneRaw: p.phoneNumber || null,
        websiteUrl: p.website || null,
        rating: typeof p.rating === "number" ? p.rating : null,
        reviewCount: typeof p.ratingCount === "number" ? p.ratingCount : 0,
      };
    });
}