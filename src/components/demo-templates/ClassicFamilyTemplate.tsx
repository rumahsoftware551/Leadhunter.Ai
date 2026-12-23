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

export function ClassicFamilyTemplate(props: DemoTemplateProps) {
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

      <WatermarkBanner
        businessName={lead.businessName}
        agencyShort={agencyShort}
        agencyName={agencyName}
        activateWaLink={activateWaLink}
      />
    </div>
  );
}
