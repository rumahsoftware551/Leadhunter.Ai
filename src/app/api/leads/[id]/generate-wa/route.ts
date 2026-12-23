import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, promptTemplates } from "@/db/schema";
import { DEFAULT_TEMPLATES, generateWhatsAppPitch } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leadId = Number(id);
    if (Number.isNaN(leadId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      templateId?: number;
      origin?: string;
    };

    const db = getDb();
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
    if (!lead) {
      return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    }

    let systemInstruction = DEFAULT_TEMPLATES[0].systemInstruction;
    if (body.templateId) {
      const [tpl] = await db
        .select()
        .from(promptTemplates)
        .where(eq(promptTemplates.id, body.templateId));
      if (tpl) systemInstruction = tpl.systemInstruction;
    }

    const baseUrl =
      body.origin ||
      process.env.NEXT_PUBLIC_APP_URL ||
      req.nextUrl.origin;

    const demoUrl = lead.prototypeSlug
      ? `${baseUrl.replace(/\/$/, "")}/demo/${lead.prototypeSlug}`
      : null;

    const aiMessage = await generateWhatsAppPitch({
      lead,
      systemInstruction,
      demoUrl,
    });

    const nextStatus = lead.status === "new" ? "drafted" : lead.status;

    const [updated] = await db
      .update(leads)
      .set({ aiMessage, status: nextStatus })
      .where(eq(leads.id, leadId))
      .returning();

    return NextResponse.json({ lead: updated, aiMessage });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal generate pesan WhatsApp";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
