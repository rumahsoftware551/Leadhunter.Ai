import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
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
} from "lucide-react";

export const dynamic = "force-dynamic";

const THEME_MAP = {
  emerald: {
    btn: "bg-emerald-600 hover:bg-emerald-700 text-white",
    softBadge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    accentText: "text-emerald-600",
    darkAccent: "text-emerald-400",
    gradient: "from-emerald-950 via-teal-900 to-slate-900",
  },
  blue: {
    btn: "bg-blue-600 hover:bg-blue-700 text-white",
    softBadge: "bg-blue-50 text-blue-700 border-blue-200",
    accentText: "text-blue-600",
    darkAccent: "text-blue-400",
    gradient: "from-slate-950 via-blue-950 to-slate-900",
  },
  amber: {
    btn: "bg-amber-600 hover:bg-amber-700 text-white",
    softBadge: "bg-amber-50 text-amber-800 border-amber-200",
    accentText: "text-amber-600",
    darkAccent: "text-amber-400",
    gradient: "from-stone-950 via-amber-950 to-stone-900",
  },
  rose: {
    btn: "bg-rose-600 hover:bg-rose-700 text-white",
    softBadge: "bg-rose-50 text-rose-700 border-rose-200",
    accentText: "text-rose-600",
    darkAccent: "text-rose-400",
    gradient: "from-rose-950 via-pink-950 to-slate-900",
  },
  indigo: {
    btn: "bg-indigo-600 hover:bg-indigo-700 text-white",
    softBadge: "bg-indigo-50 text-indigo-700 border-indigo-200",
    accentText: "text-indigo-600",
    darkAccent: "text-indigo-400",
    gradient: "from-indigo-950 via-slate-900 to-slate-950",
  },
  slate: {
    btn: "bg-slate-900 hover:bg-slate-800 text-white",
    softBadge: "bg-slate-100 text-slate-800 border-slate-300",
    accentText: "text-slate-800",
    darkAccent: "text-amber-400",
    gradient: "from-zinc-950 via-slate-900 to-zinc-900",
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

  const data = lead.prototypeJson;
  const theme = THEME_MAP[data.themeColor] || THEME_MAP.emerald;
  const photos = getPhotosForIndustry(data.industryKey);
  const heroSrc = data.heroImage || photos.hero;
  const layout = data.layoutStyle || "modern_split";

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

  const testimonials =
    data.testimonials && data.testimonials.length > 0
      ? data.testimonials
      : [
          {
            author: "Budi Santoso",
            quote: `Pelayanan di ${lead.businessName} sangat memuaskan, ramah, dan hasilnya sesuai ekspektasi.`,
          },
          {
            author: "Rina Wijaya",
            quote: `Lokasi strategis dan kualitas terjaga. Sangat direkomendasikan untuk area sekitar.`,
          },
        ];

  return (
    <div className="min-h-screen bg-white text-slate-900 relative overflow-x-hidden pb-24">
      {/* WATERMARK DIAGONAL RSN */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none opacity-[0.06] flex flex-wrap items-center justify-center gap-24 -rotate-12 scale-125"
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
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="font-extrabold text-lg tracking-tight text-slate-900">
              {lead.businessName}
            </span>
            <span className="hidden md:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
              {lead.category}
            </span>
          </div>
          <div className="flex items-center gap-5">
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
              Tentang Kami
            </a>
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition shadow-sm ${theme.btn}`}
            >
              {data.ctaText || "Hubungi Kami"}
            </a>
          </div>
        </div>
      </header>

      {/* ==================== HERO VARIANT 1: MODERN SPLIT ==================== */}
      {layout === "modern_split" && (
        <section className="bg-slate-50 border-b border-slate-200 py-14 lg:py-20 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-semibold ${theme.softBadge}`}
              >
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                <span>
                  Rating {lead.rating ?? "4.8"} • {lead.reviewCount || 25}+ Ulasan Google
                </span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.15]">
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
                  className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm transition shadow-md ${theme.btn}`}
                >
                  {data.ctaText} <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#layanan"
                  className="px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-100 transition"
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
                  <p className="text-xs font-bold text-slate-900">Terpercaya di Google Maps</p>
                  <p className="text-[11px] text-slate-500">{data.tagline}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================== HERO VARIANT 2: EDITORIAL LUXURY ==================== */}
      {layout === "editorial_luxury" && (
        <section className="relative min-h-[540px] flex items-center justify-center text-white px-4 sm:px-6 py-24 overflow-hidden bg-slate-900">
          <img
            src={heroSrc}
            alt={lead.businessName}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-950/40" />
          <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
            <p className={`text-xs uppercase tracking-[0.25em] font-bold ${theme.darkAccent}`}>
              {data.tagline}
            </p>
            <h1 className="text-4xl sm:text-6xl font-serif font-bold leading-tight">
              {data.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-2xl mx-auto leading-relaxed">
              {data.heroSubtitle}
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <a
                href={businessWaLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`px-7 py-3.5 rounded-full font-bold text-sm transition shadow-xl ${theme.btn}`}
              >
                {data.ctaText}
              </a>
              <a
                href="#layanan"
                className="px-7 py-3.5 rounded-full bg-white/10 backdrop-blur border border-white/30 text-white font-semibold text-sm hover:bg-white/20 transition"
              >
                Eksplorasi Layanan
              </a>
            </div>
            <div className="pt-4 inline-flex items-center gap-2 text-xs text-slate-300">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>
                Dinilai {lead.rating ?? "4.8"}/5.0 dari {lead.reviewCount || 25}+ ulasan pelanggan
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== HERO VARIANT 3: BOLD VISUAL ==================== */}
      {layout === "bold_visual" && (
        <section className={`bg-gradient-to-br ${theme.gradient} text-white py-16 lg:py-20 px-4 sm:px-6`}>
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-block px-3 py-1 rounded-md bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
                {data.tagline}
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                {data.heroTitle}
              </h1>
              <p className="text-base text-slate-300 max-w-xl leading-relaxed">
                {data.heroSubtitle}
              </p>
              <div className="grid grid-cols-3 gap-4 pt-2 max-w-md border-t border-white/15">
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
                  <p className={`text-2xl font-black ${theme.darkAccent}`}>100%</p>
                  <p className="text-[11px] text-slate-400">Pelayanan Ramah</p>
                </div>
              </div>
              <div className="pt-2">
                <a
                  href={businessWaLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 px-7 py-3.5 rounded-xl font-bold text-sm transition shadow-lg ${theme.btn}`}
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

      {/* HIGHLIGHTS BAR */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid sm:grid-cols-3 gap-4">
          {data.highlights.slice(0, 3).map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-5 rounded-2xl bg-slate-50 border border-slate-200/80"
            >
              <CheckCircle2 className={`w-5 h-5 shrink-0 mt-0.5 ${theme.accentText}`} />
              <p className="text-sm font-semibold text-slate-800">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES WITH DUMMY PHOTOS */}
      <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span
              className={`inline-block text-xs font-semibold px-3 py-1 rounded-full border mb-3 ${theme.softBadge}`}
            >
              Layanan & Penawaran
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Pilihan Terbaik dari {lead.businessName}
            </h2>
          </div>
          <p className="text-xs text-slate-500 max-w-sm">
            *Foto dan estimasi harga di bawah ini adalah ilustrasi demo yang dapat disesuaikan dengan katalog asli Anda.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.services.map((srv, idx) => {
            const imgUrl = photos.services[idx % photos.services.length];
            return (
              <div
                key={idx}
                className="group rounded-2xl border border-slate-200 overflow-hidden bg-white hover:shadow-xl transition flex flex-col"
              >
                <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                  <img
                    src={imgUrl}
                    alt={srv.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  {srv.priceHint && (
                    <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-slate-900/85 text-white text-xs font-bold backdrop-blur">
                      {srv.priceHint}
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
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
                    Tanya Detail Layanan <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ABOUT & PHOTO SECTION */}
      <section id="tentang" className="bg-slate-50 border-y border-slate-200 py-16 px-4 sm:px-6 mt-8">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-lg bg-slate-200">
              <img
                src={photos.about}
                alt={`Tentang ${lead.businessName}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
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
                  className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs"
                >
                  <Quote className={`w-4 h-4 mb-2 ${theme.accentText}`} />
                  <p className="text-xs text-slate-600 italic leading-relaxed mb-2">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <p className="text-xs font-bold text-slate-900">— {t.author}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section id="kontak" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Siap Berkunjung ke {lead.businessName}?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {data.footerNote}
            </p>
            <div className="space-y-2.5 text-sm text-slate-200 pt-2">
              {lead.address && (
                <div className="flex items-start gap-2.5">
                  <MapPin className={`w-4 h-4 shrink-0 mt-1 ${theme.darkAccent}`} />
                  <span>{lead.address}</span>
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
          <div className="md:col-span-5 flex md:justify-end">
            <a
              href={businessWaLink}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-2 w-full md:w-auto px-8 py-4 rounded-2xl font-bold text-sm transition shadow-xl ${theme.btn}`}
            >
              <MessageCircle className="w-5 h-5" />
              {data.ctaText}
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