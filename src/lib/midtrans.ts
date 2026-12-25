import crypto from "crypto";

export type PaidPlanCode = "starter" | "pro" | "agency";

export const PLAN_PRICES_IDR: Record<PaidPlanCode, { name: string; amount: number }> = {
  starter: { name: "LeadHunter AI — Starter (30 Hari)", amount: 99000 },
  pro: { name: "LeadHunter AI — Pro (30 Hari)", amount: 249000 },
  agency: { name: "LeadHunter AI — Agency Unlimited (30 Hari)", amount: 499000 },
};

export function isMidtransProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION === "true";
}

function getSnapBaseUrl(): string {
  return isMidtransProduction()
    ? "https://app.midtrans.com/snap/v1/transactions"
    : "https://app.sandbox.midtrans.com/snap/v1/transactions";
}

export async function createMidtransSnapTransaction(params: {
  orderId: string;
  planCode: PaidPlanCode;
  customerName: string;
  customerEmail: string;
  finishUrl: string;
}): Promise<{ token: string; redirectUrl: string }> {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey) {
    throw new Error(
      "MIDTRANS_SERVER_KEY belum dikonfigurasi di environment variables."
    );
  }

  const plan = PLAN_PRICES_IDR[params.planCode];
  const authHeader = Buffer.from(`${serverKey}:`).toString("base64");

  const payload = {
    transaction_details: {
      order_id: params.orderId,
      gross_amount: plan.amount,
    },
    item_details: [
      {
        id: `plan-${params.planCode}`,
        price: plan.amount,
        quantity: 1,
        name: plan.name,
      },
    ],
    customer_details: {
      first_name: params.customerName.slice(0, 50),
      email: params.customerEmail,
    },
    callbacks: {
      finish: params.finishUrl,
    },
  };

  const res = await fetch(getSnapBaseUrl(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${authHeader}`,
    },
    body: JSON.stringify(payload),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    redirect_url?: string;
    error_messages?: string[];
  };

  if (!res.ok || !data.token || !data.redirect_url) {
    const errText =
      data.error_messages?.join(", ") ||
      `Midtrans API error (HTTP ${res.status})`;
    throw new Error(errText);
  }

  return { token: data.token, redirectUrl: data.redirect_url };
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const serverKey = process.env.MIDTRANS_SERVER_KEY;
  if (!serverKey || !params.signatureKey) return false;

  const raw = `${params.orderId}${params.statusCode}${params.grossAmount}${serverKey}`;
  const expected = crypto.createHash("sha512").update(raw).digest("hex");

  const expBuf = Buffer.from(expected);
  const sigBuf = Buffer.from(params.signatureKey);
  if (expBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expBuf, sigBuf);
}
