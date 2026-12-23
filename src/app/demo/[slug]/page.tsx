import { notFound } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { leads, type LayoutStyle } from "@/db/schema";
import { getPhotosForIndustry } from "@/lib/stock-photos";
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Sparkles,
  Quote,
  ArrowRight,
  Clock,
  ChevronDown,
  Navigation,
  ShieldCheck,
  Award,
  ArrowUpRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

const ALL_LAYOUTS: LayoutStyle[] = [
  "modern_split",
  "editorial_luxury",
  "bold_visual",
  "warm_local",
  "bento_grid",
  "swiss_minimal",
  "dark_prestige",
  "magazine_story",
];

const THEME_MAP = {
  emerald: {
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    softBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentText: "text-emerald-600",
    accentBg: "bg-emerald-600",
    accentBorder: "border-emerald-500",
    darkAccent: "text-emerald-400",
    darkBorder: "border-emerald-500/40",
    darkSoft: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    gradient: "from-emerald-950 via-teal-900 to-slate-900",
    softBg: "bg-emerald-50/50",
  },
  teal: {
    btn: "bg-teal-600 hover:bg-teal-700 text-white",
    softBadge: "bg-teal-50 text-teal-800 border-teal-200",
    accentText: "text-teal-600",
    accentBg: "bg-teal-600",
    accentBorder: "border-teal-500",
    darkAccent: "text-teal-300",
    darkBorder: "border-teal-400/40",
    darkSoft: "bg-teal-500/15 text-teal-200 border-teal-400/30",
    gradient: "from-slate-950 via-teal-950 to-slate-900",
    softBg: "bg-teal-50/50",
  },
  blue: {
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    softBadge: "bg-blue-50 text-blue-700 border-blue-200",
    accentText: "text-blue-600",
    accentBg: "bg-blue-600",
    accentBorder: "border-blue-500",
    darkAccent: "text-blue-400",
    darkBorder: "border-blue-400/40",
    darkSoft: "bg-blue-500/15 text-blue-300 border-blue-400/30",
    gradient: "from-slate-950 via-blue-950 to-slate-900",
    softBg: "bg-blue-50/50",
  },
  amber: {
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    softBadge: "bg-amber-50 text-amber-800 border-amber-200",
    accentText: "text-amber-600",
    accentBg: "bg-amber-500",
    accentBorder: "border-amber-500",
    darkAccent: "text-amber-400",
    darkBorder: "border-amber-400/40",
    darkSoft: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    gradient: "from-stone-950 via-amber-950 to-stone-900",
    softBg: "bg-amber-50/50",
  },
  orange: {
    btn: "bg-orange-600 hover:bg-orange-700 text-white",
    softBadge: "bg-orange-50 text-orange-800 border-orange-200",
    accentText: "text-orange-600",
    accentBg: "bg-orange-500",
    accentBorder: "border-orange-500",
    darkAccent: "text-orange-400",
    darkBorder: "border-orange-400/40",
    darkSoft: "bg-orange-500/15 text-orange-300 border-orange-400/30",
    gradient: "from-stone-950 via-orange-950 to-stone-900",
    softBg: "bg-orange-50/50",
  },
  rose: {
    btn: "bg-rose-600 hover:bg-rose-700 text-white",
    softBadge: "bg-rose-50 text-rose-700 border-rose-200",
    accentText: "text-rose-600",
    accentBg: "bg-rose-600",
    accentBorder: "border-rose-500",
    darkAccent: "text-rose-400",
    darkBorder: "border-rose-400/40",
    darkSoft: "bg-rose-500/15 text-rose-300 border-rose-400/30",
    gradient: "from-rose-950 via-pink-950 to-slate-900",
    softBg: "bg-rose-50/50",
  },
  indigo: {
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    softBadge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentText: "text-indigo-600",
    accentBg: "bg-indigo-600",
    accentBorder: "border-indigo-500",
    darkAccent: "text-indigo-400",
    darkBorder: "border-indigo-400/40",
    darkSoft: "bg-indigo-500/15 text-indigo-300 border-indigo-400/30",
    gradient: "from-indigo-950 via-slate-900 to-slate-950",
    softBg: "bg-indigo-50/50",
  },
  slate: {
    btn: "bg-slate-900 hover:bg-slate-800 text-white",
    softBadge: "bg-slate-100 text-slate-800 border-slate-300",
    accentText: "text-slate-800",
    accentBg: "bg-slate-900",
    accentBorder: "border-slate-800",
    darkAccent: "text-amber-400",
    darkBorder: "border-amber-400/40",
    darkSoft: "bg-amber-500/15 text-amber-300 border-amber-400/30",
    gradient: "from-zinc-950 via-slate-900 to-zinc-900",
    softBg: "bg-slate-100/70",
  },
};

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

  // Catat jumlah kunjungan preview demo secara non-blocking
  try {
    await db
      .update(leads)
      .set({
        demoViews: sql`COALESCE(${leads.demoViews}, 0) + 1`,
        demoLastViewedAt: new Date(),
      })
      .where(eq(leads.id, lead.id));
  } catch {
    // Abaikan jika kolom tracking belum di-push ke DB
  }

  const data = lead.prototypeJson;
  const theme = THEME_MAP[data.themeColor] || THEME_MAP.emerald;
  const photos = getPhotosForIndustry(data.industryKey);
  const heroSrc = data.heroImage || photos.hero;

  // Jika layoutStyle belum pernah dipilih, rotasi otomatis berdasarkan ID agar setiap lead tampil beda
  const rawLayout = data.layoutStyle as LayoutStyle | undefined;
  const layout: LayoutStyle =
    rawLayout && ALL_LAYOUTS.includes(rawLayout)
      ? rawLayout
      : ALL_LAYOUTS[Math.abs(lead.id || 0) % ALL_LAYOUTS.length];

  const agencyShort = process.env.NEXT_PUBLIC_AGENCY_SHORT || "RSN";
  const agencyName =
    process.env.NEXT_PUBLIC_AGENCY_NAME || "Rumah Software & Network (RSN)";
  const agencyWa = process.env.NEXT_PUBLIC_AGENCY_WA || "6281234567890";

  const activateMsg = encodeURIComponent(
    `Halo ${agencyName}, saya pemilik ${lead.businessName}. Saya sudah melihat preview prototype website-nya dan tertarik untuk diskusi aktivasi domain resmi.`
  );
  const activateWaLink = `https://wa.me/${agencyWa}?text=${activateMsg}`;

  const businessWaLink = lead.phoneWa
    ? `https://wa.me/${lead.phoneWa}?text=${encodeURIComponent(
        `Halo ${lead.businessName}, saya ingin bertanya mengenai layanan Anda.`
      )}`
    : "#kontak";

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${lead.businessName} ${lead.address || ""}`
  )}`;

  const rating = lead.rating ?? 4.8;
  const reviews = lead.reviewCount || 25;
  const ctaLabel = data.ctaText || "Hubungi Kami";
  const servicesTitle = data.servicesHeading || `Layanan dari ${lead.businessName}`;
  const ctaHeading = data.ctaHeading || `Yuk ngobrol dengan ${lead.businessName}`;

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

  // Shared Watermark & Bottom Banner (selalu tampil di semua 8 desain)
  const WatermarkAndBanner = (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none opacity-[0.045] flex flex-wrap items-center justify-center gap-24 -rotate-12 scale-125"
      >
        {Array.from({ length: 12 }).map((_, idx) => (
          <span
            key={idx}
            className={`text-3xl md:text-4xl font-black tracking-widest whitespace-nowrap ${
              layout === "dark_prestige" ? "text-white" : "text-slate-900"
            }`}
          >
            PROTOTYPE DEMO • {agencyShort}
          </span>
        ))}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-50 bg-slate-950/95 backdrop-blur text-white border-t border-slate-800 px-4 py-3 shadow-2xl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[11px]">
              <Sparkles className="w-3 h-3" /> {agencyShort} DEMO
            </span>
            <span className="text-slate-200">
              Prototype eksklusif untuk <strong>{lead.businessName}</strong> oleh{" "}
              {agencyName}.
            </span>
          </div>
          <a
            href={activateWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
          >
            Aktifkan Domain Resmi & Hapus Watermark →
          </a>
        </div>
      </div>
    </>
  );

  // =========================================================================
  // DESAIN 5: BENTO GRID (Modern Modular, Crisp Borders, Asymmetric Rhythm)
  // =========================================================================
  if (layout === "bento_grid") {
    return (
      <div
        className="min-h-screen bg-[#f3f5f8] text-slate-900 relative overflow-x-hidden pb-24"
        style={{ fontFamily: '"Plus Jakarta Sans", sans-serif' }}
      >
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />

        {/* Floating Pill Navbar */}
        <div className="sticky top-4 z-30 px-4">
          <header className="max-w-6xl mx-auto bg-white/90 backdrop-blur-md border border-slate-200/90 rounded-2xl px-4 sm:px-5 h-14 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.accentBg}`} />
              <span className="font-extrabold text-sm sm:text-base truncate">
                {lead.businessName}
              </span>
            </div>
            <nav className="hidden md:flex items-center gap-5 text-xs font-semibold text-slate-500">
              <a href="#layanan" className="hover:text-slate-900">Layanan</a>
              <a href="#tentang" className="hover:text-slate-900">Tentang</a>
              <a href="#faq" className="hover:text-slate-900">FAQ</a>
            </nav>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${theme.btn}`}
            >
              {ctaLabel}
            </a>
          </header>
        </div>

        {/* Bento Hero */}
        <section className="max-w-6xl mx-auto px-4 pt-8 pb-6 grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-7 sm:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${theme.softBadge}`}>
                <Sparkles className="w-3.5 h-3.5" /> {lead.category || data.tagline}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
                {data.heroTitle}
              </h1>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl">
                {data.heroSubtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold shadow-sm ${theme.btn}`}
              >
                {ctaLabel} <ArrowUpRight className="w-4 h-4" />
              </a>
              <a
                href="#layanan"
                className="px-5 py-3 rounded-2xl text-sm font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                Jelajahi Layanan
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            <div className="col-span-2 aspect-[16/10] rounded-3xl overflow-hidden border border-slate-200 bg-slate-200">
              <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
            </div>
            <div className="bg-slate-950 text-white rounded-3xl p-5 flex flex-col justify-between">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              <div className="pt-4">
                <p className="text-3xl font-black leading-none">{rating}</p>
                <p className="text-xs text-slate-400 mt-1">{reviews}+ ulasan Google</p>
              </div>
            </div>
            <div className={`rounded-3xl p-5 border flex flex-col justify-between ${theme.softBadge}`}>
              <Clock className="w-5 h-5" />
              <div className="pt-4">
                <p className="text-xs font-bold uppercase tracking-wide opacity-75">Jam Buka</p>
                <p className="text-xs font-semibold mt-1 leading-snug">
                  {data.openingHours || "Hubungi via WhatsApp"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Highlights Row */}
        <section className="max-w-6xl mx-auto px-4 pb-6 grid md:grid-cols-3 gap-4">
          {data.highlights.slice(0, 3).map((item, i) => (
            <div key={i} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center gap-3">
              <span className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center text-white text-xs font-black ${theme.accentBg}`}>
                0{i + 1}
              </span>
              <p className="text-sm font-semibold text-slate-800">{item}</p>
            </div>
          ))}
        </section>

        {/* Bento Services (Asymmetric) */}
        <section id="layanan" className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{servicesTitle}</h2>
            <p className="text-xs text-slate-500">Pilih layanan untuk konsultasi cepat via WhatsApp</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.services.map((srv, idx) => (
              <div
                key={idx}
                className={`bg-white border border-slate-200 rounded-3xl overflow-hidden flex flex-col hover:border-slate-400 transition ${
                  idx === 0 ? "sm:col-span-2 lg:col-span-2" : ""
                }`}
              >
                <div className={`${idx === 0 ? "aspect-[21/9]" : "aspect-[16/10]"} bg-slate-100 overflow-hidden relative`}>
                  <img
                    src={photos.services[idx % photos.services.length]}
                    alt={srv.name}
                    className="w-full h-full object-cover"
                  />
                  {srv.priceHint && (
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-slate-900 text-xs font-bold shadow-sm">
                      {srv.priceHint}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{srv.name}</h3>
                    <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{srv.desc}</p>
                  </div>
                  <a
                    href={businessWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 text-xs font-bold ${theme.accentText} hover:underline`}
                  >
                    Tanya Detail <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bento About + Testimonials + FAQ */}
        <section id="tentang" className="max-w-6xl mx-auto px-4 py-6 grid lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-7 sm:p-9 space-y-4">
            <p className={`text-xs font-bold uppercase tracking-widest ${theme.accentText}`}>Tentang Kami</p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">{data.aboutTitle}</h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{data.aboutText}</p>
            <div className="grid sm:grid-cols-2 gap-3 pt-3">
              {testimonials.slice(0, 2).map((t, i) => (
                <div key={i} className="bg-[#f3f5f8] rounded-2xl p-4">
                  <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                  <p className="text-xs font-bold text-slate-900 mt-2">— {t.author}</p>
                </div>
              ))}
            </div>
          </div>

          <div id="faq" className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-7 space-y-3">
            <h3 className="text-lg font-extrabold">FAQ Singkat</h3>
            {faqs.map((item, i) => (
              <details key={i} className="group border border-slate-200 rounded-2xl overflow-hidden">
                <summary className="flex items-center justify-between gap-2 cursor-pointer list-none px-4 py-3 text-xs sm:text-sm font-semibold hover:bg-slate-50">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 shrink-0 text-slate-400 transition group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-3 pt-2 text-xs text-slate-600 border-t border-slate-100 leading-relaxed">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Bento CTA */}
        <section id="kontak" className="max-w-6xl mx-auto px-4 pt-4 pb-12">
          <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">{ctaHeading}</h2>
              <p className="text-sm text-slate-300">{lead.address || data.footerNote}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl text-sm font-bold ${theme.btn}`}
              >
                <MessageCircle className="w-4 h-4" /> {ctaLabel}
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl text-sm font-semibold bg-white/10 hover:bg-white/15 border border-white/15"
              >
                <Navigation className="w-4 h-4" /> Peta
              </a>
            </div>
          </div>
        </section>

        {WatermarkAndBanner}
      </div>
    );
  }

  // =========================================================================
  // DESAIN 6: SWISS MINIMAL (Brutalist Typographic Grid, Hard Borders, Mono)
  // =========================================================================
  if (layout === "swiss_minimal") {
    return (
      <div
        className="min-h-screen bg-[#ffffff] text-black relative overflow-x-hidden pb-24"
        style={{ fontFamily: '"Inter", -apple-system, sans-serif' }}
      >
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;900&family=Space+Mono:wght@400;700&display=swap"
        />

        {/* Hard Border Navbar */}
        <header className="sticky top-0 z-30 bg-white border-b-2 border-black">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <span className="font-black uppercase tracking-tighter text-lg sm:text-xl truncate">
              {lead.businessName}
            </span>
            <div className="flex items-center gap-6">
              <span
                className="hidden md:inline text-[11px] uppercase tracking-widest text-neutral-500"
                style={{ fontFamily: '"Space Mono", monospace' }}
              >
                {lead.category || "BISNIS LOKAL"}
              </span>
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 transition"
              >
                {ctaLabel} →
              </a>
            </div>
          </div>
        </header>

        {/* Swiss Hero */}
        <section className="max-w-7xl mx-auto grid lg:grid-cols-12 border-b-2 border-black">
          <div className="lg:col-span-8 p-6 sm:p-12 lg:border-r-2 border-black flex flex-col justify-between gap-10">
            <p
              className={`text-xs font-bold uppercase tracking-[0.2em] ${theme.accentText}`}
              style={{ fontFamily: '"Space Mono", monospace' }}
            >
              [ {rating} / 5.0 — {reviews} ULASAN ]
            </p>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black uppercase tracking-tighter leading-[0.95]">
              {data.heroTitle}
            </h1>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <p className="text-sm sm:text-base text-neutral-700 max-w-md leading-relaxed">
                {data.heroSubtitle}
              </p>
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`shrink-0 px-7 py-4 text-xs font-black uppercase tracking-widest transition ${theme.btn}`}
              >
                {ctaLabel}
              </a>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col">
            <div className="aspect-[4/3] lg:flex-1 bg-neutral-100 overflow-hidden border-t-2 lg:border-t-0 border-black">
              <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 bg-neutral-100 border-t-2 border-black text-xs font-bold uppercase tracking-wide flex justify-between">
              <span>{data.tagline}</span>
              <span style={{ fontFamily: '"Space Mono", monospace' }}>01</span>
            </div>
          </div>
        </section>

        {/* Highlights Strip */}
        <section className="max-w-7xl mx-auto grid md:grid-cols-3 border-b-2 border-black">
          {data.highlights.slice(0, 3).map((h, i) => (
            <div
              key={i}
              className={`p-6 flex items-baseline gap-4 ${i < 2 ? "border-b-2 md:border-b-0 md:border-r-2 border-black" : ""}`}
            >
              <span
                className={`text-sm font-bold ${theme.accentText}`}
                style={{ fontFamily: '"Space Mono", monospace' }}
              >
                0{i + 1}
              </span>
              <p className="text-sm font-bold uppercase tracking-tight">{h}</p>
            </div>
          ))}
        </section>

        {/* Table-Style Services */}
        <section id="layanan" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter mb-10">
            {servicesTitle}
          </h2>
          <div className="border-t-2 border-black">
            {data.services.map((srv, idx) => (
              <div
                key={idx}
                className="grid md:grid-cols-12 gap-6 py-7 border-b-2 border-black items-center"
              >
                <div
                  className="md:col-span-1 text-sm font-bold text-neutral-400"
                  style={{ fontFamily: '"Space Mono", monospace' }}
                >
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="md:col-span-3 aspect-[16/10] bg-neutral-100 overflow-hidden border border-black">
                  <img
                    src={photos.services[idx % photos.services.length]}
                    alt={srv.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-6 space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight">{srv.name}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{srv.desc}</p>
                </div>
                <div className="md:col-span-2 flex md:flex-col md:items-end justify-between gap-2">
                  {srv.priceHint && (
                    <span
                      className="text-xs font-bold px-2.5 py-1 border border-black"
                      style={{ fontFamily: '"Space Mono", monospace' }}
                    >
                      {srv.priceHint}
                    </span>
                  )}
                  <a
                    href={businessWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-xs font-black uppercase underline underline-offset-4 ${theme.accentText}`}
                  >
                    Pesan →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* About & Quotes Split */}
        <section id="tentang" className="max-w-7xl mx-auto border-y-2 border-black grid lg:grid-cols-12">
          <div className="lg:col-span-6 p-6 sm:p-12 lg:border-r-2 border-black space-y-5">
            <h2 className="text-2xl sm:text-4xl font-black uppercase tracking-tight">{data.aboutTitle}</h2>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">{data.aboutText}</p>
          </div>
          <div className="lg:col-span-6 divide-y-2 divide-black border-t-2 lg:border-t-0 border-black">
            {testimonials.slice(0, 2).map((t, i) => (
              <div key={i} className="p-6 sm:p-10">
                <p className="text-base sm:text-lg font-bold leading-snug">&ldquo;{t.quote}&rdquo;</p>
                <p
                  className="text-xs uppercase mt-4 text-neutral-500"
                  style={{ fontFamily: '"Space Mono", monospace' }}
                >
                  — {t.author}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
          <h2 className="text-2xl font-black uppercase tracking-tight mb-6">FAQ</h2>
          <div className="border-t-2 border-black">
            {faqs.map((item, i) => (
              <details key={i} className="border-b-2 border-black">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none py-4 text-sm sm:text-base font-bold uppercase tracking-tight">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 shrink-0" />
                </summary>
                <p className="pb-5 text-sm text-neutral-700 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Contact Footer */}
        <section id="kontak" className={`${theme.accentBg} text-white border-t-2 border-black`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2 max-w-2xl">
              <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter">{ctaHeading}</h2>
              <p className="text-sm opacity-90">{lead.address} {data.openingHours ? `• ${data.openingHours}` : ""}</p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-4 bg-black text-white text-xs font-black uppercase tracking-widest hover:bg-neutral-900"
              >
                {ctaLabel} →
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-4 bg-white text-black text-xs font-black uppercase tracking-widest"
              >
                Google Maps
              </a>
            </div>
          </div>
        </section>

        {WatermarkAndBanner}
      </div>
    );
  }

  // =========================================================================
  // DESAIN 7: DARK PRESTIGE (Full Dark Studio, Glassmorphism, Glowing Accents)
  // =========================================================================
  if (layout === "dark_prestige") {
    return (
      <div
        className="min-h-screen bg-[#09090b] text-zinc-100 relative overflow-x-hidden pb-24"
        style={{ fontFamily: '"Space Grotesk", "Plus Jakarta Sans", sans-serif' }}
      >
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />

        {/* Glass Dark Navbar */}
        <header className="sticky top-0 z-30 bg-[#09090b]/80 backdrop-blur-xl border-b border-zinc-800/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <span className="font-bold text-base sm:text-lg tracking-tight text-white truncate">
              {lead.businessName}
            </span>
            <div className="flex items-center gap-5">
              <a href="#layanan" className="hidden sm:inline text-xs font-medium text-zinc-400 hover:text-white">Layanan</a>
              <a href="#tentang" className="hidden sm:inline text-xs font-medium text-zinc-400 hover:text-white">Tentang</a>
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-4 py-2 rounded-full text-xs font-bold ${theme.btn}`}
              >
                {ctaLabel}
              </a>
            </div>
          </div>
        </header>

        {/* Centered Dark Studio Hero */}
        <section className="relative pt-16 pb-12 px-4 sm:px-6 text-center overflow-hidden">
          <div className={`pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] rounded-full blur-3xl opacity-20 ${theme.accentBg}`} />
          <div className="relative max-w-4xl mx-auto space-y-6">
            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold ${theme.darkSoft}`}>
              <Award className="w-3.5 h-3.5" /> {rating}/5.0 • {reviews}+ Ulasan Terverifikasi
            </span>
            <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.06] text-white">
              {data.heroTitle}
            </h1>
            <p className="text-base text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              {data.heroSubtitle}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-sm font-bold shadow-lg ${theme.btn}`}
              >
                <MessageCircle className="w-4 h-4" /> {ctaLabel}
              </a>
              <a
                href="#layanan"
                className="px-7 py-3.5 rounded-full text-sm font-semibold border border-zinc-700 text-zinc-200 hover:bg-zinc-900 transition"
              >
                Lihat Paket & Layanan
              </a>
            </div>
          </div>
          <div className="relative max-w-5xl mx-auto mt-12 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl aspect-[16/8] bg-zinc-900">
            <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover opacity-90" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-transparent to-transparent" />
          </div>
        </section>

        {/* Dark Highlights */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 grid md:grid-cols-3 gap-4">
          {data.highlights.slice(0, 3).map((item, i) => (
            <div key={i} className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 flex items-start gap-3">
              <ShieldCheck className={`w-5 h-5 shrink-0 mt-0.5 ${theme.darkAccent}`} />
              <p className="text-sm text-zinc-200 font-medium">{item}</p>
            </div>
          ))}
        </section>

        {/* Dark Glass Services */}
        <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <p className={`text-xs font-bold uppercase tracking-widest ${theme.darkAccent}`}>{data.tagline}</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">{servicesTitle}</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {data.services.map((srv, idx) => (
              <div
                key={idx}
                className="group rounded-3xl bg-zinc-900/60 border border-zinc-800 hover:border-zinc-600 overflow-hidden transition flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-zinc-800 relative">
                  <img
                    src={photos.services[idx % photos.services.length]}
                    alt={srv.name}
                    className="w-full h-full object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition duration-500"
                  />
                  {srv.priceHint && (
                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/80 backdrop-blur border border-white/15 text-white text-xs font-bold">
                      {srv.priceHint}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold text-white">{srv.name}</h3>
                    <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed">{srv.desc}</p>
                  </div>
                  <a
                    href={businessWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 text-xs font-bold ${theme.darkAccent} hover:underline`}
                  >
                    Konsultasi via WhatsApp <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Dark About & Testimonials */}
        <section id="tentang" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-3xl font-bold text-white">{data.aboutTitle}</h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">{data.aboutText}</p>
            <div className="space-y-3 pt-2">
              {testimonials.slice(0, 2).map((t, i) => (
                <div key={i} className="rounded-2xl bg-zinc-900 border border-zinc-800 p-5">
                  <p className="text-sm text-zinc-300">&ldquo;{t.quote}&rdquo;</p>
                  <p className={`text-xs font-bold mt-2 ${theme.darkAccent}`}>— {t.author}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-zinc-800 bg-zinc-900">
              <img src={photos.about} alt={lead.businessName} className="w-full h-full object-cover opacity-90" />
            </div>
          </div>
        </section>

        {/* Dark FAQ */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-3">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-white mb-6">Pertanyaan Umum</h2>
          {faqs.map((item, i) => (
            <details key={i} className="rounded-2xl bg-zinc-900/70 border border-zinc-800 overflow-hidden">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 text-sm font-semibold text-zinc-100">
                <span>{item.q}</span>
                <ChevronDown className="w-4 h-4 shrink-0 text-zinc-500" />
              </summary>
              <div className="px-5 pb-4 pt-2 text-sm text-zinc-400 border-t border-zinc-800">{item.a}</div>
            </details>
          ))}
        </section>

        {/* Dark Glowing CTA */}
        <section id="kontak" className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
          <div className={`rounded-3xl p-8 sm:p-12 border bg-gradient-to-br ${theme.gradient} ${theme.darkBorder} text-center space-y-5`}>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">{ctaHeading}</h2>
            <p className="text-sm text-zinc-300 max-w-xl mx-auto">{lead.address || data.footerNote}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold ${theme.btn}`}
              >
                <MessageCircle className="w-4 h-4" /> {ctaLabel}
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold bg-white/10 border border-white/20 text-white"
              >
                <Navigation className="w-4 h-4" /> Google Maps
              </a>
            </div>
          </div>
        </section>

        {WatermarkAndBanner}
      </div>
    );
  }

  // =========================================================================
  // DESAIN 8: MAGAZINE STORY (Editorial Masthead, Sticky Left Story, Serif)
  // =========================================================================
  if (layout === "magazine_story") {
    return (
      <div
        className="min-h-screen bg-[#f9f7f2] text-stone-900 relative overflow-x-hidden pb-24"
        style={{ fontFamily: '"DM Sans", sans-serif' }}
      >
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
        />

        {/* Classic Magazine Masthead */}
        <header className="border-b border-stone-300 bg-[#f9f7f2]/95 sticky top-0 z-30 backdrop-blur">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
            <span className="hidden sm:inline text-[11px] uppercase tracking-[0.2em] text-stone-500">
              {lead.category || "Profil Usaha"}
            </span>
            <span
              className="text-xl sm:text-2xl font-bold tracking-tight text-center truncate"
              style={{ fontFamily: '"Fraunces", Georgia, serif' }}
            >
              {lead.businessName}
            </span>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`shrink-0 px-4 py-1.5 rounded-full text-xs font-bold ${theme.btn}`}
            >
              {ctaLabel}
            </a>
          </div>
        </header>

        {/* Editorial Headline + Full Photo */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-10 text-center space-y-5">
          <p className={`text-xs font-bold uppercase tracking-[0.25em] ${theme.accentText}`}>
            {data.tagline} • ★ {rating} ({reviews} ulasan)
          </p>
          <h1
            className="text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight"
            style={{ fontFamily: '"Fraunces", Georgia, serif' }}
          >
            {data.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-stone-600 max-w-2xl mx-auto leading-relaxed">
            {data.heroSubtitle}
          </p>
          <div className="pt-4">
            <div className="aspect-[16/9] overflow-hidden rounded-sm border border-stone-300 bg-stone-200">
              <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
            </div>
          </div>
        </section>

        {/* Two-Column Sticky Editorial Body */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-12 gap-12 border-t border-stone-300">
          <aside id="tentang" className="lg:col-span-4 space-y-6 lg:sticky lg:top-24 self-start">
            <div className="space-y-3">
              <p className={`text-xs font-bold uppercase tracking-[0.2em] ${theme.accentText}`}>Cerita Kami</p>
              <h2 className="text-2xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
                {data.aboutTitle}
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">{data.aboutText}</p>
            </div>
            <div className="border-t border-stone-300 pt-5 space-y-2.5">
              {data.highlights.slice(0, 3).map((item, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm font-medium text-stone-800">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${theme.accentText}`} />
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold ${theme.btn}`}
            >
              <MessageCircle className="w-4 h-4" /> {ctaLabel}
            </a>
          </aside>

          <div id="layanan" className="lg:col-span-8 space-y-10">
            <h2 className="text-3xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
              {servicesTitle}
            </h2>
            <div className="space-y-8 divide-y divide-stone-300">
              {data.services.map((srv, idx) => (
                <article key={idx} className="pt-8 first:pt-0 grid sm:grid-cols-12 gap-6 items-center">
                  <div className="sm:col-span-5 aspect-[4/3] overflow-hidden bg-stone-200 border border-stone-300">
                    <img
                      src={photos.services[idx % photos.services.length]}
                      alt={srv.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7 space-y-2">
                    {srv.priceHint && (
                      <p className={`text-xs font-bold uppercase tracking-wider ${theme.accentText}`}>
                        {srv.priceHint}
                      </p>
                    )}
                    <h3 className="text-2xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
                      {srv.name}
                    </h3>
                    <p className="text-sm text-stone-600 leading-relaxed">{srv.desc}</p>
                    <a
                      href={businessWaLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-stone-900 underline underline-offset-4 pt-1"
                    >
                      Tanyakan ketersediaan →
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Pull Quotes */}
            <div className="border-t border-stone-300 pt-10 grid sm:grid-cols-2 gap-6">
              {testimonials.slice(0, 2).map((t, i) => (
                <blockquote key={i} className={`border-l-2 pl-5 ${theme.accentBorder}`}>
                  <p
                    className="text-base italic text-stone-800 leading-relaxed"
                    style={{ fontFamily: '"Fraunces", Georgia, serif' }}
                  >
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="text-xs font-bold text-stone-500 mt-2 uppercase tracking-wider">
                    — {t.author}
                  </footer>
                </blockquote>
              ))}
            </div>

            {/* FAQ */}
            <div id="faq" className="border-t border-stone-300 pt-10 space-y-3">
              <h3 className="text-xl font-bold mb-4" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
                Pertanyaan yang Sering Diajukan
              </h3>
              {faqs.map((item, i) => (
                <details key={i} className="border-b border-stone-300 pb-3">
                  <summary className="cursor-pointer font-semibold text-sm flex justify-between items-center list-none py-2">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-stone-500" />
                  </summary>
                  <p className="text-sm text-stone-600 pt-1 leading-relaxed">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Simple Classic Footer CTA */}
        <section id="kontak" className="border-t border-stone-300 bg-stone-900 text-stone-100 mt-8">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 text-center space-y-4">
            <h2 className="text-3xl sm:text-4xl font-bold" style={{ fontFamily: '"Fraunces", Georgia, serif' }}>
              {ctaHeading}
            </h2>
            <p className="text-sm text-stone-300">{lead.address} {data.openingHours ? `• ${data.openingHours}` : ""}</p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-7 py-3 rounded-full text-sm font-bold ${theme.btn}`}
              >
                {ctaLabel}
              </a>
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-full text-sm font-semibold border border-stone-600 hover:bg-stone-800"
              >
                Lihat di Google Maps
              </a>
            </div>
          </div>
        </section>

        {WatermarkAndBanner}
      </div>
    );
  }

  // =========================================================================
  // DESAIN 1–4: MODERN SPLIT, EDITORIAL LUXURY, BOLD VISUAL, WARM LOCAL
  // (Sekarang seluruh bagian bawah hero juga ikut berbeda per desain!)
  // =========================================================================
  const isLuxury = layout === "editorial_luxury";
  const isWarm = layout === "warm_local";
  const isBold = layout === "bold_visual";

  const pageBg = isWarm ? "bg-[#faf6f0]" : isLuxury ? "bg-[#fcfbf9]" : "bg-white";
  const surfaceBg = isWarm
    ? "bg-[#f2ebe0] border-[#e4d9c8]"
    : isLuxury
    ? "bg-stone-100/70 border-stone-300"
    : isBold
    ? "bg-slate-950 text-white border-slate-800"
    : "bg-slate-50 border-slate-200";
  const cardRadius = isLuxury
    ? "rounded-none"
    : isWarm
    ? "rounded-[2rem]"
    : isBold
    ? "rounded-2xl"
    : "rounded-2xl";
  const btnRadius = isLuxury
    ? "rounded-none"
    : isWarm
    ? "rounded-full"
    : "rounded-xl";
  const headingStyle = isLuxury
    ? { fontFamily: '"Playfair Display", Georgia, serif' }
    : isWarm
    ? { fontFamily: '"Fraunces", Georgia, serif' }
    : isBold
    ? { fontFamily: '"Space Grotesk", sans-serif' }
    : undefined;

  return (
    <div
      className={`min-h-screen ${pageBg} text-slate-900 relative overflow-x-hidden pb-24`}
      style={{
        fontFamily: isWarm
          ? '"Nunito", "Plus Jakarta Sans", sans-serif'
          : isBold
          ? '"Space Grotesk", "Plus Jakarta Sans", sans-serif'
          : '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Nunito:wght@400;600;700;800&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
      />

      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-30 ${
          isBold
            ? "bg-slate-950/95 text-white border-b border-slate-800"
            : `${pageBg}/90 backdrop-blur-md border-b ${isLuxury ? "border-stone-300" : isWarm ? "border-[#e4d9c8]" : "border-slate-200/80"}`
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`font-extrabold text-base sm:text-lg tracking-tight truncate ${isBold ? "text-white" : "text-slate-900"}`}
              style={headingStyle}
            >
              {lead.businessName}
            </span>
            {lead.category && !isLuxury && (
              <span
                className={`hidden md:inline-block shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  isBold ? "bg-white/10 text-slate-200" : "bg-slate-100 text-slate-600"
                }`}
              >
                {lead.category}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a href="#layanan" className={`hidden sm:inline text-xs font-semibold ${isBold ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>
              Layanan
            </a>
            <a href="#tentang" className={`hidden sm:inline text-xs font-semibold ${isBold ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>
              Tentang
            </a>
            <a href="#faq" className={`hidden md:inline text-xs font-semibold ${isBold ? "text-slate-300 hover:text-white" : "text-slate-600 hover:text-slate-900"}`}>
              FAQ
            </a>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2 ${btnRadius} text-xs sm:text-sm font-semibold transition shadow-sm ${theme.btn}`}
            >
              {ctaLabel}
            </a>
          </div>
        </div>
      </header>

      {/* HERO 1: MODERN SPLIT */}
      {layout === "modern_split" && (
        <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${theme.softBadge}`}>
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>{rating} • {reviews}+ ulasan Google</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                {data.heroTitle}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">{data.heroSubtitle}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 px-6 py-3.5 ${btnRadius} font-bold text-sm transition shadow-md ${theme.btn}`}>
                  {ctaLabel} <ArrowRight className="w-4 h-4" />
                </a>
                <a href="#layanan" className={`px-6 py-3.5 ${btnRadius} bg-white border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition`}>
                  Lihat Layanan
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-200">
                <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-5 bg-white p-4 rounded-2xl shadow-xl border border-slate-100">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-extrabold text-sm">
                  {rating}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Dinilai tinggi di Google Maps</p>
                  <p className="text-[11px] text-slate-500">{data.tagline}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HERO 2: EDITORIAL LUXURY */}
      {layout === "editorial_luxury" && (
        <section className="relative min-h-[560px] flex items-center justify-center text-white px-4 sm:px-6 py-24 overflow-hidden bg-stone-950">
          <img src={heroSrc} alt={lead.businessName} className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/55 to-stone-950/35" />
          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
            <p className={`text-xs uppercase tracking-[0.35em] font-semibold ${theme.darkAccent}`}>{data.tagline}</p>
            <h1 className="text-4xl sm:text-6xl font-bold leading-[1.08] tracking-tight" style={headingStyle}>
              {data.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-stone-200 max-w-2xl mx-auto leading-relaxed">{data.heroSubtitle}</p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`px-8 py-3.5 ${btnRadius} font-bold text-sm transition shadow-xl tracking-wider uppercase ${theme.btn}`}>
                {ctaLabel}
              </a>
              <a href="#layanan" className={`px-8 py-3.5 ${btnRadius} bg-white/10 backdrop-blur border border-white/30 text-white font-semibold text-sm hover:bg-white/20 transition uppercase tracking-wider`}>
                Daftar Layanan
              </a>
            </div>
          </div>
        </section>
      )}

      {/* HERO 3: BOLD VISUAL */}
      {layout === "bold_visual" && (
        <section className={`bg-gradient-to-br ${theme.gradient} text-white py-16 lg:py-22 px-4 sm:px-6`}>
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3 py-1 rounded-md bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
                {data.tagline}
              </span>
              <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]" style={headingStyle}>
                {data.heroTitle}
              </h1>
              <p className="text-base text-slate-300 max-w-xl leading-relaxed">{data.heroSubtitle}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-sm shadow-lg ${theme.btn}`}>
                  <MessageCircle className="w-4 h-4" /> {ctaLabel}
                </a>
                <a href="#layanan" className="px-6 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15">
                  Eksplorasi
                </a>
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15 max-w-md">
                <div>
                  <p className="text-2xl font-bold">{rating}</p>
                  <p className="text-[11px] text-slate-300 uppercase">Rating</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{reviews}+</p>
                  <p className="text-[11px] text-slate-300 uppercase">Ulasan</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{data.services.length}</p>
                  <p className="text-[11px] text-slate-300 uppercase">Layanan</p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-slate-800">
                <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HERO 4: WARM LOCAL */}
      {layout === "warm_local" && (
        <section className="py-12 lg:py-16 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center bg-[#f2ebe0] border border-[#e4d9c8] rounded-[2.5rem] p-7 sm:p-12">
            <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
              <span className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border ${theme.softBadge}`}>
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> {rating} • Dipercaya {reviews}+ pelanggan
              </span>
              <h1 className="text-3xl sm:text-5xl font-bold text-stone-900 leading-[1.12]" style={headingStyle}>
                {data.heroTitle}
              </h1>
              <p className="text-base text-stone-600 leading-relaxed">{data.heroSubtitle}</p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center gap-2 px-7 py-3.5 ${btnRadius} font-bold text-sm shadow-md ${theme.btn}`}>
                  <MessageCircle className="w-4 h-4" /> {ctaLabel}
                </a>
                <a href="#layanan" className={`px-6 py-3.5 ${btnRadius} bg-white border border-[#ddd1bc] text-stone-700 font-semibold text-sm hover:bg-stone-50`}>
                  Lihat Menu / Jasa
                </a>
              </div>
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2">
              <div className="aspect-[4/3] rounded-[2rem] overflow-hidden shadow-xl border-4 border-white bg-stone-200">
                <img src={heroSrc} alt={lead.businessName} className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* HIGHLIGHTS BAR */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div
          className={`grid sm:grid-cols-3 ${
            isLuxury
              ? "divide-y sm:divide-y-0 sm:divide-x divide-stone-300 border-y border-stone-300"
              : "gap-4"
          }`}
        >
          {data.highlights.slice(0, 3).map((item, i) => (
            <div
              key={i}
              className={
                isLuxury
                  ? "flex items-center justify-center gap-3 py-6 px-4 text-center"
                  : isBold
                  ? "flex items-start gap-3 p-5 rounded-2xl bg-slate-950 text-white"
                  : `flex items-start gap-3 p-5 ${cardRadius} border ${surfaceBg}`
              }
            >
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${isBold ? theme.darkAccent : theme.accentText}`} />
              <p className={`text-sm font-semibold ${isBold ? "text-slate-100" : "text-slate-800"}`}>{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES — BERBEDA TOTAL PER DESAIN */}
      <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className={`mb-10 ${isLuxury || isWarm ? "text-center max-w-2xl mx-auto" : "flex flex-col md:flex-row md:items-end justify-between gap-4"}`}>
          <div>
            <span className={`inline-block text-xs font-semibold px-3 py-1 ${isLuxury ? "uppercase tracking-[0.25em]" : "rounded-full border"} mb-3 ${isLuxury ? theme.accentText : theme.softBadge}`}>
              {lead.category || "Layanan & Menu"}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight" style={headingStyle}>
              {servicesTitle}
            </h2>
          </div>
          {!isLuxury && !isWarm && (
            <p className="text-xs text-slate-500 max-w-sm">
              *Foto & estimasi harga adalah ilustrasi demo dan bisa disesuaikan langsung.
            </p>
          )}
        </div>

        {/* Editorial Luxury: Daftar Menu Bernomor Bersih */}
        {isLuxury ? (
          <div className="divide-y divide-stone-300 border-y border-stone-300">
            {data.services.map((srv, idx) => (
              <div key={idx} className="py-8 grid md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-3 aspect-[4/3] overflow-hidden bg-stone-200">
                  <img src={photos.services[idx % photos.services.length]} alt={srv.name} className="w-full h-full object-cover" />
                </div>
                <div className="md:col-span-7 space-y-1.5">
                  <h3 className="text-2xl font-bold text-stone-900" style={headingStyle}>{srv.name}</h3>
                  <p className="text-sm text-stone-600 leading-relaxed">{srv.desc}</p>
                </div>
                <div className="md:col-span-2 flex md:flex-col md:items-end justify-between gap-2">
                  {srv.priceHint && <span className="text-sm font-bold text-stone-900">{srv.priceHint}</span>}
                  <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`text-xs uppercase tracking-widest font-bold ${theme.accentText} hover:underline`}>
                    Reservasi →
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid sm:grid-cols-2 ${isWarm ? "lg:grid-cols-2 gap-6" : "lg:grid-cols-3 gap-6"}`}>
            {data.services.map((srv, idx) => (
              <div
                key={idx}
                className={`group ${cardRadius} border ${
                  isWarm ? "border-[#e4d9c8] bg-white" : isBold ? "border-slate-900/15 bg-white shadow-sm" : "border-slate-200 bg-white"
                } overflow-hidden hover:shadow-xl transition flex ${isWarm ? "flex-col sm:flex-row" : "flex-col"}`}
              >
                <div className={`${isWarm ? "sm:w-44 shrink-0 aspect-[4/3] sm:aspect-auto" : "aspect-[16/10]"} bg-slate-100 overflow-hidden relative`}>
                  <img
                    src={photos.services[idx % photos.services.length]}
                    alt={srv.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  {srv.priceHint && (
                    <span className={`absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-950/85 text-white text-xs font-bold backdrop-blur`}>
                      {srv.priceHint}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {isBold && (
                      <span className={`text-xs font-black tracking-wider ${theme.accentText}`}>0{idx + 1}</span>
                    )}
                    <h3 className="text-lg font-bold text-slate-900 mb-2 mt-0.5" style={headingStyle}>
                      {srv.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{srv.desc}</p>
                  </div>
                  <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold ${theme.accentText} hover:underline`}>
                    Tanya via WhatsApp <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ABOUT & TESTIMONIALS */}
      <section id="tentang" className={`border-y py-16 px-4 sm:px-6 mt-8 ${surfaceBg}`}>
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className={`lg:col-span-5 ${isBold ? "lg:order-2" : ""}`}>
            <div className={`aspect-[4/3] ${cardRadius} overflow-hidden shadow-lg bg-slate-200`}>
              <img src={photos.about} alt={`Tentang ${lead.businessName}`} className="w-full h-full object-cover" />
            </div>
          </div>
          <div className={`lg:col-span-7 space-y-5 ${isBold ? "lg:order-1" : ""}`}>
            <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isBold ? "text-white" : "text-slate-900"}`} style={headingStyle}>
              {data.aboutTitle}
            </h2>
            <p className={`text-sm sm:text-base leading-relaxed ${isBold ? "text-slate-300" : "text-slate-600"}`}>
              {data.aboutText}
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {testimonials.slice(0, 2).map((t, i) => (
                <div key={i} className={`p-5 ${cardRadius} ${isBold ? "bg-white/5 border border-white/10" : "bg-white border border-slate-200/80 shadow-sm"}`}>
                  <Quote className={`w-4 h-4 mb-2 ${isBold ? theme.darkAccent : theme.accentText}`} />
                  <p className={`text-xs sm:text-sm leading-relaxed mb-3 ${isBold ? "text-slate-200" : "text-slate-700"}`}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <p className={`text-xs font-bold ${isBold ? "text-white" : "text-slate-900"}`}>— {t.author}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className={`text-xs font-bold uppercase tracking-widest ${theme.accentText}`}>Pertanyaan Umum</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2" style={headingStyle}>
            Yang Sering Ditanyakan
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item, i) => (
            <details key={i} className={`group ${cardRadius} border ${isWarm ? "border-[#e4d9c8]" : isLuxury ? "border-stone-300" : "border-slate-200"} bg-white overflow-hidden`}>
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 font-semibold text-sm text-slate-900 hover:bg-slate-50 transition">
                <span>{item.q}</span>
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 transition group-open:rotate-180" />
              </summary>
              <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {item.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* CONTACT CTA */}
      <section id="kontak" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className={`${cardRadius} ${isBold ? `bg-gradient-to-br ${theme.gradient}` : "bg-slate-950"} text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center`}>
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight" style={headingStyle}>
              {ctaHeading}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">{data.footerNote}</p>
            <div className="space-y-2.5 text-sm text-slate-200 pt-2">
              {lead.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className={`w-4 h-4 shrink-0 mt-1 ${theme.darkAccent}`} />
                  <span>{lead.address}</span>
                </div>
              )}
              {data.openingHours && (
                <div className="flex items-center gap-2.5">
                  <Clock className={`w-4 h-4 shrink-0 ${theme.darkAccent}`} />
                  <span>{data.openingHours}</span>
                </div>
              )}
              {lead.phoneRaw && (
                <div className="flex items-center gap-2.5">
                  <Phone className={`w-4 h-4 shrink-0 ${theme.darkAccent}`} />
                  <span>{lead.phoneRaw}</span>
                </div>
              )}
            </div>
          </div>
          <div className="md:col-span-5 flex flex-col gap-3 md:items-end">
            <a href={businessWaLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 ${btnRadius} font-bold text-sm transition shadow-xl ${theme.btn}`}>
              <MessageCircle className="w-5 h-5" /> {ctaLabel}
            </a>
            <a href={mapsLink} target="_blank" rel="noopener noreferrer" className={`inline-flex items-center justify-center gap-2 w-full md:w-auto px-7 py-3 ${btnRadius} bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs transition`}>
              <Navigation className="w-4 h-4" /> Buka di Google Maps
            </a>
          </div>
        </div>
      </section>

      {WatermarkAndBanner}
    </div>
  );
}
