"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";

interface FinanceRow {
  id: number;
  orderId: string;
  workspaceName: string | null;
  ownerEmail: string | null;
  ownerName: string | null;
  planCode: string;
  amount: number;
  status: string;
  paidAt: string | null;
  periodEnd: string | null;
  createdAt: string;
}

const BADGE_MAP: Record<string, { label: string; cls: string }> = {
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

function getMonthKey(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function AdminFinancePage() {
  const router = useRouter();
  const [rows, setRows] = useState<FinanceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/subscriptions");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memuat laporan keuangan.");
        return;
      }
      setRows(data.subscriptions || []);
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentMonth = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  }, []);

  const summary = useMemo(() => {
    const paidRows = rows.filter((r) => r.status === "paid");
    const pendingRows = rows.filter((r) => r.status === "pending");
    const totalRevenue = paidRows.reduce((acc, r) => acc + (r.amount || 0), 0);
    const monthRevenue = paidRows
      .filter((r) => getMonthKey(r.paidAt || r.createdAt) === currentMonth)
      .reduce((acc, r) => acc + (r.amount || 0), 0);
    const pendingAmount = pendingRows.reduce(
      (acc, r) => acc + (r.amount || 0),
      0
    );

    const byPlan = ["starter", "pro", "agency"].map((code) => {
      const list = paidRows.filter((r) => r.planCode === code);
      return {
        code,
        count: list.length,
        total: list.reduce((acc, r) => acc + (r.amount || 0), 0),
      };
    });

    return {
      totalRevenue,
      monthRevenue,
      pendingAmount,
      pendingCount: pendingRows.length,
      paidCount: paidRows.length,
      byPlan,
    };
  }, [rows, currentMonth]);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return rows;
    return rows.filter((r) => r.status === statusFilter);
  }, [rows, statusFilter]);

  function handleExportCsv() {
    const header = [
      "Order ID",
      "Workspace",
      "Email",
      "Paket",
      "Nominal",
      "Status",
      "Tanggal Bayar",
      "Berakhir",
    ];
    const lines = filtered.map((r) => [
      r.orderId,
      (r.workspaceName || "").replace(/,/g, " "),
      r.ownerEmail || "",
      r.planCode,
      String(r.amount),
      r.status,
      formatDate(r.paidAt || r.createdAt),
      formatDate(r.periodEnd),
    ]);
    const csv = [header, ...lines].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leadhunter-finance-${currentMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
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
              <Wallet className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold tracking-tight">
                Finance — Laporan Pemasukan
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 px-3 py-1.5 rounded-lg border border-amber-400/40 hover:bg-amber-500/10 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Verifikasi
            </Link>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" /> CSV
            </button>
            <button
              onClick={loadData}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium">Total Omzet (Lunas)</span>
              <Wallet className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 tabular-nums">
              {formatRupiah(summary.totalRevenue)}
            </p>
            <p className="text-[11px] text-emerald-700 mt-1">
              {summary.paidCount} transaksi terkonfirmasi
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium">Omzet Bulan Ini</span>
              <TrendingUp className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 tabular-nums">
              {formatRupiah(summary.monthRevenue)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Periode {currentMonth}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium">Menunggu Verifikasi</span>
              <Clock className="w-4 h-4 text-amber-500" />
            </div>
            <p className="text-xl font-extrabold text-amber-700 tabular-nums">
              {formatRupiah(summary.pendingAmount)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {summary.pendingCount} pesanan pending
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-medium">Transaksi Lunas</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 tabular-nums">
              {summary.paidCount}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Dari total {rows.length} pesanan
            </p>
          </div>
        </section>

        {/* Breakdown per Paket */}
        <section className="grid md:grid-cols-3 gap-4">
          {summary.byPlan.map((item) => (
            <div
              key={item.code}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  Paket {item.code}
                </p>
                <p className="text-base font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {formatRupiah(item.total)}
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                {item.count} lunas
              </span>
            </div>
          ))}
        </section>

        {/* Tabel Riwayat */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-sm font-bold text-slate-900">
              Riwayat Transaksi ({filtered.length})
            </h1>
            <div className="flex items-center gap-1.5">
              {[
                { key: "all", label: "Semua" },
                { key: "paid", label: "Lunas" },
                { key: "pending", label: "Menunggu" },
                { key: "failed", label: "Gagal" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition ${
                    statusFilter === tab.key
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-6 text-xs text-slate-500">Memuat data...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada transaksi pada filter ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                    <th className="py-3 px-4 font-semibold">Order ID</th>
                    <th className="py-3 px-4 font-semibold">Akun / Workspace</th>
                    <th className="py-3 px-4 font-semibold">Paket</th>
                    <th className="py-3 px-4 font-semibold">Nominal</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((r) => {
                    const badge = BADGE_MAP[r.status] || BADGE_MAP.pending;
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-700">
                          {r.orderId}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">
                            {r.workspaceName || "-"}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {r.ownerEmail || r.ownerName || "-"}
                          </p>
                        </td>
                        <td className="py-3 px-4 font-bold uppercase text-slate-900">
                          {r.planCode}
                        </td>
                        <td className="py-3 px-4 font-semibold tabular-nums">
                          {formatRupiah(r.amount)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {formatDate(r.paidAt || r.createdAt)}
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
