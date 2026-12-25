import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { promptTemplates } from "@/db/schema";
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
    const tplId = Number(id);
    if (!Number.isInteger(tplId) || tplId <= 0) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: string;
      systemInstruction?: string;
      isDefault?: boolean;
    };

    const db = getDb();
    const updatePayload: Partial<typeof promptTemplates.$inferInsert> = {};

    if (typeof body.title === "string" && body.title.trim()) {
      updatePayload.title = body.title.trim();
    }
    if (
      typeof body.systemInstruction === "string" &&
      body.systemInstruction.trim()
    ) {
      updatePayload.systemInstruction = body.systemInstruction.trim();
    }
    if (typeof body.isDefault === "boolean") {
      if (body.isDefault) {
        await db
          .update(promptTemplates)
          .set({ isDefault: false })
          .where(eq(promptTemplates.workspaceId, session.workspaceId));
      }
      updatePayload.isDefault = body.isDefault;
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data yang diubah." },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(promptTemplates)
      .set(updatePayload)
      .where(
        and(
          eq(promptTemplates.id, tplId),
          eq(promptTemplates.workspaceId, session.workspaceId)
        )
      )
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Template tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ template: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memperbarui template";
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
    const tplId = Number(id);
    if (!Number.isInteger(tplId) || tplId <= 0) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const db = getDb();
    await db
      .delete(promptTemplates)
      .where(
        and(
          eq(promptTemplates.id, tplId),
          eq(promptTemplates.workspaceId, session.workspaceId)
        )
      );
    return NextResponse.json({ success: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menghapus template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
