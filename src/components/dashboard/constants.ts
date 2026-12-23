import type { Lead, LayoutStyle, WebsitePrototypeData } from "@/db/schema";

export interface SearchLog {
  id: number;
  keyword: string;
  location: string;
  totalFetched: number;
  newInserted: number;
  searchedAt: string;
}

export type FilterMode =
  | "all"
  | "hot"
  | "no_web"
  | "wa_valid"
  | "uncontacted"
  | "has_proto";

export type SortMode = "priority" | "rating" | "reviews" | "newest" | "name";
export type ViewMode = "table" | "cards";

export const STATUS_LABELS: Record<
  Lead["status"],
  { label: string; badge: string; dot: string }
> = {
  new: {
    label: "Baru",
    badge: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-400",
  },
  drafted: {
    label: "Draf AI",
    badge: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
  },
  contacted: {
    label: "Sudah WA",
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  replied: {
    label: "Dibalas",
    badge: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
  closed: {
    label: "Closing",
    badge: "bg-teal-600 text-white ring-teal-700",
    dot: "bg-teal-300",
  },
  ignored: {
    label: "Lewati",
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-400",
  },
};

export function getPriorityMeta(lead: Lead): {
  label: string;
  cls: string;
  score: number;
} {
  const score = lead.priorityScore || 0;
  const isHot = (!lead.websiteUrl && lead.isMobile) || score >= 70;
  if (isHot) {
    return {
      label: score > 0 ? `Hot • ${score}` : "Hot",
      cls: "bg-amber-50 text-amber-700 border-amber-200",
      score,
    };
  }
  if (score >= 40 || !lead.websiteUrl || lead.isMobile) {
    return {
      label: score > 0 ? `Warm • ${score}` : "Warm",
      cls: "bg-sky-50 text-sky-700 border-sky-200",
      score,
    };
  }
  return {
    label: score > 0 ? `Skor ${score}` : "Biasa",
    cls: "bg-slate-50 text-slate-600 border-slate-200",
    score,
  };
}

export const LAYOUT_OPTIONS: Array<{ value: LayoutStyle; label: string }> = [
  { value: "modern_split", label: "Modern Split (Bersih & Profesional)" },
  { value: "editorial_luxury", label: "Editorial Luxury (Elegan & Serif)" },
  { value: "bold_visual", label: "Bold Visual (Kontras & Energik)" },
  { value: "warm_local", label: "Warm Local (Hangat & Ramah)" },
  { value: "bento_grid", label: "Bento Grid (Modern Modular)" },
  { value: "swiss_minimal", label: "Swiss Minimal (Tipografi Tegas)" },
  { value: "dark_prestige", label: "Dark Prestige (Studio Gelap)" },
  { value: "magazine_story", label: "Magazine Story (Majalah Klasik)" },
];

export const THEME_OPTIONS: Array<{
  value: WebsitePrototypeData["themeColor"];
  label: string;
  swatch: string;
}> = [
  { value: "emerald", label: "Emerald", swatch: "bg-emerald-500" },
  { value: "teal", label: "Teal", swatch: "bg-teal-500" },
  { value: "blue", label: "Blue", swatch: "bg-blue-500" },
  { value: "amber", label: "Amber", swatch: "bg-amber-500" },
  { value: "orange", label: "Orange", swatch: "bg-orange-500" },
  { value: "rose", label: "Rose", swatch: "bg-rose-500" },
  { value: "indigo", label: "Indigo", swatch: "bg-indigo-500" },
  { value: "slate", label: "Slate", swatch: "bg-slate-800" },
];

export function formatDateShort(val: Date | string | null | undefined): string {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function toDateInputValue(val: Date | string | null | undefined): string {
  if (!val) return "";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

