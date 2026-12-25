import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { getSession } from "@/lib/auth";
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
    }
    const prototypeSlug =
      lead.prototypeSlug || createBusinessSlug(lead.businessName, lead.id);

    const [updated] = await db
      .update(leads)
      .set({ prototypeJson, prototypeSlug })
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)))
      .returning();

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
