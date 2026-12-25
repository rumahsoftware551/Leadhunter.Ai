import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { subscriptions } from "@/db/schema";
import { getSession } from "@/lib/auth";
import {
  createMidtransSnapTransaction,
  PLAN_PRICES_IDR,
  type PaidPlanCode,
} from "@/lib/midtrans";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { planCode } = (await req.json().catch(() => ({}))) as {
      planCode?: string;
    };

    if (
      planCode !== "starter" &&
      planCode !== "pro" &&
      planCode !== "agency"
    ) {
      return NextResponse.json(
        { error: "Paket tidak valid. Pilih starter, pro, atau agency." },
        { status: 400 }
      );
    }

    const validPlan = planCode as PaidPlanCode;
    const planInfo = PLAN_PRICES_IDR[validPlan];
    const orderId = `LH-${session.workspaceId}-${Date.now()}`;

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin;
    const finishUrl = `${baseUrl.replace(/\/$/, "")}/billing?order=${orderId}`;

    const snap = await createMidtransSnapTransaction({
      orderId,
      planCode: validPlan,
      customerName: session.name,
      customerEmail: session.email,
      finishUrl,
    });

    const db = getDb();
    await db.insert(subscriptions).values({
      workspaceId: session.workspaceId,
      planCode: validPlan,
      orderId,
      amount: planInfo.amount,
      status: "pending",
      snapToken: snap.token,
      paymentUrl: snap.redirectUrl,
    });

    return NextResponse.json({
      success: true,
      orderId,
      snapToken: snap.token,
      paymentUrl: snap.redirectUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat transaksi Midtrans.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
