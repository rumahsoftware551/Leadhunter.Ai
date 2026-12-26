"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CreditCard,
  FileCode2,
  Settings,
  ShieldCheck,
  Wallet,
} from "lucide-react";

export default function SaasNavButtons() {
  const [role, setRole] = useState<string>("user");

  useEffect(() => {
    let active = true;
    fetch("/api/workspace")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.user?.role) {
          setRole(data.user.role);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Link
        href="/exports"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition"
      >
        <FileCode2 className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden lg:inline">Export Web</span>
      </Link>
      <Link
        href="/billing"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 px-3 py-1.5 rounded-lg transition"
      >
        <CreditCard className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Billing</span>
      </Link>
      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-200 hover:text-white px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-slate-600 transition"
      >
        <Settings className="w-3.5 h-3.5 text-sky-400" />
        <span className="hidden md:inline">Pengaturan</span>
      </Link>
      {role === "admin" && (
        <>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-400/40 hover:border-amber-300 transition"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
          <Link
            href="/admin/finance"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 hover:text-emerald-200 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-400/40 hover:border-emerald-300 transition"
          >
            <Wallet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Finance</span>
          </Link>
        </>
      )}
    </>
  );
}
