"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  MessageCircle,
  Globe,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  Trash2,
  LogOut,
  X,
  Star,
  Phone,
  Flame,
  Send,
  Layers,
  MapPin,
  Download,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Users,
  ArrowUpDown,
  Building2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import type { Lead, PromptTemplate } from "@/db/schema";

interface SearchLog {
  id: number;
  keyword: string;
  location: string;
  totalFetched: number;
  newInserted: number;
  searchedAt: string;
}

type FilterMode =
  | "all"
  | "hot"
  | "no_web"
  | "wa_valid"
  | "uncontacted"
  | "has_proto";

type SortMode = "priority" | "rating" | "reviews" | "newest" | "name";
type ViewMode = "table" | "cards";

const STATUS_LABELS: Record<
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

function getPriorityMeta(lead: Lead): {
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

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function DashboardClient() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [recentSearches, setRecentSearches] = useState<SearchLog[]>([]);
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);

  // Search form
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("Semarang");
  const [searching, setSearching] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Filters, sorting, pagination & view
  const [filterMode, setFilterMode] = useState<FilterMode>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | Lead["status"]>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [sortMode, setSortMode] = useState<SortMode>("priority");
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [pageSize, setPageSize] = useState<number>(20);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Active drawer lead
  const [activeLeadId, setActiveLeadId] = useState<number | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | undefined>();
  const [draftMessage, setDraftMessage] = useState("");
  const [generatingWa, setGeneratingWa] = useState(false);
  const [generatingWebId, setGeneratingWebId] = useState<number | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const activeLead = useMemo(
    () => leads.find((l) => l.id === activeLeadId) || null,
    [leads, activeLeadId]
  );

  function showToast(type: "ok" | "err", text: string) {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4500);
  }

  async function fetchAllData() {
    setLoadingInit(true);
    try {
      const [leadsRes, tplRes] = await Promise.all([
        fetch("/api/leads"),
        fetch("/api/templates"),
      ]);
      if (leadsRes.status === 401) {
        router.push("/login");
        return;
      }
      const leadsData = await leadsRes.json();
      const tplData = await tplRes.json();

      if (leadsData.leads) setLeads(leadsData.leads);
      if (leadsData.recentSearches) setRecentSearches(leadsData.recentSearches);
      if (tplData.templates) {
        setTemplates(tplData.templates);
        const def = tplData.templates.find((t: PromptTemplate) => t.isDefault);
        setSelectedTemplateId(def?.id || tplData.templates[0]?.id);
      }
    } catch {
      showToast("err", "Gagal memuat data dashboard. Cek koneksi database.");
    } finally {
      setLoadingInit(false);
    }
  }

  useEffect(() => {
    fetchAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filterMode, statusFilter, categoryFilter, sortMode, searchText, pageSize]);

  async function handleSearchPlaces(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim() || !location.trim()) return;
    setSearching(true);
    try {
      const res = await fetch("/api/leads/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword, location }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Pencarian Google Maps gagal.");
      } else {
        showToast(
          "ok",
          `Berhasil tarik ${data.totalFetched} bisnis (${data.newInserted} baru, ${data.skippedDuplicates} duplikat dilewati).`
        );
        await fetchAllData();
      }
    } catch {
      showToast("err", "Gagal menghubungi API pencarian.");
    } finally {
      setSearching(false);
    }
  }

  async function handleGenerateWebsite(lead: Lead) {
    setGeneratingWebId(lead.id);
    try {
      const res = await fetch(`/api/leads/${lead.id}/generate-web`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Gagal membuat prototype website.");
      } else {
        setLeads((prev) =>
          prev.map((l) => (l.id === lead.id ? data.lead : l))
        );
        showToast("ok", `Prototype website RSN untuk ${lead.businessName} siap!`);
      }
    } catch {
      showToast("err", "Terjadi kesalahan saat generate prototype web.");
    } finally {
      setGeneratingWebId(null);
    }
  }

  function openDrawer(lead: Lead) {
    setActiveLeadId(lead.id);
    setDraftMessage(lead.aiMessage || "");
    setCopiedMsg(false);
  }

  async function handleGenerateWa(lead: Lead) {
    setGeneratingWa(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}/generate-wa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: selectedTemplateId,
          origin: window.location.origin,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Gagal membuat pesan Gemini AI.");
      } else {
        setDraftMessage(data.aiMessage);
        setLeads((prev) =>
          prev.map((l) => (l.id === lead.id ? data.lead : l))
        );
        showToast("ok", "Draf pesan WhatsApp personal berhasil dibuat.");
      }
    } catch {
      showToast("err", "Terjadi kesalahan saat memanggil Gemini API.");
    } finally {
      setGeneratingWa(false);
    }
  }

  async function handleStatusChange(leadId: number, status: Lead["status"]) {
    try {
      const res = await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? data.lead : l)));
      }
    } catch {
      showToast("err", "Gagal memperbarui status.");
    }
  }

  async function handleSendWhatsApp(lead: Lead) {
    if (!lead.phoneWa) {
      showToast(
        "err",
        "Nomor ini adalah telepon kantor, tidak terhubung ke WhatsApp."
      );
      return;
    }

    const url = `https://wa.me/${lead.phoneWa}?text=${encodeURIComponent(
      draftMessage
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");

    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "contacted",
          aiMessage: draftMessage,
          markContacted: true,
        }),
      });
      const data = await res.json();
      if (res.ok && data.lead) {
        setLeads((prev) => prev.map((l) => (l.id === lead.id ? data.lead : l)));
        showToast("ok", `Status ${lead.businessName} ditandai Sudah WA.`);
      }
    } catch {
      // tetap lanjut karena WA sudah terbuka
    }
  }

  async function handleDeleteLead(leadId: number) {
    if (!confirm("Hapus prospek ini dari database?")) return;
    try {
      const res = await fetch(`/api/leads/${leadId}`, { method: "DELETE" });
      if (res.ok) {
        setLeads((prev) => prev.filter((l) => l.id !== leadId));
        if (activeLeadId === leadId) setActiveLeadId(null);
        showToast("ok", "Prospek berhasil dihapus.");
      }
    } catch {
      showToast("err", "Gagal menghapus prospek.");
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/login");
  }

  function copyDemoLink(slug: string) {
    const fullUrl = `${window.location.origin}/demo/${slug}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedSlug(slug);
    showToast("ok", "Link preview demo berhasil disalin.");
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  function copyDraftMessage() {
    if (!draftMessage.trim()) return;
    navigator.clipboard.writeText(draftMessage);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  }

  function handleExportCsv() {
    if (filteredLeads.length === 0) {
      showToast("err", "Tidak ada data prospek untuk diekspor.");
      return;
    }

    const headers = [
      "Nama Bisnis",
      "Kategori",
      "Alamat",
      "Rating",
      "Jumlah Ulasan",
      "Skor Prioritas",
      "Website",
      "No. HP Asli",
      "No. WA",
      "Status",
      "Link Prototype",
    ];

    const rows = filteredLeads.map((l) => [
      l.businessName,
      l.category || "",
      l.address || "",
      l.rating ?? "",
      l.reviewCount,
      l.priorityScore,
      l.websiteUrl || "Belum Ada",
      l.phoneRaw || "",
      l.phoneWa || "",
      STATUS_LABELS[l.status].label,
      l.prototypeSlug ? `${window.location.origin}/demo/${l.prototypeSlug}` : "",
    ]);

    const csv =
      "\uFEFF" +
      [headers, ...rows].map((r) => r.map(escapeCsvCell).join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leadhunter-rsn-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("ok", `${filteredLeads.length} prospek berhasil diekspor ke CSV.`);
  }

  const categories = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      if (l.category) set.add(l.category);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [leads]);

  const stats = useMemo(() => {
    const total = leads.length;
    const hot = leads.filter((l) => !l.websiteUrl && l.isMobile).length;
    const noWeb = leads.filter((l) => !l.websiteUrl).length;
    const waValid = leads.filter((l) => l.isMobile).length;
    const proto = leads.filter((l) => Boolean(l.prototypeSlug)).length;
    const uncontacted = leads.filter(
      (l) => l.status === "new" || l.status === "drafted"
    ).length;
    const contacted = leads.filter(
      (l) =>
        l.status === "contacted" ||
        l.status === "replied" ||
        l.status === "closed"
    ).length;
    return { total, hot, noWeb, waValid, proto, uncontacted, contacted };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const list = leads.filter((l) => {
      if (filterMode === "hot" && (l.websiteUrl || !l.isMobile)) return false;
      if (filterMode === "no_web" && l.websiteUrl) return false;
      if (filterMode === "wa_valid" && !l.isMobile) return false;
      if (
        filterMode === "uncontacted" &&
        l.status !== "new" &&
        l.status !== "drafted"
      )
        return false;
      if (filterMode === "has_proto" && !l.prototypeSlug) return false;

      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (categoryFilter !== "all" && l.category !== categoryFilter) return false;

      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        return (
          l.businessName.toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          (l.address || "").toLowerCase().includes(q) ||
          (l.phoneRaw || "").toLowerCase().includes(q)
        );
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortMode === "priority") {
        const diff = (b.priorityScore || 0) - (a.priorityScore || 0);
        if (diff !== 0) return diff;
        return (b.rating || 0) - (a.rating || 0);
      }
      if (sortMode === "rating") return (b.rating || 0) - (a.rating || 0);
      if (sortMode === "reviews") return b.reviewCount - a.reviewCount;
      if (sortMode === "name")
        return a.businessName.localeCompare(b.businessName);
      return (
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    });

    return sorted;
  }, [leads, filterMode, statusFilter, categoryFilter, searchText, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLeads = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLeads.slice(start, start + pageSize);
  }, [filteredLeads, safePage, pageSize]);

  const hasActiveFilters =
    filterMode !== "all" ||
    statusFilter !== "all" ||
    categoryFilter !== "all" ||
    Boolean(searchText.trim());

  function resetFilters() {
    setFilterMode("all");
    setStatusFilter("all");
    setCategoryFilter("all");
    setSearchText("");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* TOP BAR */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-bold tracking-tight truncate">
                  LeadHunter AI
                </h1>
                <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-400/95 text-slate-950">
                  RSN Edition
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-400 truncate">
                Google Maps Prospector • AI Web Prototype • WhatsApp 1-Klik
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCsv}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Export CSV
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`flex items-start gap-2.5 px-4 py-3 rounded-xl shadow-xl text-xs font-medium border ${
              toast.type === "ok"
                ? "bg-slate-900 text-emerald-50 border-emerald-500/40"
                : "bg-rose-950 text-rose-50 border-rose-500/40"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* SEARCH FORM GOOGLE MAPS */}
        <section className="relative overflow-hidden bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-emerald-500/5 blur-2xl" />
          <div className="relative">
            <form
              onSubmit={handleSearchPlaces}
              className="grid sm:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-5">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jenis Usaha / Kata Kunci
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Contoh: Klinik Kecantikan, Katering, Bengkel..."
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition"
                  />
                </div>
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Kota / Area Target
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Semarang Selatan, Salatiga..."
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/60 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition"
                  />
                </div>
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  disabled={searching}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-semibold shadow-sm shadow-emerald-600/20 transition disabled:opacity-50"
                >
                  {searching ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {searching ? "Mencari Maps..." : "Cari Prospek"}
                </button>
              </div>
            </form>

            {recentSearches.length > 0 && (
              <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-semibold text-slate-400">
                  Riwayat terakhir:
                </span>
                {recentSearches.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setKeyword(s.keyword);
                      setLocation(s.location);
                    }}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 transition font-medium"
                    title="Klik untuk mengisi ulang pencarian"
                  >
                    {s.keyword} • {s.location}{" "}
                    <span className="text-slate-400">(+{s.newInserted})</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* INTERACTIVE KPI CARDS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            className={`text-left bg-white p-4 rounded-2xl border transition shadow-sm hover:shadow-md ${
              filterMode === "all"
                ? "border-slate-900 ring-2 ring-slate-900/10"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-500 font-semibold">
                Total Prospek
              </p>
              <span className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums">
              {stats.total}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {stats.uncontacted} belum dihubungi
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFilterMode("hot")}
            className={`text-left bg-white p-4 rounded-2xl border transition shadow-sm hover:shadow-md ${
              filterMode === "hot"
                ? "border-emerald-500 ring-2 ring-emerald-500/15"
                : "border-emerald-200/80 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-emerald-700 font-semibold">
                Target Panas
              </p>
              <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-2 tabular-nums">
              {stats.hot}
            </p>
            <p className="text-[11px] text-emerald-600/80 mt-1">
              {stats.total > 0
                ? `${Math.round((stats.hot / stats.total) * 100)}% dari total • No Web + WA`
                : "No Web + WA Valid"}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setFilterMode("has_proto")}
            className={`text-left bg-white p-4 rounded-2xl border transition shadow-sm hover:shadow-md ${
              filterMode === "has_proto"
                ? "border-indigo-500 ring-2 ring-indigo-500/15"
                : "border-indigo-200/80 hover:border-indigo-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-indigo-700 font-semibold">
                Prototype RSN
              </p>
              <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-indigo-700 mt-2 tabular-nums">
              {stats.proto}
            </p>
            <p className="text-[11px] text-indigo-600/80 mt-1">
              {stats.total > 0
                ? `${Math.round((stats.proto / stats.total) * 100)}% siap dipresentasikan`
                : "Website demo dibuat"}
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setFilterMode("all");
              setStatusFilter(statusFilter === "contacted" ? "all" : "contacted");
            }}
            className={`text-left bg-white p-4 rounded-2xl border transition shadow-sm hover:shadow-md ${
              statusFilter === "contacted"
                ? "border-teal-500 ring-2 ring-teal-500/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-600 font-semibold">
                Sudah Dihubungi
              </p>
              <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                <MessageCircle className="w-4 h-4" />
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tabular-nums">
              {stats.contacted}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {stats.hot > 0
                ? `${Math.round((stats.contacted / stats.hot) * 100)}% dari target panas`
                : "Sudah WA / Dibalas / Closing"}
            </p>
          </button>
        </section>

        {/* FILTER CHIPS, TOOLBAR & TABLE/CARDS */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Toolbar Row 1: Filter Chips + View Toggle */}
          <div className="p-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: "all", label: "Semua", count: stats.total },
                { key: "hot", label: "Target Panas", count: stats.hot },
                { key: "no_web", label: "Belum Ada Web", count: stats.noWeb },
                { key: "wa_valid", label: "WA Valid", count: stats.waValid },
                { key: "has_proto", label: "Ada Prototype", count: stats.proto },
                {
                  key: "uncontacted",
                  label: "Belum Dihubungi",
                  count: stats.uncontacted,
                },
              ].map((chip) => {
                const active = filterMode === chip.key;
                return (
                  <button
                    key={chip.key}
                    onClick={() => setFilterMode(chip.key as FilterMode)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      active
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80"
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-white text-slate-500"
                      }`}
                    >
                      {chip.count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 self-start lg:self-auto">
              <button
                onClick={handleExportCsv}
                className="sm:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                CSV
              </button>
              <div className="inline-flex p-1 rounded-lg bg-slate-100 border border-slate-200/60">
                <button
                  onClick={() => setViewMode("table")}
                  title="Tampilan Tabel"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    viewMode === "table"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tabel</span>
                </button>
                <button
                  onClick={() => setViewMode("cards")}
                  title="Tampilan Kartu"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                    viewMode === "cards"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Kartu</span>
                </button>
              </div>
            </div>
          </div>

          {/* Toolbar Row 2: Search, Category, Status, Sort */}
          <div className="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-col md:flex-row gap-2.5 md:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari nama bisnis, alamat, atau nomor..."
                className="w-full pl-8 pr-8 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
              />
              {searchText && (
                <button
                  onClick={() => setSearchText("")}
                  className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600"
                  title="Hapus pencarian"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.length > 0 && (
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 max-w-[170px]"
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | Lead["status"])
                }
                className="px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
              >
                <option value="all">Semua Status</option>
                {Object.entries(STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>

              <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="text-xs bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer"
                >
                  <option value="priority">Skor Prioritas</option>
                  <option value="rating">Rating Tertinggi</option>
                  <option value="reviews">Ulasan Terbanyak</option>
                  <option value="newest">Terbaru</option>
                  <option value="name">Nama (A–Z)</option>
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 px-2 py-1 rounded-lg hover:bg-rose-50 transition"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* DATA VIEW: TABLE OR CARDS */}
          {loadingInit ? (
            <div className="p-6 space-y-3">
              {[...Array(6)].map((_, idx) => (
                <div
                  key={idx}
                  className="h-14 rounded-xl bg-slate-100 animate-pulse"
                />
              ))}
            </div>
          ) : paginatedLeads.length === 0 ? (
            <div className="py-16 px-4 text-center">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Search className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-slate-700">
                Tidak ada prospek yang cocok
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {hasActiveFilters
                  ? "Coba ubah filter pencarian atau klik tombol Reset."
                  : "Mulai pencarian Google Maps di form atas."}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="mt-4 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                >
                  Reset Semua Filter
                </button>
              )}
            </div>
          ) : viewMode === "cards" ? (
            <div className="p-4 grid sm:grid-cols-2 xl:grid-cols-3 gap-4 bg-slate-50/40">
              {paginatedLeads.map((lead) => {
                const prio = getPriorityMeta(lead);
                return (
                  <article
                    key={lead.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2">
                          {lead.businessName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {lead.category || "Bisnis Lokal"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full border ${prio.cls}`}
                      >
                        {prio.label}
                      </span>
                    </div>

                    <p
                      className="text-[11px] text-slate-400 line-clamp-2"
                      title={lead.address || ""}
                    >
                      {lead.address || "-"}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        {lead.rating ?? "-"} ({lead.reviewCount})
                      </span>

                      {lead.websiteUrl ? (
                        <a
                          href={lead.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold hover:underline"
                        >
                          <Globe className="w-3 h-3" /> Ada Web
                        </a>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 font-semibold">
                          Belum Ada Web
                        </span>
                      )}

                      {lead.isMobile ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                          <Phone className="w-3 h-3" /> {lead.phoneRaw}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                          {lead.phoneRaw ? "Telp Kantor" : "No. Kosong"}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(
                            lead.id,
                            e.target.value as Lead["status"]
                          )
                        }
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ring-1 cursor-pointer focus:outline-none ${
                          STATUS_LABELS[lead.status].badge
                        }`}
                      >
                        {Object.entries(STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v.label}
                          </option>
                        ))}
                      </select>

                      {lead.prototypeSlug ? (
                        <div className="flex items-center gap-1">
                          <a
                            href={`/demo/${lead.prototypeSlug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-semibold"
                          >
                            <ExternalLink className="w-3 h-3" /> Demo
                          </a>
                          <button
                            onClick={() => copyDemoLink(lead.prototypeSlug!)}
                            title="Salin Link Demo"
                            className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500"
                          >
                            {copiedSlug === lead.prototypeSlug ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleGenerateWebsite(lead)}
                          disabled={generatingWebId === lead.id}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-[11px] font-semibold transition disabled:opacity-50"
                        >
                          {generatingWebId === lead.id ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Sparkles className="w-3 h-3" />
                          )}
                          Web AI
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openDrawer(lead)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5" /> Penawaran WA
                      </button>
                      <button
                        onClick={() => handleDeleteLead(lead.id)}
                        title="Hapus"
                        className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-4 font-semibold">Bisnis & Lokasi</th>
                    <th className="py-3 px-3 font-semibold">Rating</th>
                    <th className="py-3 px-3 font-semibold">Website</th>
                    <th className="py-3 px-3 font-semibold">Kontak</th>
                    <th className="py-3 px-3 font-semibold">Prototype RSN</th>
                    <th className="py-3 px-3 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {paginatedLeads.map((lead) => {
                    const prio = getPriorityMeta(lead);
                    return (
                      <tr
                        key={lead.id}
                        className="group hover:bg-slate-50/90 transition"
                      >
                        <td className="py-3.5 px-4 max-w-[290px]">
                          <div className="flex items-start gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-900 leading-snug">
                                  {lead.businessName}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded border whitespace-nowrap ${prio.cls}`}
                                >
                                  {prio.label}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">
                                {lead.category}
                              </div>
                              <div
                                className="text-[11px] text-slate-400 truncate max-w-[270px]"
                                title={lead.address || ""}
                              >
                                {lead.address}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                            {lead.rating ?? "-"}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {lead.reviewCount} ulasan
                          </div>
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {lead.websiteUrl ? (
                            <a
                              href={lead.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
                            >
                              <Globe className="w-3 h-3" /> Ada Web
                            </a>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200/70">
                              Belum Ada Web
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {lead.isMobile ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                              <Phone className="w-3 h-3" /> WA Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                              {lead.phoneRaw ? "Telp Kantor" : "Tidak Ada"}
                            </span>
                          )}
                          {lead.phoneRaw && (
                            <div className="text-[11px] text-slate-500 mt-1 font-mono tracking-tight">
                              {lead.phoneRaw}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          {lead.prototypeSlug ? (
                            <div className="flex items-center gap-1.5">
                              <a
                                href={`/demo/${lead.prototypeSlug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition"
                              >
                                <ExternalLink className="w-3.5 h-3.5" /> Preview
                              </a>
                              <button
                                onClick={() => copyDemoLink(lead.prototypeSlug!)}
                                title="Salin Link Demo"
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-500 transition"
                              >
                                {copiedSlug === lead.prototypeSlug ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleGenerateWebsite(lead)}
                              disabled={generatingWebId === lead.id}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-semibold transition disabled:opacity-50"
                            >
                              {generatingWebId === lead.id ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-3.5 h-3.5" />
                              )}
                              {generatingWebId === lead.id
                                ? "Membuat..."
                                : "Generate Web AI"}
                            </button>
                          )}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <select
                            value={lead.status}
                            onChange={(e) =>
                              handleStatusChange(
                                lead.id,
                                e.target.value as Lead["status"]
                              )
                            }
                            className={`text-xs font-semibold px-2.5 py-1 rounded-lg ring-1 cursor-pointer focus:outline-none ${
                              STATUS_LABELS[lead.status].badge
                            }`}
                          >
                            {Object.entries(STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v.label}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => openDrawer(lead)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm shadow-emerald-600/15 transition"
                            >
                              <MessageCircle className="w-3.5 h-3.5" /> Penawaran WA
                            </button>
                            <button
                              onClick={() => handleDeleteLead(lead.id)}
                              title="Hapus"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGINATION FOOTER */}
          {!loadingInit && filteredLeads.length > 0 && (
            <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span>
                  Menampilkan{" "}
                  <strong className="text-slate-700 tabular-nums">
                    {(safePage - 1) * pageSize + 1}–
                    {Math.min(safePage * pageSize, filteredLeads.length)}
                  </strong>{" "}
                  dari{" "}
                  <strong className="text-slate-700 tabular-nums">
                    {filteredLeads.length}
                  </strong>{" "}
                  prospek
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="ml-2 px-2 py-1 rounded-md border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none"
                >
                  <option value={15}>15 / hal</option>
                  <option value={20}>20 / hal</option>
                  <option value={50}>50 / hal</option>
                  <option value={100}>100 / hal</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 transition"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <span className="px-3 py-1 font-semibold text-slate-700 tabular-nums">
                  {safePage} / {totalPages}
                </span>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 transition"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* SLIDE-OVER DRAWER PENAWARAN WA */}
      {activeLead && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-sm"
          onClick={() => setActiveLeadId(null)}
        >
          <div
            className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-3 bg-slate-50/70">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    {activeLead.businessName}
                  </h2>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      getPriorityMeta(activeLead).cls
                    }`}
                  >
                    {getPriorityMeta(activeLead).label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {activeLead.category} • Rating {activeLead.rating ?? "-"} (
                  {activeLead.reviewCount} ulasan)
                </p>
                {activeLead.address && (
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">
                    {activeLead.address}
                  </p>
                )}
              </div>
              <button
                onClick={() => setActiveLeadId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-200/70 text-slate-500 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="p-5 flex-1 overflow-y-auto space-y-5">
              {/* Quick Info Strip */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Kontak
                  </p>
                  <p className="font-bold text-slate-800 mt-0.5 font-mono">
                    {activeLead.phoneRaw || "Tidak tersedia"}
                  </p>
                  <p
                    className={`text-[11px] mt-0.5 font-medium ${
                      activeLead.isMobile ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {activeLead.isMobile ? "WhatsApp Valid" : "Bukan nomor WA"}
                  </p>
                </div>

                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Status Pipeline
                  </p>
                  <select
                    value={activeLead.status}
                    onChange={(e) =>
                      handleStatusChange(
                        activeLead.id,
                        e.target.value as Lead["status"]
                      )
                    }
                    className={`mt-1 w-full text-xs font-semibold px-2.5 py-1 rounded-lg ring-1 cursor-pointer focus:outline-none ${
                      STATUS_LABELS[activeLead.status].badge
                    }`}
                  >
                    {Object.entries(STATUS_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Prototype Status Box */}
              <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-200/80 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs min-w-0">
                    <p className="font-bold text-indigo-950 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-600" />
                      Prototype Website (Watermark RSN)
                    </p>
                    {activeLead.prototypeSlug ? (
                      <a
                        href={`/demo/${activeLead.prototypeSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-700 underline break-all inline-block mt-1"
                      >
                        /demo/{activeLead.prototypeSlug}
                      </a>
                    ) : (
                      <p className="text-indigo-700/90 mt-1">
                        Belum dibuat. Generate dulu agar link otomatis masuk ke
                        draf pesan WA.
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleGenerateWebsite(activeLead)}
                    disabled={generatingWebId === activeLead.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition disabled:opacity-50"
                  >
                    {generatingWebId === activeLead.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {generatingWebId === activeLead.id
                      ? "Membuat..."
                      : activeLead.prototypeSlug
                      ? "Regenerate Web"
                      : "Generate Web"}
                  </button>
                  {activeLead.prototypeSlug && (
                    <>
                      <a
                        href={`/demo/${activeLead.prototypeSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 text-xs font-semibold transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> Buka
                      </a>
                      <button
                        onClick={() => copyDemoLink(activeLead.prototypeSlug!)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
                      >
                        {copiedSlug === activeLead.prototypeSlug ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Salin
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Template Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Preset Gaya Bahasa Gemini AI
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedTemplateId || ""}
                    onChange={(e) =>
                      setSelectedTemplateId(Number(e.target.value))
                    }
                    className="flex-1 px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleGenerateWa(activeLead)}
                    disabled={generatingWa}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition disabled:opacity-50"
                  >
                    {generatingWa ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    {generatingWa ? "Menulis..." : "Generate WA"}
                  </button>
                </div>
              </div>

              {/* Editable WA Textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    Draf Pesan WhatsApp (Bisa Diedit Manual)
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 tabular-nums">
                      {draftMessage.length} karakter
                    </span>
                    <button
                      type="button"
                      onClick={copyDraftMessage}
                      disabled={!draftMessage.trim()}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    >
                      {copiedMsg ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" /> Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Salin
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <textarea
                  rows={10}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Klik tombol 'Generate WA' di atas untuk membuat pesan personal otomatis dengan Gemini AI..."
                  className="w-full p-3.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 leading-relaxed"
                />
              </div>

              {!activeLead.isMobile && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  <strong>Perhatian:</strong> Nomor bisnis ini (
                  {activeLead.phoneRaw || "kosong"}) bukan nomor seluler Indonesia
                  (`08xx`). Tombol kirim WhatsApp dinonaktifkan.
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setActiveLeadId(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 transition"
              >
                Tutup
              </button>
              <button
                onClick={() => handleSendWhatsApp(activeLead)}
                disabled={!activeLead.isMobile || !draftMessage.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm shadow-emerald-600/20 transition disabled:opacity-40"
              >
                <Send className="w-4 h-4" /> Buka WhatsApp & Tandai Terkirim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
