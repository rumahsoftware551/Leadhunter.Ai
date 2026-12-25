import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, searchLogs } from "@/db/schema";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const allLeads = await db
      .select()
      .from(leads)
      .where(eq(leads.workspaceId, session.workspaceId))
      .orderBy(desc(leads.priorityScore), desc(leads.createdAt));

    const recentSearches = await db
      .select()
      .from(searchLogs)
      .where(eq(searchLogs.workspaceId, session.workspaceId))
      .orderBy(desc(searchLogs.searchedAt))
      .limit(5);

    return NextResponse.json({ leads: allLeads, recentSearches });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat prospek";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
