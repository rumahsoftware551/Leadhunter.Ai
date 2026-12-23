import { NextRequest, NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { promptTemplates } from "@/db/schema";
import { DEFAULT_TEMPLATES } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    let templates = await db
      .select()
      .from(promptTemplates)
      .orderBy(asc(promptTemplates.id));

    // Auto-seed 3 preset default saat pertama kali dijalankan
    if (templates.length === 0) {
      templates = await db
        .insert(promptTemplates)
        .values(DEFAULT_TEMPLATES)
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
