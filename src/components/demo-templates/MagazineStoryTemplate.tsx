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

export function MagazineStoryTemplate(props: DemoTemplateProps) {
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
