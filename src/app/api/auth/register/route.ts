import { NextRequest, NextResponse } from "next/server";
import { eq, isNull, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  leads,
  promptTemplates,
  searchLogs,
  users,
  workspaces,
} from "@/db/schema";
import {
  createWorkspaceSlug,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { DEFAULT_TEMPLATES } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, agencyName, agencyWa } = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      agencyName?: string;
      agencyWa?: string;
    };

    const cleanName = name?.trim();
    const cleanEmail = email?.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return NextResponse.json(
        { error: "Nama, email, dan password wajib diisi." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Cek apakah email sudah terdaftar
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, cleanEmail));

    if (existing) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan login." },
        { status: 409 }
      );
    }

    // Cek apakah ini user pertama (agar bisa mengklaim data lama otomatis)
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users);
    const isFirstUser = Number(count) === 0;

    const [user] = await db
      .insert(users)
      .values({
        email: cleanEmail,
        passwordHash: hashPassword(password),
        name: cleanName,
        role: isFirstUser ? "admin" : "owner",
      })
      .returning();

    const wsName = agencyName?.trim() || `${cleanName} Workspace`;
    const [ws] = await db
      .insert(workspaces)
      .values({
        ownerId: user.id,
        name: wsName,
        slug: createWorkspaceSlug(wsName),
        agencyName: agencyName?.trim() || wsName,
        agencyWa: agencyWa?.trim() || null,
        plan: isFirstUser ? "agency" : "free",
      })
      .returning();

    if (isFirstUser) {
      // Migrasikan otomatis seluruh data lama (workspaceId IS NULL) ke workspace admin pertama
      await db
        .update(leads)
        .set({ workspaceId: ws.id })
        .where(isNull(leads.workspaceId));
      await db
        .update(searchLogs)
        .set({ workspaceId: ws.id })
        .where(isNull(searchLogs.workspaceId));
      await db
        .update(promptTemplates)
        .set({ workspaceId: ws.id })
        .where(isNull(promptTemplates.workspaceId));
    }

    // Jika workspace belum memiliki template prompt, seed 3 template default
    const existingTpls = await db
      .select({ id: promptTemplates.id })
      .from(promptTemplates)
      .where(eq(promptTemplates.workspaceId, ws.id));

    if (existingTpls.length === 0) {
      await db.insert(promptTemplates).values(
        DEFAULT_TEMPLATES.map((t) => ({
          workspaceId: ws.id,
          title: t.title,
          systemInstruction: t.systemInstruction,
          isDefault: t.isDefault,
        }))
      );
    }

    const res = NextResponse.json({
      success: true,
      claimedLegacyData: isFirstUser,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      workspace: {
        id: ws.id,
        name: ws.name,
        slug: ws.slug,
        plan: ws.plan,
      },
    });

    setSessionCookie(res, {
      userId: user.id,
      workspaceId: ws.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal mendaftar akun.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
