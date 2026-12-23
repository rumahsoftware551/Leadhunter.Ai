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

const STATUS_LABELS: Record<Lead["status"], { label: string; badge: string }> = {
  new: { label: "Baru", badge: "bg-slate-100 text-slate-700" },
  drafted: { label: "Draf AI", badge: "bg-indigo-100 text-indigo-700" },
  contacted: { label: "Sudah WA", badge: "bg-emerald-100 text-emerald-700" },
  replied: { label: "Dibalas", badge: "bg-amber-100 text-amber-800" },
  closed: { label: "Closing", badge: "bg-teal-600 text-white" },
  ignored: { label: "Lewati", badge: "bg-rose-100 text-rose-700" },
};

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

  // Filters
  const [filterMode, setFilterMode] = useState<
    "all" | "no_web" | "wa_valid" | "uncontacted" | "has_proto"
  >("all");
  const [searchText, setSearchText] = useState("");

  // Active drawer lead
  const [activeLeadId, setActiveLeadId] = useState<number | null>(null);
  const [selectedTemplateId, setSelectedTemplateId] = useState<number | undefined>();
  const [draftMessage, setDraftMessage] = useState("");
  const [generatingWa, setGeneratingWa] = useState(false);
  const [generatingWebId, setGeneratingWebId] = useState<number | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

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
      showToast("err", "Nomor ini adalah telepon kantor, tidak terhubung ke WhatsApp.");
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
    setTimeout(() => setCopiedSlug(null), 2000);
  }

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (filterMode === "no_web" && l.websiteUrl) return false;
      if (filterMode === "wa_valid" && !l.isMobile) return false;
      if (filterMode === "uncontacted" && l.status !== "new" && l.status !== "drafted")
        return false;
      if (filterMode === "has_proto" && !l.prototypeSlug) return false;

      if (searchText.trim()) {
        const q = searchText.toLowerCase();
        return (
          l.businessName.toLowerCase().includes(q) ||
          (l.category || "").toLowerCase().includes(q) ||
          (l.address || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [leads, filterMode, searchText]);

  const stats = useMemo(() => {
    const total = leads.length;
    const hot = leads.filter((l) => !l.websiteUrl && l.isMobile).length;
    const proto = leads.filter((l) => Boolean(l.prototypeSlug)).length;
    const contacted = leads.filter(
      (l) => l.status === "contacted" || l.status === "replied" || l.status === "closed"
    ).length;
    return { total, hot, proto, contacted };
  }, [leads]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* TOP BAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-30 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">
                LeadHunter AI{" "}
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-400 text-slate-950 ml-1">
                  RSN Edition
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">
                Google Maps Prospector • AI Web Prototype • WhatsApp 1-Klik
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </header>

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg text-xs font-medium border ${
              toast.type === "ok"
                ? "bg-emerald-900 text-emerald-50 border-emerald-700"
                : "bg-rose-900 text-rose-50 border-rose-700"
            }`}
          >
            {toast.text}
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* SEARCH FORM GOOGLE MAPS */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <form
            onSubmit={handleSearchPlaces}
            className="grid sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Jenis Usaha / Kata Kunci
              </label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Contoh: Klinik Kecantikan, Katering, Bengkel Mobil..."
                required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kota / Area Target
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Contoh: Semarang Selatan, Kaliwungu Kendal..."
                required
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={searching}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition disabled:opacity-50"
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
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
              <span className="font-semibold">Riwayat terakhir:</span>
              {recentSearches.map((s) => (
                <span
                  key={s.id}
                  className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600"
                >
                  {s.keyword} • {s.location} (+{s.newInserted})
                </span>
              ))}
            </div>
          )}
        </section>

        {/* KPI CARDS */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Total Prospek</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm">
            <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> Target Panas (No Web + WA)
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">{stats.hot}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm">
            <p className="text-xs text-indigo-700 font-semibold flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> Prototype RSN Dibuat
            </p>
            <p className="text-2xl font-extrabold text-indigo-700 mt-1">{stats.proto}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Sudah Dihubungi</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.contacted}</p>
          </div>
        </section>

        {/* FILTER CHIPS & TABLE */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[
                { key: "all", label: `Semua (${leads.length})` },
                { key: "no_web", label: "Belum Punya Web" },
                { key: "wa_valid", label: "WA Valid Saja" },
                { key: "has_proto", label: "Ada Prototype RSN" },
                { key: "uncontacted", label: "Belum Dihubungi" },
              ].map((chip) => (
                <button
                  key={chip.key}
                  onClick={() => setFilterMode(chip.key as typeof filterMode)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    filterMode === chip.key
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter nama bisnis..."
              className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 md:w-56"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <th className="py-3 px-4">Bisnis & Lokasi</th>
                  <th className="py-3 px-4">Rating</th>
                  <th className="py-3 px-4">Website</th>
                  <th className="py-3 px-4">Kontak</th>
                  <th className="py-3 px-4">Prototype Web (RSN)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {loadingInit ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Memuat data prospek...
                    </td>
                  </tr>
                ) : filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      Belum ada prospek. Mulai pencarian Google Maps di form atas.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-bold text-slate-900">{lead.businessName}</div>
                        <div className="text-xs text-slate-500">{lead.category}</div>
                        <div className="text-[11px] text-slate-400 truncate">
                          {lead.address}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 text-xs font-bold text-slate-800">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          {lead.rating ?? "-"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {lead.reviewCount} ulasan
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.websiteUrl ? (
                          <a
                            href={lead.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5" /> Ada Web
                          </a>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
                            Belum Ada Web
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.isMobile ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                            <Phone className="w-3 h-3" /> WA Valid
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">
                            {lead.phoneRaw ? "Telp Kantor" : "Tidak Ada"}
                          </span>
                        )}
                        {lead.phoneRaw && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {lead.phoneRaw}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.prototypeSlug ? (
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`/demo/${lead.prototypeSlug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold"
                            >
                              <ExternalLink className="w-3.5 h-3.5" /> Preview
                            </a>
                            <button
                              onClick={() => copyDemoLink(lead.prototypeSlug!)}
                              title="Salin Link Demo"
                              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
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
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 text-indigo-700 text-xs font-semibold transition disabled:opacity-50"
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

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(
                              lead.id,
                              e.target.value as Lead["status"]
                            )
                          }
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border-0 cursor-pointer ${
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* SLIDE-OVER DRAWER PENAWARAN WA */}
      {activeLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col">
            <div className="p-5 border-b border-slate-200 flex items-start justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {activeLead.businessName}
                </h2>
                <p className="text-xs text-slate-500">
                  {activeLead.category} • Rating {activeLead.rating ?? "-"} (
                  {activeLead.reviewCount} ulasan)
                </p>
              </div>
              <button
                onClick={() => setActiveLeadId(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              {/* Prototype Status Box */}
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <p className="font-bold text-indigo-900">
                    Link Prototype Website (Watermark RSN)
                  </p>
                  {activeLead.prototypeSlug ? (
                    <a
                      href={`/demo/${activeLead.prototypeSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-700 underline break-all"
                    >
                      /demo/{activeLead.prototypeSlug}
                    </a>
                  ) : (
                    <p className="text-indigo-700">
                      Belum dibuat. Generate dulu agar otomatis masuk ke pesan WA!
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleGenerateWebsite(activeLead)}
                  disabled={generatingWebId === activeLead.id}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {generatingWebId === activeLead.id
                    ? "Membuat..."
                    : activeLead.prototypeSlug
                    ? "Regenerate Web"
                    : "Generate Web"}
                </button>
              </div>

              {/* Template Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Preset Gaya Bahasa Gemini AI
                </label>
                <div className="flex gap-2">
                  <select
                    value={selectedTemplateId || ""}
                    onChange={(e) => setSelectedTemplateId(Number(e.target.value))}
                    className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-50"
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
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Draf Pesan WhatsApp (Bisa Diedit Manual)
                </label>
                <textarea
                  rows={11}
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Klik tombol 'Generate WA' di atas untuk membuat pesan personal otomatis dengan Gemini AI..."
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed"
                />
              </div>

              {!activeLead.isMobile && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                  <strong>Perhatian:</strong> Nomor bisnis ini (
                  {activeLead.phoneRaw || "kosong"}) bukan nomor seluler Indonesia
                  (`08xx`). Tombol kirim WhatsApp dinonaktifkan.
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
              <button
                onClick={() => setActiveLeadId(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100"
              >
                Tutup
              </button>
              <button
                onClick={() => handleSendWhatsApp(activeLead)}
                disabled={!activeLead.isMobile || !draftMessage.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition disabled:opacity-40"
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
