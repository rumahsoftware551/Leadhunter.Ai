import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { leads, searchLogs } from "@/db/schema";
import { searchGooglePlaces } from "@/lib/google-places";
import { calculatePriorityScore, normalizeIndonesianPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { keyword, location } = (await req.json()) as {
      keyword?: string;
      location?: string;
    };

    if (!keyword?.trim() || !location?.trim()) {
      return NextResponse.json(
        { error: "Kata kunci usaha dan lokasi wajib diisi." },
        { status: 400 }
      );
    }

    const places = await searchGooglePlaces(keyword, location, 20);
    const db = getDb();

    let newInserted = 0;

    for (const p of places) {
      const { phoneWa, isMobile } = normalizeIndonesianPhone(p.phoneRaw);
      const priorityScore = calculatePriorityScore({
        websiteUrl: p.websiteUrl,
        isMobile,
        rating: p.rating,
        reviewCount: p.reviewCount,
      });

      const inserted = await db
        .insert(leads)
        .values({
          placeId: p.placeId,
          businessName: p.businessName,
          category: p.category,
          address: p.address,
          phoneRaw: p.phoneRaw,
          phoneWa,
          isMobile,
          websiteUrl: p.websiteUrl,
          rating: p.rating,
          reviewCount: p.reviewCount,
          priorityScore,
          status: "new",
        })
        .onConflictDoNothing({ target: leads.placeId })
        .returning({ id: leads.id });

      if (inserted.length > 0) {
        newInserted++;
      }
    }

    await db.insert(searchLogs).values({
      keyword: keyword.trim(),
      location: location.trim(),
      totalFetched: places.length,
      newInserted,
    });

    return NextResponse.json({
      success: true,
      totalFetched: places.length,
      newInserted,
      skippedDuplicates: places.length - newInserted,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan pencarian.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
