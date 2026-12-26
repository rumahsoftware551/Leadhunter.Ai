"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Crown,
  Download,
  ExternalLink,
  FileCode2,
  Lock,
  Sparkles,
} from "lucide-react";

interface LeadRow {
  id: number;
  businessName: string;
  category: string | null;
  phoneWa: string | null;
  prototypeSlug: string | null;
  demoViews: number;
  status: string;
}

export default function ExportsPage() {
  const router = useRouter();
  const [plan, setPlan] = useState("free");
  const [leads, setLeads] = useState<LeadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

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
        if (leadsRes.ok && Array.isArray(leadsData?.leads)) {
          setLeads(
            leadsData.leads.filter((l: LeadRow) => Boolean(l.prototypeSlug))
          );
        }
      } catch {
        setError("Gagal memuat daftar prototype website.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const isFree = plan === "free";

  async function handleDownload(lead: LeadRow) {
    setError("");
    setDownloadingId(lead.id);
    try {
      const res = await fetch(`/api/leads/${lead.id}/export-html`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || "Gagal mengunduh file HTML.");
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
    } catch {
      setError("Gagal terhubung ke server.");
    } finally {
      setDownloadingId(null);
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
              <FileCode2 className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-bold tracking-tight">
                Export Website HTML
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-1 rounded-full bg-amber-400/95 text-slate-950">
            <Crown className="w-3 h-3" /> {plan}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {isFree && (
          <div className="rounded-2xl bg-slate-950 text-white p-6 flex flex-wrap items-center justify-between gap-4 border border-amber-400/40">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Lock className="w-3.5 h-3.5" /> Fitur Khusus Paket Berbayar
              </div>
              <h1 className="text-base font-extrabold">
                Export HTML Siap Deploy (Tanpa Watermark)
              </h1>
              <p className="text-xs text-slate-300">
                Upgrade ke paket <strong>Starter</strong>, <strong>Pro</strong>,
                atau <strong>Agency</strong> untuk mengunduh setiap prototype
                menjadi file HTML utuh siap upload ke cPanel, Netlify, atau
                Cloudflare Pages.
              </p>
            </div>
            <Link
              href="/billing"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-bold transition"
            >
              <Sparkles className="w-4 h-4" /> Upgrade Paket
            </Link>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Prototype Siap Export ({leads.length})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                File HTML sudah dilengkapi SEO dasar, tombol WhatsApp klien,
                tampilan responsif HP, dan tanpa watermark.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-6 text-xs text-slate-500">Memuat daftar...</div>
          ) : leads.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada prototype website yang dibuat. Klik{" "}
              <strong>Generate Web AI</strong> di Dashboard terlebih dahulu.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {leads.map((lead) => (
                <div
                  key={lead.id}
                  className="px-6 py-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {lead.businessName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {lead.category || "Bisnis Lokal"} &bull;{" "}
                      {lead.demoViews || 0}x dilihat
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/exports/${lead.id}/edit`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 hover:text-slate-950 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 transition"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/demo/${lead.prototypeSlug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> Preview
                    </Link>
                    {isFree ? (
                      <Link
                        href="/billing"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 px-3.5 py-2 rounded-xl transition"
                      >
                        <Lock className="w-3.5 h-3.5" /> Upgrade
                      </Link>
                    ) : (
                      <button
                        onClick={() => handleDownload(lead)}
                        disabled={downloadingId === lead.id}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 rounded-xl transition disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {downloadingId === lead.id
                          ? "Memproses..."
                          : "Download HTML"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-5 text-xs text-slate-600 space-y-1.5">
          <p className="font-bold text-slate-900">
            Cara cepat meng-online-kan file HTML hasil download:
          </p>
          <p>
            1. Ubah nama file hasil download menjadi{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">index.html</code>
            .
          </p>
          <p>
            2. Upload ke <strong>Netlify Drop</strong>,{" "}
            <strong>Cloudflare Pages</strong>, atau folder{" "}
            <code className="bg-slate-100 px-1.5 py-0.5 rounded">public_html</code>{" "}
            di cPanel hosting.
          </p>
          <p>
            3. Sambungkan domain custom klien (<code>A</code> /{" "}
            <code>CNAME</code> record) — SSL <code>https://</code> otomatis aktif.
          </p>
        </section>
      </main>
    </div>
  );
}
