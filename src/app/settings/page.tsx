"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Crown,
  Gauge,
  Phone,
  Save,
  Sparkles,
  Tag,
} from "lucide-react";

interface WorkspaceData {
  id: number;
  name: string;
  slug: string;
  agencyName: string;
  agencyWa: string;
  plan: string;
  priceLanding: number;
  priceCompany: number;
  priceCustom: number;
  pricingNote: string;
}

interface UsageData {
  monthKey: string;
  leadsFetched: number;
  aiWebCount: number;
  aiWaCount: number;
  imagesGen: number;
}

interface PlanLimit {
  label: string;
  leadsPerMonth: number;
  aiWebPerMonth: number;
  aiWaPerMonth: number;
  priceMonthly: string;
}

function QuotaBar({
  label,
  used,
  limit,
  accent,
}: {
  label: string;
  used: number;
  limit: number;
  accent: string;
}) {
  const isUnlimited = limit < 0;
  const pct = isUnlimited ? 10 : Math.min(100, Math.round((used / limit) * 100));
  const isHigh = !isUnlimited && pct >= 85;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700">{label}</span>
        <span className="font-bold tabular-nums text-slate-900">
          {used} / {isUnlimited ? "∞" : limit}
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            isHigh ? "bg-rose-500" : accent
          }`}
          style={{ width: `${isUnlimited ? 100 : pct}%` }}
        />
      </div>
      <p className="text-[11px] text-slate-500">
        {isUnlimited
          ? "Kuota tidak terbatas pada paket ini."
          : `Sisa ${Math.max(0, limit - used)} untuk bulan ini.`}
      </p>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const [userEmail, setUserEmail] = useState("");
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [limits, setLimits] = useState<PlanLimit | null>(null);

  const [name, setName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [agencyWa, setAgencyWa] = useState("");
  const [priceLanding, setPriceLanding] = useState("750000");
  const [priceCompany, setPriceCompany] = useState("1500000");
  const [priceCustom, setPriceCustom] = useState("3000000");
  const [pricingNote, setPricingNote] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/workspace");
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (res.ok && data.workspace) {
          setUserEmail(data.user?.email || "");
          setWorkspace(data.workspace);
          setUsage(data.usage);
          setLimits(data.limits);
          setName(data.workspace.name || "");
          setAgencyName(data.workspace.agencyName || "");
          setAgencyWa(data.workspace.agencyWa || "");
          setPriceLanding(String(data.workspace.priceLanding ?? 750000));
          setPriceCompany(String(data.workspace.priceCompany ?? 1500000));
          setPriceCustom(String(data.workspace.priceCustom ?? 3000000));
          setPricingNote(data.workspace.pricingNote || "");
        }
      } catch {
        setToast({ type: "err", text: "Gagal memuat pengaturan workspace." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          agencyName,
          agencyWa,
          priceLanding: Number(priceLanding) || 0,
          priceCompany: Number(priceCompany) || 0,
          priceCustom: Number(priceCustom) || 0,
          pricingNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({
          type: "err",
          text: data.error || "Gagal menyimpan pengaturan.",
        });
        return;
      }
      setWorkspace(data.workspace);
      setToast({
        type: "ok",
        text: "Branding & harga jual website berhasil disimpan (langsung dipakai oleh AI).",
      });
    } catch {
      setToast({ type: "err", text: "Gagal terhubung ke server." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
            </Link>
            <div className="h-5 w-px bg-slate-800" />
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold tracking-tight">
                Pengaturan Workspace
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/billing"
              className="text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3 py-1.5 rounded-lg transition"
            >
              Billing
            </Link>
            <span className="hidden sm:inline text-xs text-slate-400">
              {userEmail}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {toast && (
          <div
            className={`mb-5 flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-medium border ${
              toast.type === "ok"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-rose-50 text-rose-800 border-rose-200"
            }`}
          >
            {toast.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500">
            Memuat data workspace...
          </div>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            {/* Form White-Label + Harga Jual Website */}
            <form
              onSubmit={handleSave}
              className="lg:col-span-3 space-y-6"
            >
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div>
                  <h1 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    Branding White-Label
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Identitas ini digunakan pada workspace Anda dan otomatis
                    dipakai oleh AI saat menulis draf penawaran WhatsApp.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Workspace
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nama Agensi / Brand
                    </label>
                    <input
                      type="text"
                      value={agencyName}
                      onChange={(e) => setAgencyName(e.target.value)}
                      placeholder="Contoh: Bintang Digital Agency"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Nomor WhatsApp Agensi (format 628...)
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={agencyWa}
                        onChange={(e) => setAgencyWa(e.target.value)}
                        placeholder="6281234567890"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {workspace && (
                  <p className="text-[11px] text-slate-400">
                    Slug workspace:{" "}
                    <code className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded">
                      {workspace.slug}
                    </code>
                  </p>
                )}
              </div>

              {/* Harga Jual Website (Terhubung ke AI) */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-emerald-600" />
                    Harga Jual Website (Terhubung ke AI)
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Atur tarif jual jasa pembuatan website Anda. AI otomatis
                    menyesuaikan isi penawaran WhatsApp dengan harga dan promo
                    di bawah ini.
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Landing Page (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={priceLanding}
                      onChange={(e) => setPriceLanding(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Web Bisnis / Profil (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={priceCompany}
                      onChange={(e) => setPriceCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Custom / Toko Online (Rp)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={priceCustom}
                      onChange={(e) => setPriceCustom(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Catatan Promo / Bonus / DP (dipakai AI)
                  </label>
                  <textarea
                    rows={2}
                    value={pricingNote}
                    onChange={(e) => setPricingNote(e.target.value)}
                    placeholder="Contoh: Sudah termasuk domain .com & hosting tahun pertama, DP 50%, gratis revisi 2x."
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="pt-1 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "Menyimpan..." : "Simpan Pengaturan"}
                  </button>
                </div>
              </div>
            </form>

            {/* Kuota & Paket */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 h-fit">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-sky-600" />
                    Kuota Bulan Ini
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Periode {usage?.monthKey || "-"}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                  <Crown className="w-3 h-3" />
                  {limits?.label || workspace?.plan || "Free"}
                </span>
              </div>

              {usage && limits && (
                <div className="space-y-4 pt-1">
                  <QuotaBar
                    label="Prospek Google Maps"
                    used={usage.leadsFetched}
                    limit={limits.leadsPerMonth}
                    accent="bg-emerald-500"
                  />
                  <QuotaBar
                    label="Prototype Web AI"
                    used={usage.aiWebCount}
                    limit={limits.aiWebPerMonth}
                    accent="bg-sky-500"
                  />
                  <QuotaBar
                    label="Draf Pesan WA AI"
                    used={usage.aiWaCount}
                    limit={limits.aiWaPerMonth}
                    accent="bg-indigo-500"
                  />
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <p className="text-[11px] text-slate-500">
                  Gambar Cloudflare AI bulan ini:{" "}
                  <strong className="text-slate-800">
                    {usage?.imagesGen ?? 0} gambar
                  </strong>
                  .
                </p>
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-2">
                  <div className="text-[11px]">
                    <p className="font-bold text-slate-800">
                      Butuh kuota lebih?
                    </p>
                    <p className="text-slate-500">Upgrade paket kapan saja.</p>
                  </div>
                  <Link
                    href="/billing"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition shrink-0"
                  >
                    Upgrade Paket
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
