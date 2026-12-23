import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { after } from "next/server";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, type LayoutStyle } from "@/db/schema";
import { getPhotosForIndustry } from "@/lib/stock-photos";
import {
  ALL_LAYOUTS,
  isLikelyBot,
  pickAutoLayout,
} from "@/lib/layout-picker";
import { notifyDemoViewed } from "@/lib/notify";
import {
  THEME_MAP,
  renderDemoTemplate,
} from "@/components/demo-templates";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = getDb();

  const [lead] = await db
    .select({
      businessName: leads.businessName,
      category: leads.category,
      rating: leads.rating,
      reviewCount: leads.reviewCount,
      prototypeJson: leads.prototypeJson,
    })
    .from(leads)
    .where(eq(leads.prototypeSlug, slug));

  if (!lead || !lead.prototypeJson) {
    return { title: "Demo Prototype Tidak Ditemukan" };
  }

  const data = lead.prototypeJson;
  const photos = getPhotosForIndustry(data.industryKey);
  const heroSrc = data.heroImage || photos.hero;
  const rating = lead.rating ?? 4.8;
  const reviews = lead.reviewCount || 25;

  const title = `${lead.businessName} — ${lead.category || "Website Resmi"}`;
  const descRaw = data.tagline || data.heroSubtitle || `Lihat layanan lengkap dari ${lead.businessName}.`;
  const description = `★ ${rating} (${reviews}+ ulasan) • ${descRaw}`.slice(0, 160);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "id_ID",
      images: [
        {
          url: heroSrc,
          width: 1200,
          height: 630,
          alt: lead.businessName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [heroSrc],
    },
  };
}


export default async function DemoWebsitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = getDb();

  const [lead] = await db
    .select()
    .from(leads)
    .where(eq(leads.prototypeSlug, slug));

  if (!lead || !lead.prototypeJson) {
    notFound();
  }

  const hdrs = await headers();
  const userAgent = hdrs.get("user-agent");
  const isBot = isLikelyBot(userAgent);

  // Catat kunjungan & kirim notifikasi hanya untuk pengunjung asli (bukan bot preview)
  if (!isBot) {
    try {
      const [updated] = await db
        .update(leads)
        .set({
          demoViews: sql`COALESCE(${leads.demoViews}, 0) + 1`,
          demoLastViewedAt: new Date(),
        })
        .where(eq(leads.id, lead.id))
        .returning({ demoViews: leads.demoViews });

      const newViews = updated?.demoViews ?? (lead.demoViews || 0) + 1;
      const proto = hdrs.get("x-forwarded-proto") || "https";
      const host = hdrs.get("host") || "";
      const demoUrl = host ? `${proto}://${host}/demo/${slug}` : `/demo/${slug}`;

      // Jalankan setelah response terkirim agar Vercel tidak memutus fetch Telegram di tengah jalan
      after(async () => {
        await notifyDemoViewed({
          businessName: lead.businessName,
          slug,
          demoUrl,
          views: newViews,
          category: lead.category,
          address: lead.address,
          phoneWa: lead.phoneWa,
          isFirstView: newViews === 1,
        });
      });
    } catch {
      // Abaikan jika kolom tracking belum di-push ke DB
    }
  }

  const data = lead.prototypeJson;
  const theme = THEME_MAP[data.themeColor] || THEME_MAP.emerald;
  const photos = getPhotosForIndustry(data.industryKey);
  const heroSrc = data.heroImage || photos.hero;

  const rawLayout = data.layoutStyle as LayoutStyle | undefined;
  const layout: LayoutStyle =
    rawLayout && ALL_LAYOUTS.includes(rawLayout)
      ? rawLayout
      : pickAutoLayout({ industryKey: data.industryKey, seed: lead.id || 0 });

  const agencyShort = process.env.NEXT_PUBLIC_AGENCY_SHORT || "RSN";
  const agencyName =
    process.env.NEXT_PUBLIC_AGENCY_NAME || "Rumah Software & Network (RSN)";
  const agencyWa = process.env.NEXT_PUBLIC_AGENCY_WA || "6281234567890";

  const activateWaLink = `https://wa.me/${agencyWa}?text=${encodeURIComponent(
    `Halo ${agencyName}, saya pemilik ${lead.businessName}. Saya sudah melihat preview prototype website-nya dan tertarik untuk diskusi aktivasi domain resmi.`
  )}`;

  const businessWaLink = lead.phoneWa
    ? `https://wa.me/${lead.phoneWa}?text=${encodeURIComponent(
        `Halo ${lead.businessName}, saya ingin bertanya mengenai layanan Anda.`
      )}`
    : "#kontak";

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${lead.businessName} ${lead.address || ""}`
  )}`;

  const testimonials =
    data.testimonials && data.testimonials.length > 0
      ? data.testimonials
      : [
          {
            author: "Budi Santoso",
            quote: `Pelayanan di ${lead.businessName} ramah dan hasilnya rapi. Sesuai dengan ekspektasi saya.`,
          },
          {
            author: "Rina Wijaya",
            quote: `Mudah dijangkau dan respons cepat lewat WhatsApp. Layak direkomendasikan.`,
          },
        ];

  const faqs =
    data.faqs && data.faqs.length > 0
      ? data.faqs
      : [
          {
            q: `Bagaimana cara memesan atau berkonsultasi dengan ${lead.businessName}?`,
            a: "Cukup klik tombol WhatsApp di halaman ini untuk terhubung langsung dengan admin kami.",
          },
          {
            q: "Apakah bisa menyesuaikan kebutuhan atau jadwal?",
            a: "Tentu, kami siap berdiskusi agar layanan sesuai dengan kebutuhan dan waktu Anda.",
          },
        ];

  return renderDemoTemplate({
    lead,
    data,
    theme,
    photos,
    heroSrc,
    layout,
    rating: lead.rating ?? 4.8,
    reviews: lead.reviewCount || 25,
    ctaLabel: data.ctaText && data.ctaText.length <= 28 ? data.ctaText : "Hubungi via WhatsApp",
    servicesTitle: data.servicesHeading || `Layanan dari ${lead.businessName}`,
    ctaHeading: data.ctaHeading || `Yuk ngobrol dengan ${lead.businessName}`,
    testimonials,
    faqs,
    businessWaLink,
    mapsLink,
    agencyShort,
    agencyName,
    activateWaLink,
  });
}
