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

export function BentoGridTemplate(props: DemoTemplateProps) {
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
