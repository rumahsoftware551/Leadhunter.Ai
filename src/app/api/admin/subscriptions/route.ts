import { NextRequest, NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscriptions, users, workspaces } from "@/db/schema";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat mengakses halaman ini." },
        { status: 403 }
      );
    }

    const db = getDb();
    const rows = await db
      .select({
        id: subscriptions.id,
        orderId: subscriptions.orderId,
        workspaceId: subscriptions.workspaceId,
        workspaceName: workspaces.name,
        ownerEmail: users.email,
        ownerName: users.name,
        planCode: subscriptions.planCode,
        amount: subscriptions.amount,
        status: subscriptions.status,
        paidAt: subscriptions.paidAt,
        periodEnd: subscriptions.periodEnd,
        createdAt: subscriptions.createdAt,
      })
      .from(subscriptions)
      .leftJoin(workspaces, eq(subscriptions.workspaceId, workspaces.id))
      .leftJoin(users, eq(workspaces.ownerId, users.id))
      .orderBy(desc(subscriptions.createdAt))
      .limit(100);

    return NextResponse.json({ subscriptions: rows });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat daftar transaksi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (session.role !== "admin") {
      return NextResponse.json(
        { error: "Hanya admin yang dapat menyetujui pembayaran." },
        { status: 403 }
      );
    }

    const { subscriptionId, action } = (await req.json().catch(() => ({}))) as {
      subscriptionId?: number;
      action?: "approve" | "reject";
    };

    if (!subscriptionId || (action !== "approve" && action !== "reject")) {
      return NextResponse.json(
        { error: "Parameter tidak valid." },
        { status: 400 }
      );
    }

    const db = getDb();
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, subscriptionId));

    if (!sub) {
      return NextResponse.json(
        { error: "Transaksi tidak ditemukan." },
        { status: 404 }
      );
    }

    if (action === "approve") {
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db
        .update(subscriptions)
        .set({ status: "paid", paidAt: new Date(), periodEnd })
        .where(eq(subscriptions.id, sub.id));

      await db
        .update(workspaces)
        .set({ plan: sub.planCode })
        .where(eq(workspaces.id, sub.workspaceId));
    } else {
      await db
        .update(subscriptions)
        .set({ status: "failed" })
        .where(eq(subscriptions.id, sub.id));
    }

    return NextResponse.json({ success: true, action, orderId: sub.orderId });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memperbarui status transaksi.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
