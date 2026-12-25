import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { users, workspaces } from "@/db/schema";
import {
  clearSessionCookie,
  getSession,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  try {
    const db = getDb();
    const [ws] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, session.workspaceId));

    return NextResponse.json({
      authenticated: true,
      user: {
        id: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
      },
      workspace: ws
        ? {
            id: ws.id,
            name: ws.name,
            slug: ws.slug,
            agencyName: ws.agencyName,
            agencyWa: ws.agencyWa,
            plan: ws.plan,
          }
        : null,
    });
  } catch {
    return NextResponse.json({ authenticated: true, user: session });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };

    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalizedEmail));

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Email atau password salah." },
        { status: 401 }
      );
    }

    const [ws] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.ownerId, user.id));

    if (!ws) {
      return NextResponse.json(
        { error: "Workspace akun tidak ditemukan." },
        { status: 404 }
      );
    }

    const res = NextResponse.json({
      success: true,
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
    const message = err instanceof Error ? err.message : "Gagal login.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ success: true });
  clearSessionCookie(res);
  return res;
}
