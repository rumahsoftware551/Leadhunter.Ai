import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { usageLedger, workspaces } from "@/db/schema";

export type PlanCode = "free" | "starter" | "pro" | "agency";

export interface PlanLimits {
  label: string;
  leadsPerMonth: number; // -1 = unlimited
  aiWebPerMonth: number;
  aiWaPerMonth: number;
  priceMonthly: string;
}

export const PLAN_LIMITS: Record<PlanCode, PlanLimits> = {
  free: {
    label: "Free Trial",
    leadsPerMonth: 50,
    aiWebPerMonth: 5,
    aiWaPerMonth: 20,
    priceMonthly: "Gratis",
  },
  starter: {
    label: "Starter",
    leadsPerMonth: 300,
    aiWebPerMonth: 30,
    aiWaPerMonth: 150,
    priceMonthly: "Rp 99.000/bln",
  },
  pro: {
    label: "Pro",
    leadsPerMonth: 1500,
    aiWebPerMonth: 150,
    aiWaPerMonth: 800,
    priceMonthly: "Rp 249.000/bln",
  },
  agency: {
    label: "Agency Unlimited",
    leadsPerMonth: -1,
    aiWebPerMonth: -1,
    aiWaPerMonth: -1,
    priceMonthly: "Rp 499.000/bln",
  },
};

export function getPlanLimits(plan: string | null | undefined): PlanLimits {
  const key = (plan || "free") as PlanCode;
  return PLAN_LIMITS[key] || PLAN_LIMITS.free;
}

export function getCurrentMonthKey(): string {
  return new Date().toISOString().slice(0, 7); // YYYY-MM
}

export async function getOrCreateMonthlyUsage(workspaceId: number) {
  const db = getDb();
  const monthKey = getCurrentMonthKey();

  const [existing] = await db
    .select()
    .from(usageLedger)
    .where(
      and(
        eq(usageLedger.workspaceId, workspaceId),
        eq(usageLedger.monthKey, monthKey)
      )
    );

  if (existing) return existing;

  const [created] = await db
    .insert(usageLedger)
    .values({
      workspaceId,
      monthKey,
      leadsFetched: 0,
      aiWaCount: 0,
      aiWebCount: 0,
      imagesGen: 0,
    })
    .onConflictDoNothing({
      target: [usageLedger.workspaceId, usageLedger.monthKey],
    })
    .returning();

  if (created) return created;

  const [retry] = await db
    .select()
    .from(usageLedger)
    .where(
      and(
        eq(usageLedger.workspaceId, workspaceId),
        eq(usageLedger.monthKey, monthKey)
      )
    );
  return retry;
}

export type QuotaMetric = "leadsFetched" | "aiWebCount" | "aiWaCount";

export async function checkWorkspaceQuota(
  workspaceId: number,
  metric: QuotaMetric
): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  remaining: number;
  planLabel: string;
}> {
  const db = getDb();
  const [ws] = await db
    .select({ plan: workspaces.plan })
    .from(workspaces)
    .where(eq(workspaces.id, workspaceId));

  const limits = getPlanLimits(ws?.plan);
  const usage = await getOrCreateMonthlyUsage(workspaceId);

  const used = usage?.[metric] || 0;
  const limit =
    metric === "leadsFetched"
      ? limits.leadsPerMonth
      : metric === "aiWebCount"
      ? limits.aiWebPerMonth
      : limits.aiWaPerMonth;

  if (limit < 0) {
    return {
      allowed: true,
      used,
      limit: -1,
      remaining: -1,
      planLabel: limits.label,
    };
  }

  return {
    allowed: used < limit,
    used,
    limit,
    remaining: Math.max(0, limit - used),
    planLabel: limits.label,
  };
}

export async function incrementUsage(
  workspaceId: number,
  metric: QuotaMetric | "imagesGen",
  amount = 1
): Promise<void> {
  if (amount <= 0) return;
  try {
    const db = getDb();
    const monthKey = getCurrentMonthKey();
    await getOrCreateMonthlyUsage(workspaceId);

    if (metric === "leadsFetched") {
      await db
        .update(usageLedger)
        .set({
          leadsFetched: sql`${usageLedger.leadsFetched} + ${amount}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(usageLedger.workspaceId, workspaceId),
            eq(usageLedger.monthKey, monthKey)
          )
        );
    } else if (metric === "aiWebCount") {
      await db
        .update(usageLedger)
        .set({
          aiWebCount: sql`${usageLedger.aiWebCount} + ${amount}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(usageLedger.workspaceId, workspaceId),
            eq(usageLedger.monthKey, monthKey)
          )
        );
    } else if (metric === "aiWaCount") {
      await db
        .update(usageLedger)
        .set({
          aiWaCount: sql`${usageLedger.aiWaCount} + ${amount}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(usageLedger.workspaceId, workspaceId),
            eq(usageLedger.monthKey, monthKey)
          )
        );
    } else if (metric === "imagesGen") {
      await db
        .update(usageLedger)
        .set({
          imagesGen: sql`${usageLedger.imagesGen} + ${amount}`,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(usageLedger.workspaceId, workspaceId),
            eq(usageLedger.monthKey, monthKey)
          )
        );
    }
  } catch {
    // Non-blocking jika tabel usage_ledger belum di-push
  }
}
