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

export function DarkPrestigeTemplate(props: DemoTemplateProps) {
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
