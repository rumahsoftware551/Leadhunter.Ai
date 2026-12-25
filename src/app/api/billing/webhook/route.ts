import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { subscriptions, workspaces } from "@/db/schema";
import { verifyMidtransSignature } from "@/lib/midtrans";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      order_id?: string;
      status_code?: string;
      gross_amount?: string;
      signature_key?: string;
      transaction_status?: string;
      fraud_status?: string;
    };

    const orderId = body.order_id || "";
    const statusCode = body.status_code || "";
    const grossAmount = body.gross_amount || "";
    const signatureKey = body.signature_key || "";
    const txStatus = body.transaction_status || "";
    const fraudStatus = body.fraud_status || "";

    if (!orderId || !statusCode || !grossAmount || !signatureKey) {
      return NextResponse.json(
        { error: "Payload webhook Midtrans tidak lengkap." },
        { status: 400 }
      );
    }

    const isValid = verifyMidtransSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
    });

    if (!isValid) {
      return NextResponse.json(
        { error: "Signature Midtrans tidak valid." },
        { status: 403 }
      );
    }

    const db = getDb();
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.orderId, orderId));

    if (!sub) {
      return NextResponse.json(
        { error: "Order tidak ditemukan." },
        { status: 404 }
      );
    }

    const isSuccess =
      txStatus === "settlement" ||
      (txStatus === "capture" && (!fraudStatus || fraudStatus === "accept"));

    if (isSuccess && sub.status !== "paid") {
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await db
        .update(subscriptions)
        .set({
          status: "paid",
          paidAt: new Date(),
          periodEnd,
        })
        .where(eq(subscriptions.id, sub.id));

      await db
        .update(workspaces)
        .set({ plan: sub.planCode })
        .where(eq(workspaces.id, sub.workspaceId));
    } else if (txStatus === "expire") {
      await db
        .update(subscriptions)
        .set({ status: "expired" })
        .where(eq(subscriptions.id, sub.id));
    } else if (txStatus === "cancel" || txStatus === "deny") {
      await db
        .update(subscriptions)
        .set({ status: "failed" })
        .where(eq(subscriptions.id, sub.id));
    }

    return NextResponse.json({ received: true, orderId, txStatus });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal memproses webhook Midtrans.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
