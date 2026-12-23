import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, searchLogs } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const allLeads = await db
      .select()
      .from(leads)
      .orderBy(desc(leads.priorityScore), desc(leads.createdAt));

    const recentSearches = await db
      .select()
      .from(searchLogs)
      .orderBy(desc(searchLogs.searchedAt))
      .limit(5);

    return NextResponse.json({ leads: allLeads, recentSearches });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal memuat prospek";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
