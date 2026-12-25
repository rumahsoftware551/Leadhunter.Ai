import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, type WebsitePrototypeData } from "@/db/schema";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const leadId = Number(id);
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      status?: "new" | "drafted" | "contacted" | "replied" | "closed" | "ignored";
      aiMessage?: string;
      markContacted?: boolean;
      notes?: string;
      followUpAt?: string | null;
      prototypeJson?: WebsitePrototypeData;
    };

    const db = getDb();
    const updatePayload: Partial<typeof leads.$inferInsert> = {};

    if (body.status) updatePayload.status = body.status;
    if (typeof body.aiMessage === "string") updatePayload.aiMessage = body.aiMessage;
    if (typeof body.notes === "string") updatePayload.notes = body.notes;
    if (body.followUpAt === null || body.followUpAt === "") {
      updatePayload.followUpAt = null;
    } else if (typeof body.followUpAt === "string") {
      const parsed = new Date(body.followUpAt);
      if (!Number.isNaN(parsed.getTime())) {
        updatePayload.followUpAt = parsed;
      }
    }
    if (body.prototypeJson && typeof body.prototypeJson === "object") {
      updatePayload.prototypeJson = body.prototypeJson;
    }
    if (body.markContacted || body.status === "contacted") {
      updatePayload.contactedAt = new Date();
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data yang diubah." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(leads)
      .set(updatePayload)
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ lead: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal update prospek";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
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
    if (!Number.isInteger(leadId) || leadId <= 0) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const db = getDb();
    await db
      .delete(leads)
      .where(and(eq(leads.id, leadId), eq(leads.workspaceId, session.workspaceId)));
    return NextResponse.json({ success: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menghapus prospek";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
