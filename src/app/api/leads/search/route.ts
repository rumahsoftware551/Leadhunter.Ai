import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { leads, searchLogs } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { checkWorkspaceQuota, incrementUsage } from "@/lib/quota";
import { searchGooglePlaces } from "@/lib/google-places";
import { calculatePriorityScore, normalizeIndonesianPhone } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const quota = await checkWorkspaceQuota(session.workspaceId, "leadsFetched");
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `Kuota prospek bulan ini sudah habis (${quota.used}/${quota.limit} pada paket ${quota.planLabel}). Upgrade paket untuk melanjutkan.`,
        },
        { status: 429 }
      );
    }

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
          workspaceId: session.workspaceId,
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
        .onConflictDoNothing({ target: [leads.workspaceId, leads.placeId] })
        .returning({ id: leads.id });

      if (inserted.length > 0) {
        newInserted++;
      }
    }

    await db.insert(searchLogs).values({
      workspaceId: session.workspaceId,
      keyword: keyword.trim(),
      location: location.trim(),
      totalFetched: places.length,
      newInserted,
    });

    await incrementUsage(session.workspaceId, "leadsFetched", newInserted);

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
