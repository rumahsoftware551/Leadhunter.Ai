"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface AdminSubRow {
  id: number;
  orderId: string;
  workspaceName: string | null;
  ownerEmail: string | null;
  ownerName: string | null;
  planCode: string;
  amount: number;
  status: string;
  paidAt: string | null;
  createdAt: string;
}

const BADGE_MAP: Record<string, string> = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  expired: "bg-slate-100 text-slate-600 border-slate-200",
  failed: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function AdminPage() {
  const router = useRouter();
  const [rows, setRows] = useState<AdminSubRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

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
        setError(data.error || "Gagal memuat data admin.");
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

  async function handleAction(id: number, action: "approve" | "reject") {
    setActingId(id);
    setError("");
    setOkMsg("");
    try {
      const res = await fetch("/api/admin/subscriptions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscriptionId: id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal memproses aksi.");
        return;
      }
      setOkMsg(
        action === "approve"
          ? `Order ${data.orderId} disetujui & paket workspace langsung diaktifkan!`
          : `Order ${data.orderId} ditolak.`
      );
      await loadData();
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setActingId(null);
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
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold tracking-tight">
                Admin — Verifikasi Pembayaran Manual
              </span>
            </div>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white px-3 py-1.5 rounded-lg border border-slate-800 hover:bg-slate-800 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-5">
        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {okMsg && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{okMsg}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h1 className="text-sm font-bold text-slate-900">
              Daftar Pesanan Upgrade ({rows.length})
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Klik <strong>Setujui</strong> setelah transfer/QRIS terkonfirmasi
              untuk mengaktifkan paket workspace selama 30 hari.
            </p>
          </div>

          {loading ? (
            <div className="p-6 text-xs text-slate-500">Memuat data...</div>
          ) : rows.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada pesanan pembayaran masuk.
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
                    <th className="py-3 px-4 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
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
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            BADGE_MAP[r.status] || BADGE_MAP.pending
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {r.status === "pending" ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleAction(r.id, "approve")}
                              disabled={actingId === r.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Setujui
                            </button>
                            <button
                              onClick={() => handleAction(r.id, "reject")}
                              disabled={actingId === r.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold disabled:opacity-50"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400">Selesai</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
