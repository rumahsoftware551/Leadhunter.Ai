import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { subscriptions } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { PLAN_PRICES_IDR, type PaidPlanCode } from "@/lib/midtrans";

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
    const orderId = `MANUAL-${session.workspaceId}-${Date.now()}`;

    const adminWa = (
      process.env.NEXT_PUBLIC_ADMIN_WA ||
      process.env.NEXT_PUBLIC_AGENCY_WA ||
      "6281234567890"
    ).replace(/[^\d]/g, "");

    const waText = encodeURIComponent(
      `Halo Admin LeadHunter AI, saya ingin konfirmasi pembayaran manual:\n` +
        `- Order ID: ${orderId}\n` +
        `- Email: ${session.email}\n` +
        `- Paket: ${planInfo.name}\n` +
        `- Nominal: Rp ${planInfo.amount.toLocaleString("id-ID")}\n\n` +
        `Bukti transfer saya lampirkan di bawah ini.`
    );
    const waConfirmUrl = `https://wa.me/${adminWa}?text=${waText}`;

    const db = getDb();
    await db.insert(subscriptions).values({
      workspaceId: session.workspaceId,
      planCode: validPlan,
      orderId,
      amount: planInfo.amount,
      status: "pending",
      snapToken: null,
      paymentUrl: waConfirmUrl,
    });

    return NextResponse.json({
      success: true,
      orderId,
      planCode: validPlan,
      amount: planInfo.amount,
      waConfirmUrl,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal membuat pesanan manual.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
