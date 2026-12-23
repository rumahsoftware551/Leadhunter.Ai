import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
import { generateWebsitePrototypeJson } from "@/lib/gemini";
import { generateHeroImageWithCloudflare } from "@/lib/cloudflare-ai";
import { createBusinessSlug } from "@/lib/phone";
import { pickAutoLayout } from "@/lib/layout-picker";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const leadId = Number(id);
    if (Number.isNaN(leadId)) {
      return NextResponse.json({ error: "ID tidak valid" }, { status: 400 });
    }

    const db = getDb();
    const [lead] = await db.select().from(leads).where(eq(leads.id, leadId));
    if (!lead) {
      return NextResponse.json({ error: "Prospek tidak ditemukan" }, { status: 404 });
    }

    const prototypeJson = await generateWebsitePrototypeJson(lead);

    // Rotasi desain otomatis sesuai industri & hindari mengulang desain sebelumnya saat Regenerate
    prototypeJson.layoutStyle = pickAutoLayout({
      industryKey: prototypeJson.industryKey,
      avoidLayout: lead.prototypeJson?.layoutStyle,
    });

    // Jaga agar teks tombol CTA selalu singkat (2-4 kata) dan tidak merusak navbar/tombol hero
    if (!prototypeJson.ctaText || prototypeJson.ctaText.trim().length > 28) {
      prototypeJson.ctaText = "Hubungi via WhatsApp";
    } else {
      prototypeJson.ctaText = prototypeJson.ctaText.trim();
    }

    // Opsional: generate gambar hero unik via Cloudflare Workers AI (fallback ke stock photo jika gagal/belum diset)
    const heroImage = await generateHeroImageWithCloudflare({
      businessName: lead.businessName,
      category: lead.category,
      industryKey: prototypeJson.industryKey,
    });
    if (heroImage) {
      prototypeJson.heroImage = heroImage;
    }
    const prototypeSlug =
      lead.prototypeSlug || createBusinessSlug(lead.businessName, lead.id);

    const [updated] = await db
      .update(leads)
      .set({ prototypeJson, prototypeSlug })
      .where(eq(leads.id, leadId))
      .returning();

    return NextResponse.json({
      lead: updated,
      prototypeSlug,
      prototypeJson,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal generate prototype website";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
