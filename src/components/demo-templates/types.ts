import type { Lead, LayoutStyle, WebsitePrototypeData } from "@/db/schema";

export const THEME_MAP = {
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

export type ThemeConfig = (typeof THEME_MAP)[keyof typeof THEME_MAP];

export interface IndustryPhotos {
  hero: string;
  about: string;
  services: string[];
}

export interface DemoTemplateProps {
  lead: Lead;
  data: WebsitePrototypeData;
  theme: ThemeConfig;
  photos: IndustryPhotos;
  heroSrc: string;
  layout: LayoutStyle;
  rating: number;
  reviews: number;
  ctaLabel: string;
  servicesTitle: string;
  ctaHeading: string;
  testimonials: Array<{ author: string; quote: string }>;
  faqs: Array<{ q: string; a: string }>;
  businessWaLink: string;
  mapsLink: string;
  agencyShort: string;
  agencyName: string;
  activateWaLink: string;
}
