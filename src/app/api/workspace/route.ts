import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { workspaces } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  getCurrentMonthKey,
  getOrCreateMonthlyUsage,
  getPlanLimits,
  PLAN_LIMITS,
} from "@/lib/quota";

export const dynamic = "force-dynamic";

function parsePrice(val: unknown): number | undefined {
  if (val === undefined || val === null || val === "") return undefined;
  const num = Number(String(val).replace(/[^\d]/g, ""));
  if (!Number.isFinite(num) || num < 0) return undefined;
  return Math.round(num);
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const [ws] = await db
      .select()
      .from(workspaces)
      .where(eq(workspaces.id, session.workspaceId));

    if (!ws) {
      return NextResponse.json(
        { error: "Workspace tidak ditemukan." },
        { status: 404 }
      );
    }

    const limits = getPlanLimits(ws.plan);
    let usage = {
      monthKey: getCurrentMonthKey(),
      leadsFetched: 0,
      aiWebCount: 0,
      aiWaCount: 0,
      imagesGen: 0,
    };

    try {
      const row = await getOrCreateMonthlyUsage(ws.id);
      if (row) {
        usage = {
          monthKey: row.monthKey,
          leadsFetched: row.leadsFetched,
          aiWebCount: row.aiWebCount,
          aiWaCount: row.aiWaCount,
          imagesGen: row.imagesGen,
        };
      }
    } catch {
      // Aman jika tabel usage_ledger belum siap
    }

    return NextResponse.json({
      user: {
        name: session.name,
        email: session.email,
        role: session.role,
      },
      workspace: {
        id: ws.id,
        name: ws.name,
        slug: ws.slug,
        agencyName: ws.agencyName || "",
        agencyWa: ws.agencyWa || "",
        plan: ws.plan,
        priceLanding: ws.priceLanding ?? 750000,
        priceCompany: ws.priceCompany ?? 1500000,
        priceCustom: ws.priceCustom ?? 3000000,
        pricingNote: ws.pricingNote || "",
      },
      usage,
      limits,
      allPlans: PLAN_LIMITS,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat pengaturan workspace.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      name?: string;
      agencyName?: string;
      agencyWa?: string;
      priceLanding?: number | string;
      priceCompany?: number | string;
      priceCustom?: number | string;
      pricingNote?: string;
    };

    const updatePayload: Partial<typeof workspaces.$inferInsert> = {};
    if (typeof body.name === "string" && body.name.trim()) {
      updatePayload.name = body.name.trim().slice(0, 150);
    }
    if (typeof body.agencyName === "string") {
      updatePayload.agencyName = body.agencyName.trim().slice(0, 150) || null;
    }
    if (typeof body.agencyWa === "string") {
      const cleaned = body.agencyWa.replace(/[^\d]/g, "");
      updatePayload.agencyWa = cleaned ? cleaned.slice(0, 30) : null;
    }
    const pLanding = parsePrice(body.priceLanding);
    if (pLanding !== undefined) updatePayload.priceLanding = pLanding;
    const pCompany = parsePrice(body.priceCompany);
    if (pCompany !== undefined) updatePayload.priceCompany = pCompany;
    const pCustom = parsePrice(body.priceCustom);
    if (pCustom !== undefined) updatePayload.priceCustom = pCustom;
    if (typeof body.pricingNote === "string") {
      updatePayload.pricingNote = body.pricingNote.trim().slice(0, 500) || null;
    }

    if (Object.keys(updatePayload).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada perubahan yang dikirim." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [updated] = await db
      .update(workspaces)
      .set(updatePayload)
      .where(eq(workspaces.id, session.workspaceId))
      .returning();

    if (!updated) {
      return NextResponse.json(
        { error: "Workspace tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      workspace: {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        agencyName: updated.agencyName || "",
        agencyWa: updated.agencyWa || "",
        plan: updated.plan,
        priceLanding: updated.priceLanding ?? 750000,
        priceCompany: updated.priceCompany ?? 1500000,
        priceCustom: updated.priceCustom ?? 3000000,
        pricingNote: updated.pricingNote || "",
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan pengaturan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
