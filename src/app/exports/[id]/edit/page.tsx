"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
} from "lucide-react";

type ThemeColor =
  | "emerald"
  | "blue"
  | "amber"
  | "rose"
  | "indigo"
  | "slate"
  | "teal"
  | "orange";

interface ServiceItem {
  name: string;
  desc: string;
  priceHint?: string;
  image?: string;
}

interface TestimonialItem {
  author: string;
  quote: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface PrototypeData {
  themeColor: ThemeColor;
  industryKey?: string;
  layoutStyle?: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutText: string;
  servicesHeading?: string;
  services: ServiceItem[];
  highlights: string[];
  testimonials?: TestimonialItem[];
  faqs?: FaqItem[];
  openingHours?: string;
  ctaHeading?: string;
  heroImage?: string;
  ctaText: string;
  footerNote: string;
}

interface LeadRow {
  id: number;
  businessName: string;
  prototypeSlug: string | null;
  prototypeJson: PrototypeData | null;
}

const THEMES: Array<{ key: ThemeColor; label: string; dot: string }> = [
  { key: "emerald", label: "Emerald", dot: "bg-emerald-600" },
  { key: "blue", label: "Biru", dot: "bg-blue-600" },
  { key: "teal", label: "Teal", dot: "bg-teal-600" },
  { key: "indigo", label: "Indigo", dot: "bg-indigo-600" },
  { key: "amber", label: "Amber", dot: "bg-amber-500" },
  { key: "orange", label: "Oranye", dot: "bg-orange-600" },
  { key: "rose", label: "Rose", dot: "bg-rose-600" },
  { key: "slate", label: "Dark Slate", dot: "bg-slate-900" },
];

export default function VisualEditorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const leadId = Number(params?.id);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [plan, setPlan] = useState("free");
  const [lead, setLead] = useState<LeadRow | null>(null);
  const [form, setForm] = useState<PrototypeData | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [wsRes, leadsRes] = await Promise.all([
          fetch("/api/workspace"),
          fetch("/api/leads"),
        ]);
        if (wsRes.status === 401 || leadsRes.status === 401) {
          router.push("/login");
          return;
        }
        const wsData = await wsRes.json();
        const leadsData = await leadsRes.json();
        if (wsRes.ok && wsData?.workspace?.plan) {
          setPlan(String(wsData.workspace.plan).toLowerCase());
        }
        const found: LeadRow | undefined = (leadsData?.leads || []).find(
          (l: LeadRow) => l.id === leadId
        );
        if (!found || !found.prototypeJson) {
          setToast({ type: "err", text: "Prototype website tidak ditemukan." });
          return;
        }
        setLead(found);
        setForm({
          ...found.prototypeJson,
          services: found.prototypeJson.services || [],
          highlights: found.prototypeJson.highlights || [],
          testimonials: found.prototypeJson.testimonials || [],
          faqs: found.prototypeJson.faqs || [],
        });
      } catch {
        setToast({ type: "err", text: "Gagal memuat data editor." });
      } finally {
        setLoading(false);
      }
    }
    if (!Number.isNaN(leadId)) load();
  }, [leadId, router]);

  async function saveChanges(): Promise<boolean> {
    if (!lead || !form) return false;
    setSaving(true);
    setToast(null);
    try {
      const payload: PrototypeData = {
        ...form,
        heroImage: form.heroImage?.trim() || undefined,
        services: (form.services || []).filter((s) => s.name.trim() || s.desc.trim()),
        highlights: (form.highlights || []).filter((h) => h.trim()),
        testimonials: (form.testimonials || []).filter(
          (t) => t.author.trim() || t.quote.trim()
        ),
        faqs: (form.faqs || []).filter((f) => f.q.trim() || f.a.trim()),
      };
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prototypeJson: payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({ type: "err", text: data.error || "Gagal menyimpan perubahan." });
        return false;
      }
      setForm(payload);
      setToast({
        type: "ok",
        text: "Perubahan berhasil disimpan! Preview demo & file HTML sudah ter-update.",
      });
      return true;
    } catch {
      setToast({ type: "err", text: "Gagal terhubung ke server." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAndDownload() {
    const ok = await saveChanges();
    if (!ok || !lead) return;
    if (plan === "free") {
      setToast({
        type: "err",
        text: "Perubahan tersimpan. Upgrade ke Starter/Pro/Agency di /billing untuk Download HTML.",
      });
      return;
    }
    setDownloading(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}/export-html`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setToast({ type: "err", text: data.error || "Gagal mengunduh HTML." });
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${lead.prototypeSlug || `website-${lead.id}`}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-sm text-slate-500">
        Memuat Visual Editor...
      </div>
    );
  }

  if (!lead || !form) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 text-center space-y-4">
        <p className="text-sm text-rose-700 font-semibold">
          {toast?.text || "Data website tidak ditemukan."}
        </p>
        <Link
          href="/exports"
          className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-slate-900 text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Export Web
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/exports"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Export Web
            </Link>
            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-bold truncate">{lead.businessName}</p>
              <p className="text-[11px] text-slate-400">Visual Editor Website</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {lead.prototypeSlug && (
              <Link
                href={`/demo/${lead.prototypeSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </Link>
            )}
            <button
              onClick={saveChanges}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 px-3.5 py-1.5 rounded-lg transition disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              onClick={handleSaveAndDownload}
              disabled={saving || downloading}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 px-3.5 py-1.5 rounded-lg transition disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {downloading ? "Mengunduh..." : "Download HTML"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {toast && (
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-medium border ${
              toast.type === "ok"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* 1. Warna Tema */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Warna Tema Website</h2>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setForm({ ...form, themeColor: t.key })}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  form.themeColor === t.key
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className={`w-3 h-3 rounded-full ${t.dot}`} />
                {t.label}
              </button>
            ))}
          </div>
        </section>

        {/* 2. Hero & Gambar */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-emerald-600" /> Bagian Hero & Foto Utama
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Utama (Hero Title)
              </label>
              <input
                type="text"
                value={form.heroTitle}
                onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Subjudul Hero
              </label>
              <textarea
                rows={2}
                value={form.heroSubtitle}
                onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tagline Singkat
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teks Tombol WhatsApp (CTA)
              </label>
              <input
                type="text"
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                URL Foto Hero (kosongkan jika tidak ingin menampilkan gambar)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.heroImage || ""}
                  onChange={(e) => setForm({ ...form, heroImage: e.target.value })}
                  placeholder="https://... atau biarkan gambar AI bawaan"
                  className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                {form.heroImage && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, heroImage: "" })}
                    className="px-3 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold"
                  >
                    Hapus
                  </button>
                )}
              </div>
              {form.heroImage && (
                <img
                  src={form.heroImage}
                  alt="Preview Hero"
                  className="h-36 w-auto rounded-xl border border-slate-200 object-cover mt-2"
                />
              )}
            </div>
          </div>
        </section>

        {/* 3. Layanan */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Layanan / Produk ({form.services.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  services: [
                    ...form.services,
                    { name: "Layanan Baru", desc: "Deskripsi singkat layanan.", priceHint: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Layanan
            </button>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul Bagian Layanan
            </label>
            <input
              type="text"
              value={form.servicesHeading || ""}
              onChange={(e) => setForm({ ...form, servicesHeading: e.target.value })}
              placeholder="Layanan Unggulan Kami"
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>
          <div className="space-y-3">
            {form.services.map((s, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => {
                      const next = [...form.services];
                      next[idx] = { ...s, name: e.target.value };
                      setForm({ ...form, services: next });
                    }}
                    placeholder="Nama Layanan"
                    className="flex-1 px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={s.priceHint || ""}
                    onChange={(e) => {
                      const next = [...form.services];
                      next[idx] = { ...s, priceHint: e.target.value };
                      setForm({ ...form, services: next });
                    }}
                    placeholder="Harga (mis. Mulai Rp 150rb)"
                    className="w-48 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        services: form.services.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                    title="Hapus layanan"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={s.desc}
                  onChange={(e) => {
                    const next = [...form.services];
                    next[idx] = { ...s, desc: e.target.value };
                    setForm({ ...form, services: next });
                  }}
                  placeholder="Deskripsi layanan"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                />
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={s.image || ""}
                      onChange={(e) => {
                        const next = [...form.services];
                        next[idx] = { ...s, image: e.target.value };
                        setForm({ ...form, services: next });
                      }}
                      placeholder="URL Foto Katalog (https://...)"
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                    {s.image && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...form.services];
                          next[idx] = { ...s, image: "" };
                          setForm({ ...form, services: next });
                        }}
                        className="px-2.5 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px] font-semibold"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                  {s.image && (
                    <img
                      src={s.image}
                      alt={s.name || "Foto layanan"}
                      className="h-24 w-32 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Tentang Kami & Keunggulan */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Tentang Kami, Jam Buka & Footer</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Tentang Kami
              </label>
              <input
                type="text"
                value={form.aboutTitle}
                onChange={(e) => setForm({ ...form, aboutTitle: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jam Operasional
              </label>
              <input
                type="text"
                value={form.openingHours || ""}
                onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
                placeholder="Senin - Sabtu, 08.00 - 20.00 WIB"
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi Tentang Kami
              </label>
              <textarea
                rows={3}
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Ajakan Akhir (CTA Heading)
              </label>
              <input
                type="text"
                value={form.ctaHeading || ""}
                onChange={(e) => setForm({ ...form, ctaHeading: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Catatan Footer
              </label>
              <input
                type="text"
                value={form.footerNote}
                onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">
                Poin Keunggulan ({form.highlights.length})
              </label>
              <button
                type="button"
                onClick={() =>
                  setForm({ ...form, highlights: [...form.highlights, "Keunggulan baru"] })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold"
              >
                <Plus className="w-3 h-3" /> Tambah
              </button>
            </div>
            {form.highlights.map((h, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={h}
                  onChange={(e) => {
                    const next = [...form.highlights];
                    next[idx] = e.target.value;
                    setForm({ ...form, highlights: next });
                  }}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      highlights: form.highlights.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Testimoni (kosongkan semua untuk menyembunyikan section ini) */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Testimoni ({(form.testimonials || []).length})
              </h2>
              <p className="text-[11px] text-slate-500">
                Hapus semua item jika ingin menyembunyikan bagian Testimoni.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  testimonials: [
                    ...(form.testimonials || []),
                    { author: "Nama Pelanggan", quote: "Pelayanan sangat memuaskan!" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Testimoni
            </button>
          </div>
          {(form.testimonials || []).map((t, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={t.author}
                  onChange={(e) => {
                    const next = [...(form.testimonials || [])];
                    next[idx] = { ...t, author: e.target.value };
                    setForm({ ...form, testimonials: next });
                  }}
                  placeholder="Nama Pelanggan"
                  className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      testimonials: (form.testimonials || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) => {
                  const next = [...(form.testimonials || [])];
                  next[idx] = { ...t, quote: e.target.value };
                  setForm({ ...form, testimonials: next });
                }}
                placeholder="Isi testimoni"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            </div>
          ))}
        </section>

        {/* 6. FAQ (kosongkan semua untuk menyembunyikan section ini) */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                FAQ ({(form.faqs || []).length})
              </h2>
              <p className="text-[11px] text-slate-500">
                Hapus semua item jika ingin menyembunyikan bagian FAQ.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  faqs: [
                    ...(form.faqs || []),
                    { q: "Pertanyaan baru?", a: "Jawaban singkat dan jelas." },
                  ],
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah FAQ
            </button>
          </div>
          {(form.faqs || []).map((f, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={f.q}
                  onChange={(e) => {
                    const next = [...(form.faqs || [])];
                    next[idx] = { ...f, q: e.target.value };
                    setForm({ ...form, faqs: next });
                  }}
                  placeholder="Pertanyaan"
                  className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-200 bg-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      faqs: (form.faqs || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={f.a}
                onChange={(e) => {
                  const next = [...(form.faqs || [])];
                  next[idx] = { ...f, a: e.target.value };
                  setForm({ ...form, faqs: next });
                }}
                placeholder="Jawaban"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white"
              />
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}