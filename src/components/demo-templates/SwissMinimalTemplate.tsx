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
import type { DemoTemplateProps } from "./types";
import { WatermarkBanner } from "./WatermarkBanner";

export function SwissMinimalTemplate(props: DemoTemplateProps) {
  const {
    lead,
    data,
    theme,
    photos,
    heroSrc,
    layout,
    rating,
    reviews,
    ctaLabel,
    servicesTitle,
    ctaHeading,
    testimonials,
    faqs,
    businessWaLink,
    mapsLink,
    agencyShort,
    agencyName,
    activateWaLink,
  } = props;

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

        <WatermarkBanner
          businessName={lead.businessName}
          agencyShort={agencyShort}
          agencyName={agencyName}
          activateWaLink={activateWaLink}
          dark={layout === "dark_prestige"}
        />
      </div>
    );
}
