import { notFound } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { leads } from "@/db/schema";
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
} from "lucide-react";

export const dynamic = "force-dynamic";

const THEME_MAP = {
  emerald: {
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    softBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentText: "text-emerald-600",
    darkAccent: "text-emerald-400",
    gradient: "from-emerald-950 via-teal-900 to-slate-900",
    softBg: "bg-emerald-50/40",
  },
  teal: {
    btn: "bg-teal-600 hover:bg-teal-700 text-white",
    softBadge: "bg-teal-50 text-teal-800 border-teal-200",
    accentText: "text-teal-600",
    darkAccent: "text-teal-300",
    gradient: "from-slate-950 via-teal-950 to-slate-900",
    softBg: "bg-teal-50/40",
  },
  blue: {
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    softBadge: "bg-blue-50 text-blue-700 border-blue-200",
    accentText: "text-blue-600",
    darkAccent: "text-blue-400",
    gradient: "from-slate-950 via-blue-950 to-slate-900",
    softBg: "bg-blue-50/40",
  },
  amber: {
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    softBadge: "bg-amber-50 text-amber-800 border-amber-200",
    accentText: "text-amber-600",
    darkAccent: "text-amber-400",
    gradient: "from-stone-950 via-amber-950 to-stone-900",
    softBg: "bg-amber-50/50",
  },
  orange: {
    btn: "bg-orange-600 hover:bg-orange-700 text-white",
    softBadge: "bg-orange-50 text-orange-800 border-orange-200",
    accentText: "text-orange-600",
    darkAccent: "text-orange-400",
    gradient: "from-stone-950 via-orange-950 to-stone-900",
    softBg: "bg-orange-50/50",
  },
  rose: {
    btn: "bg-rose-600 hover:bg-rose-700 text-white",
    softBadge: "bg-rose-50 text-rose-700 border-rose-200",
    accentText: "text-rose-600",
    darkAccent: "text-rose-400",
    gradient: "from-rose-950 via-pink-950 to-slate-900",
    softBg: "bg-rose-50/40",
  },
  indigo: {
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    softBadge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentText: "text-indigo-600",
    darkAccent: "text-indigo-400",
    gradient: "from-indigo-950 via-slate-900 to-slate-950",
    softBg: "bg-indigo-50/40",
  },
  slate: {
    btn: "bg-slate-900 hover:bg-slate-800 text-white",
    softBadge: "bg-slate-100 text-slate-800 border-slate-300",
    accentText: "text-slate-800",
    darkAccent: "text-amber-400",
    gradient: "from-zinc-950 via-slate-900 to-zinc-900",
    softBg: "bg-slate-100/60",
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
  const layout = data.layoutStyle || "modern_split";

  const isLuxury = layout === "editorial_luxury";
  const isWarm = layout === "warm_local";
  const isBold = layout === "bold_visual";

  const pageBg = isWarm ? "bg-[#faf8f4]" : "bg-white";
  const surfaceBg = isWarm
    ? "bg-[#f2ede4] border-[#e6dfd1]"
    : isLuxury
    ? "bg-stone-50 border-stone-200"
    : "bg-slate-50 border-slate-200";
  const cardRadius = isLuxury
    ? "rounded-none"
    : isWarm
    ? "rounded-3xl"
    : "rounded-2xl";
  const btnRadius = isLuxury
    ? "rounded-none"
    : isWarm
    ? "rounded-full"
    : "rounded-xl";
  const headingStyle = isLuxury
    ? { fontFamily: '"Playfair Display", Georgia, serif' }
    : undefined;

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

  return (
    <div
      className={`min-h-screen ${pageBg} text-slate-900 relative overflow-x-hidden pb-24`}
      style={{ fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      {/* Google Fonts pairing */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      />

      {/* WATERMARK DIAGONAL RSN */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none opacity-[0.05] flex flex-wrap items-center justify-center gap-24 -rotate-12 scale-125"
      >
        {Array.from({ length: 12 }).map((_, idx) => (
          <span
            key={idx}
            className="text-3xl md:text-4xl font-black tracking-widest text-slate-900 whitespace-nowrap"
          >
            PROTOTYPE DEMO • {agencyShort}
          </span>
        ))}
      </div>

      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-30 ${pageBg}/90 backdrop-blur-md border-b border-slate-200/80`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 truncate"
              style={headingStyle}
            >
              {lead.businessName}
            </span>
            {lead.category && (
              <span className="hidden md:inline-block shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                {lead.category}
              </span>
            )}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <a
              href="#layanan"
              className="hidden sm:inline text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Layanan
            </a>
            <a
              href="#tentang"
              className="hidden sm:inline text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Tentang
            </a>
            <a
              href="#faq"
              className="hidden md:inline text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              FAQ
            </a>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2 ${btnRadius} text-xs sm:text-sm font-semibold transition shadow-sm ${theme.btn}`}
            >
              {data.ctaText || "Hubungi Kami"}
            </a>
          </div>
        </div>
      </header>

      {/* ==================== HERO 1: MODERN SPLIT ==================== */}
      {layout === "modern_split" && (
        <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${theme.softBadge}`}
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>
                  {lead.rating ?? "4.8"} • {lead.reviewCount || 25}+ ulasan Google
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
                {data.heroTitle}
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                {data.heroSubtitle}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={businessWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-6 py-3.5 ${btnRadius} font-bold text-sm transition shadow-md ${theme.btn}`}
                >
                  {data.ctaText} <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#layanan"
                  className={`px-6 py-3.5 ${btnRadius} bg-white border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition`}
                >
                  Lihat Layanan
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 relative">
              <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-200">
                <img
                  src={heroSrc}
                  alt={lead.businessName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:flex items-center gap-3 absolute -bottom-5 -left-5 bg-white p-4 rounded-2xl shadow-xl border border-slate-100">
                <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-extrabold text-sm">
                  {lead.rating ?? "4.8"}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">
                    Dinilai tinggi di Google Maps
                  </p>
                  <p className="text-[11px] text-slate-500">{data.tagline}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== HERO 2: EDITORIAL LUXURY ==================== */}
      {layout === "editorial_luxury" && (
        <section className="relative min-h-[560px] flex items-center justify-center text-white px-4 sm:px-6 py-24 overflow-hidden bg-stone-950">
          <img
            src={heroSrc}
            alt={lead.businessName}
            className="absolute inset-0 w-full h-full object-cover opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/55 to-stone-950/35" />
          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
            <p
              className={`text-xs uppercase tracking-[0.3em] font-semibold ${theme.darkAccent}`}
            >
              {data.tagline}
            </p>
            <h1
              className="text-4xl sm:text-6xl font-bold leading-[1.1] tracking-tight"
              style={headingStyle}
            >
              {data.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-stone-200 max-w-2xl mx-auto leading-relaxed">
              {data.heroSubtitle}
            </p>
            <div className="pt-3 flex flex-wrap justify-center gap-3">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-8 py-3.5 ${btnRadius} font-bold text-sm transition shadow-xl tracking-wide ${theme.btn}`}
              >
                {data.ctaText}
              </a>
              <a
                href="#layanan"
                className={`px-8 py-3.5 ${btnRadius} bg-white/10 backdrop-blur border border-white/30 text-white font-semibold text-sm hover:bg-white/20 transition`}
              >
                Lihat Daftar Layanan
              </a>
            </div>
            <div className="pt-4 inline-flex items-center gap-2 text-xs text-stone-300 tracking-wide">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>
                {lead.rating ?? "4.8"}/5.0 dari {lead.reviewCount || 25}+ ulasan pelanggan
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== HERO 3: BOLD VISUAL ==================== */}
      {layout === "bold_visual" && (
        <section
          className={`bg-gradient-to-br ${theme.gradient} text-white py-16 lg:py-20 px-4 sm:px-6`}
        >
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3 py-1 rounded-md bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
                {data.tagline}
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
                {data.heroTitle}
              </h1>
              <p className="text-base text-slate-300 max-w-xl leading-relaxed">
                {data.heroSubtitle}
              </p>
              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-white/15">
                <div>
                  <p className={`text-2xl font-black ${theme.darkAccent}`}>
                    {lead.rating ?? "4.8"}★
                  </p>
                  <p className="text-[11px] text-slate-400">Rating Google</p>
                </div>
                <div>
                  <p className={`text-2xl font-black ${theme.darkAccent}`}>
                    {lead.reviewCount || 30}+
                  </p>
                  <p className="text-[11px] text-slate-400">Ulasan Asli</p>
                </div>
                <div>
                  <p className={`text-2xl font-black ${theme.darkAccent}`}>
                    WA
                  </p>
                  <p className="text-[11px] text-slate-400">Respon Cepat</p>
                </div>
              </div>
              <div className="pt-2">
                <a
                  href={businessWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-7 py-3.5 ${btnRadius} font-bold text-sm transition shadow-lg ${theme.btn}`}
                >
                  <MessageCircle className="w-4 h-4" /> {data.ctaText}
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              <div className="col-span-2 aspect-[16/10] rounded-2xl overflow-hidden border border-white/15 bg-slate-800">
                <img
                  src={heroSrc}
                  alt={lead.businessName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-2xl overflow-hidden border border-white/15 bg-slate-800">
                <img
                  src={photos.services[0]}
                  alt="Layanan 1"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-2xl overflow-hidden border border-white/15 bg-slate-800">
                <img
                  src={photos.services[1]}
                  alt="Layanan 2"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== HERO 4: WARM LOCAL ==================== */}
      {layout === "warm_local" && (
        <section className="py-12 lg:py-16 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border text-xs font-semibold ${theme.softBadge}`}
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                {data.tagline} • {lead.rating ?? "4.8"}★ ({lead.reviewCount || 20}+ ulasan)
              </span>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 leading-[1.15]">
                {data.heroTitle}
              </h1>
              <p className="text-base text-stone-600 leading-relaxed max-w-2xl mx-auto">
                {data.heroSubtitle}
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <a
                  href={businessWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-bold text-sm transition shadow-md ${theme.btn}`}
                >
                  <MessageCircle className="w-4 h-4" /> {data.ctaText}
                </a>
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-stone-300 text-stone-700 font-semibold text-sm hover:bg-stone-100 transition"
                >
                  <Navigation className="w-4 h-4" /> Petunjuk Arah
                </a>
              </div>
            </div>

            <div className="aspect-[21/9] rounded-[2rem] overflow-hidden shadow-xl border-4 border-white bg-stone-200">
              <img
                src={heroSrc}
                alt={lead.businessName}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* HIGHLIGHTS BAR */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div
          className={`grid sm:grid-cols-3 ${
            isLuxury ? "divide-y sm:divide-y-0 sm:divide-x divide-stone-300 border-y border-stone-300" : "gap-4"
          }`}
        >
          {data.highlights.slice(0, 3).map((item, i) => (
            <div
              key={i}
              className={
                isLuxury
                  ? "flex items-center gap-3 py-5 px-4 sm:px-6"
                  : `flex items-start gap-3 p-5 ${cardRadius} border ${surfaceBg}`
              }
            >
              <CheckCircle2
                className={`w-5 h-5 shrink-0 mt-0.5 ${theme.accentText}`}
              />
              <p className="text-sm font-semibold text-slate-800">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border mb-3 ${theme.softBadge}`}
            >
              {lead.category || "Layanan & Menu"}
            </span>
            <h2
              className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight"
              style={headingStyle}
            >
              {data.servicesHeading || `Layanan dari ${lead.businessName}`}
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-sm">
            *Foto & estimasi harga adalah ilustrasi demo dan bisa disesuaikan langsung dengan katalog asli.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.services.map((srv, idx) => {
            const imgUrl = photos.services[idx % photos.services.length];
            return (
              <div
                key={idx}
                className={`group ${cardRadius} border ${
                  isWarm ? "border-[#e6dfd1]" : "border-slate-200"
                } overflow-hidden bg-white hover:shadow-xl transition flex flex-col`}
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                  <img
                    src={imgUrl}
                    alt={srv.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  {srv.priceHint && (
                    <span
                      className={`absolute bottom-3 right-3 px-3 py-1 ${
                        isLuxury ? "rounded-none" : "rounded-full"
                      } bg-slate-950/85 text-white text-xs font-bold backdrop-blur`}
                    >
                      {srv.priceHint}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      className="text-lg font-bold text-slate-900 mb-2"
                      style={headingStyle}
                    >
                      {srv.name}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {srv.desc}
                    </p>
                  </div>
                  <a
                    href={businessWaLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold ${theme.accentText} hover:underline`}
                  >
                    Tanya via WhatsApp <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ABOUT & TESTIMONIALS */}
      <section
        id="tentang"
        className={`border-y py-16 px-4 sm:px-6 mt-8 ${surfaceBg}`}
      >
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className={`lg:col-span-5 ${isBold ? "lg:order-2" : ""}`}>
            <div
              className={`aspect-[4/3] ${cardRadius} overflow-hidden shadow-lg bg-slate-200`}
            >
              <img
                src={photos.about}
                alt={`Tentang ${lead.businessName}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div
            className={`lg:col-span-7 space-y-5 ${isBold ? "lg:order-1" : ""}`}
          >
            <h2
              className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight"
              style={headingStyle}
            >
              {data.aboutTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {data.aboutText}
            </p>

            {/* TESTIMONIALS */}
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {testimonials.slice(0, 2).map((t, i) => (
                <div
                  key={i}
                  className={`p-5 ${cardRadius} bg-white border border-slate-200/80 shadow-sm`}
                >
                  <Quote className={`w-4 h-4 mb-2 ${theme.accentText}`} />
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mb-3">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <p className="text-xs font-bold text-slate-900">
                    — {t.author}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION (Zero JS, Native <details>) */}
      <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <p className={`text-xs font-bold uppercase tracking-widest ${theme.accentText}`}>
            Pertanyaan Umum
          </p>
          <h2
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2"
            style={headingStyle}
          >
            Yang Sering Ditanyakan
          </h2>
        </div>
        <div className="space-y-3">
          {faqs.map((item, i) => (
            <details
              key={i}
              className={`group ${cardRadius} border border-slate-200 bg-white overflow-hidden`}
            >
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
        <div
          className={`${cardRadius} bg-slate-950 text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center`}
        >
          <div className="md:col-span-7 space-y-4">
            <h2
              className="text-2xl sm:text-4xl font-extrabold tracking-tight"
              style={headingStyle}
            >
              {data.ctaHeading || `Yuk ngobrol dengan ${lead.businessName}`}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {data.footerNote}
            </p>
            <div className="space-y-2.5 text-sm text-slate-200 pt-2">
              {lead.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className={`w-4 h-4 shrink-0 mt-1 ${theme.darkAccent}`}
                  />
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
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 ${btnRadius} font-bold text-sm transition shadow-xl ${theme.btn}`}
            >
              <MessageCircle className="w-5 h-5" />
              {data.ctaText}
            </a>
            <a
              href={mapsLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 w-full md:w-auto px-7 py-3 ${btnRadius} bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-xs transition`}
            >
              <Navigation className="w-4 h-4" /> Buka di Google Maps
            </a>
          </div>
        </div>
      </section>

      {/* STICKY BOTTOM BANNER WATERMARK RSN */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-slate-950 text-white border-t border-slate-800 px-4 py-3 shadow-2xl">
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
    </div>
  );
}