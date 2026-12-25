import { NextRequest, NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { promptTemplates } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { DEFAULT_TEMPLATES } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    let templates = await db
      .select()
      .from(promptTemplates)
      .where(eq(promptTemplates.workspaceId, session.workspaceId))
      .orderBy(asc(promptTemplates.id));

    // Auto-seed 3 preset default untuk workspace baru saat pertama kali dibuka
    if (templates.length === 0) {
      templates = await db
        .insert(promptTemplates)
        .values(
          DEFAULT_TEMPLATES.map((t) => ({
            workspaceId: session.workspaceId,
            title: t.title,
            systemInstruction: t.systemInstruction,
            isDefault: t.isDefault,
          }))
        )
        .returning();
    }

    return NextResponse.json({ templates });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { title, systemInstruction } = (await req.json()) as {
      title?: string;
      systemInstruction?: string;
    };

    if (!title?.trim() || !systemInstruction?.trim()) {
      return NextResponse.json(
        { error: "Judul dan instruksi prompt wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(promptTemplates)
      .values({
        workspaceId: session.workspaceId,
        title: title.trim(),
        systemInstruction: systemInstruction.trim(),
        isDefault: false,
      })
      .returning();

    return NextResponse.json({ template: created });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal menyimpan template";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
