import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { generateWebsitePrototypeJson } from "@/lib/gemini";
import { createBusinessSlug } from "@/lib/phone";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leadId = Number(id);
    if (Number.isNaN(leadId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const db = getDb();
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
    if (!lead) {
      return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    }

    const prototypeJson = await generateWebsitePrototypeJson(lead);
    const prototypeSlug =
      lead.prototypeSlug || createBusinessSlug(lead.businessName, lead.id);

    const [updated] = await db
      .update(leads)
      .set({ prototypeJson, prototypeSlug })
      .where(eq(leads.id, leadId))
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
