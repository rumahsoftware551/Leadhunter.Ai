"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CreditCard,
  Crown,
  ExternalLink,
  MessageCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";

interface SubscriptionRow {
  id: number;
  planCode: string;
  orderId: string;
  amount: number;
  status: string;
  paymentUrl: string | null;
  periodEnd: string | null;
  paidAt: string | null;
  createdAt: string;
}

const UPGRADE_PLANS = [
  {
    code: "starter",
    name: "Starter",
    price: 99000,
    highlight: false,
    features: [
      "300 prospek Google Maps / bulan",
      "30 prototype website AI / bulan",
      "150 draf WA AI / bulan",
    ],
  },
  {
    code: "pro",
    name: "Pro",
    price: 249000,
    highlight: true,
    features: [
      "1.500 prospek Google Maps / bulan",
      "150 prototype website AI / bulan",
      "800 draf WA AI / bulan",
      "White-label nama agensi & WA",
    ],
  },
  {
    code: "agency",
    name: "Agency Unlimited",
    price: 499000,
    highlight: false,
    features: [
      "Prospek Google Maps tanpa batas",
      "Prototype website AI tanpa batas",
      "Draf WA AI tanpa batas",
      "White-label penuh",
    ],
  },
] as const;

const STATUS_BADGE: Record<string, { label: string; cls: string }> = {
  paid: {
    label: "Lunas",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  pending: {
    label: "Menunggu",
    cls: "bg-amber-50 text-amber-800 border-amber-200",
  },
  expired: {
    label: "Kedaluwarsa",
    cls: "bg-slate-100 text-slate-600 border-slate-200",
  },
  failed: {
    label: "Gagal",
    cls: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BillingPage() {
  const router = useRouter();
  const [plan, setPlan] = useState("free");
  const [history, setHistory] = useState<SubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function loadBilling() {
    setLoading(true);
    try {
      const res = await fetch("/api/billing/history");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (res.ok) {
        setPlan(data.plan || "free");
        setHistory(data.history || []);
      }
    } catch {
      setError("Gagal memuat data tagihan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBilling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleManualOrder(planCode: "starter" | "pro" | "agency") {
    setError("");
    setCheckingOut(`manual-${planCode}`);
    try {
      const res = await fetch("/api/billing/manual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal membuat pesanan manual.");
        return;
      }
      await loadBilling();
      if (data.waConfirmUrl) {
        window.open(data.waConfirmUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setCheckingOut(null);
    }
  }

  async function handleMidtransCheckout(
    planCode: "starter" | "pro" | "agency"
  ) {
    setError("");
    setCheckingOut(`midtrans-${planCode}`);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memulai pembayaran Midtrans.");
        return;
      }
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      }
    } catch {
      setError("Gagal terhubung ke server pembayaran.");
    } finally {
      setCheckingOut(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-slate-950/95 text-white backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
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
                Upgrade & Billing
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/settings"
              className="text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition"
            >
              Pengaturan & Kuota
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div>
            <p className="text-xs text-slate-500 font-medium">
              Paket Aktif Workspace Anda
            </p>
            <div className="flex items-center gap-2 mt-1">
              <Crown className="w-5 h-5 text-amber-500" />
              <h1 className="text-lg font-extrabold uppercase tracking-tight">
                {plan}
              </h1>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Saat ini tersedia <strong>Transfer / QRIS Manual</strong> dengan
            konfirmasi cepat via WhatsApp Admin.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Plan Cards */}
        <section className="grid md:grid-cols-3 gap-5">
          {UPGRADE_PLANS.map((p) => {
            const isCurrent = plan === p.code;
            return (
              <div
                key={p.code}
                className={`rounded-2xl p-6 flex flex-col border shadow-sm transition ${
                  p.highlight
                    ? "bg-slate-950 text-white border-emerald-500/60"
                    : "bg-white text-slate-900 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-bold">{p.name}</h2>
                  {p.highlight && (
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950">
                      Populer
                    </span>
                  )}
                </div>
                <p className="text-2xl font-extrabold mb-4">
                  {formatRupiah(p.price)}
                  <span
                    className={`text-xs font-normal ${
                      p.highlight ? "text-slate-400" : "text-slate-500"
                    }`}
                  >
                    {" "}
                    / 30 hari
                  </span>
                </p>

                <ul className="space-y-2 text-xs flex-1 mb-6">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          p.highlight ? "text-emerald-400" : "text-emerald-600"
                        }`}
                      />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="space-y-2">
                  <button
                    onClick={() => handleManualOrder(p.code)}
                    disabled={checkingOut !== null || isCurrent}
                    className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition disabled:opacity-50 ${
                      p.highlight
                        ? "bg-emerald-400 hover:bg-emerald-300 text-slate-950"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                  >
                    {checkingOut === `manual-${p.code}` ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <MessageCircle className="w-3.5 h-3.5" />
                    )}
                    {isCurrent
                      ? "Paket Aktif"
                      : checkingOut === `manual-${p.code}`
                      ? "Membuat Pesanan..."
                      : "Transfer / QRIS Manual (WA)"}
                  </button>

                  {!isCurrent && (
                    <button
                      onClick={() => handleMidtransCheckout(p.code)}
                      disabled={checkingOut !== null}
                      className={`w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl text-[11px] font-semibold border transition disabled:opacity-50 ${
                        p.highlight
                          ? "border-slate-700 text-slate-300 hover:bg-slate-900"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <CreditCard className="w-3 h-3" />
                      {checkingOut === `midtrans-${p.code}`
                        ? "Membuka Midtrans..."
                        : "Bayar Otomatis (Midtrans)"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        {/* History Table */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Riwayat Transaksi
            </h2>
            <button
              onClick={loadBilling}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="p-6 text-xs text-slate-500">Memuat riwayat...</div>
          ) : history.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada transaksi pembayaran pada workspace ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-4 font-semibold">Order ID</th>
                    <th className="py-3 px-4 font-semibold">Paket</th>
                    <th className="py-3 px-4 font-semibold">Nominal</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Tanggal</th>
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((row) => {
                    const badge =
                      STATUS_BADGE[row.status] || STATUS_BADGE.pending;
                    return (
                      <tr key={row.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                          {row.orderId}
                        </td>
                        <td className="py-3 px-4 font-bold uppercase text-slate-900">
                          {row.planCode}
                        </td>
                        <td className="py-3 px-4 tabular-nums font-semibold">
                          {formatRupiah(row.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {formatDate(row.paidAt || row.createdAt)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {row.status === "pending" && row.paymentUrl ? (
                            <a
                              href={row.paymentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 font-semibold underline"
                            >
                              Konfirmasi <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
