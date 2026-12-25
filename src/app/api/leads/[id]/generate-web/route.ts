import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { checkWorkspaceQuota, incrementUsage } from "@/lib/quota";
import { generateWebsitePrototypeJson } from "@/lib/gemini";
import { generateHeroImageWithCloudflare } from "@/lib/cloudflare-ai";
import { createBusinessSlug } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const quota = await checkWorkspaceQuota(session.workspaceId, "aiWebCount");
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: `Kuota Prototype Web AI bulan ini sudah habis (${quota.used}/${quota.limit} pada paket ${quota.planLabel}). Upgrade paket untuk melanjutkan.`,
        },
        { status: 429 }
      );
    }

    const { id } = await params;
    const leadId = Number(id);
    if (Number.isNaN(leadId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const db = getDb();
    const [lead] = await db
      .select()
      .from(leads)
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)));
    if (!lead) {
      return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    }

    const prototypeJson = await generateWebsitePrototypeJson(lead);

    // Opsional: generate gambar hero unik via Cloudflare Workers AI (fallback ke stock photo jika gagal/belum diset)
    const heroImage = await generateHeroImageWithCloudflare({
      businessName: lead.businessName,
      category: lead.category,
      industryKey: prototypeJson.industryKey,
    });
    if (heroImage) {
      prototypeJson.heroImage = heroImage;
      await incrementUsage(session.workspaceId, "imagesGen", 1);
    }
    const prototypeSlug =
      lead.prototypeSlug || createBusinessSlug(lead.businessName, lead.id);

    const [updated] = await db
      .update(leads)
      .set({ prototypeJson, prototypeSlug })
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)))
      .returning();

    await incrementUsage(session.workspaceId, "aiWebCount", 1);

    return NextResponse.json({
      lead: updated,
      prototypeSlug,
      prototypeJson,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal generate prototype website";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
