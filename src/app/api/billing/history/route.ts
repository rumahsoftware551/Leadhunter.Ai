import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscriptions, workspaces } from "@/db/schema";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const [ws] = await db
      .select({ plan: workspaces.plan, name: workspaces.name })
      .from(workspaces)
      .where(eq(workspaces.id, session.workspaceId));

    const history = await db
      .select({
        id: subscriptions.id,
        planCode: subscriptions.planCode,
        orderId: subscriptions.orderId,
        amount: subscriptions.amount,
        status: subscriptions.status,
        paymentUrl: subscriptions.paymentUrl,
        periodEnd: subscriptions.periodEnd,
        paidAt: subscriptions.paidAt,
        createdAt: subscriptions.createdAt,
      })
      .from(subscriptions)
      .where(eq(subscriptions.workspaceId, session.workspaceId))
      .orderBy(desc(subscriptions.createdAt))
      .limit(20);

    return NextResponse.json({
      plan: ws?.plan || "free",
      workspaceName: ws?.name || "",
      history,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memuat riwayat tagihan.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
