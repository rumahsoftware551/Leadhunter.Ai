import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Eye,
  Flame,
  Globe,
  MapPin,
  MessageCircle,
  Palette,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    icon: Search,
    title: "Google Maps Prospector",
    desc: "Tarik puluhan bisnis lokal per kategori dan kota secara otomatis lengkap dengan skor prioritas, rating, dan validasi nomor WhatsApp.",
    accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    icon: Palette,
    title: "8 Layout Demo Website AI",
    desc: "Hasilkan prototype website profesional yang langsung bisa dibuka klien lewat link khusus tanpa harus coding dari nol.",
    accent: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    icon: Sparkles,
    title: "Gambar Hero Unik (AI)",
    desc: "Terintegrasi Cloudflare Workers AI sehingga tampilan demo terlihat segar, relevan dengan bidang usaha, dan tidak monoton.",
    accent: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: MessageCircle,
    title: "Copywriting WA 1-Klik",
    desc: "Susun draf penawaran WhatsApp natural dengan Gemini AI yang otomatis menyertakan nama bisnis dan tautan preview demo.",
    accent: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  },
  {
    icon: Eye,
    title: "Tracking Klik Demo & Follow-Up",
    desc: "Tahu kapan calon klien membuka link demo Anda, simpan catatan internal, dan jadwalkan tanggal follow-up langsung dari dashboard.",
    accent: "text-sky-400 bg-sky-500/10 border-sky-500/20",
  },
  {
    icon: Globe,
    title: "White-Label Workspace",
    desc: "Setiap akun memiliki ruang kerja terisolasi, template prompt sendiri, serta pengaturan nama agensi dan nomor WA pribadi.",
    accent: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Cari Target Usaha",
    desc: "Masukkan jenis usaha dan kota (misalnya Klinik Kecantikan di Semarang). Sistem langsung memilah bisnis yang belum punya website namun aktif di WhatsApp.",
  },
  {
    num: "02",
    title: "Generate Demo Website",
    desc: "Satu klik untuk membuat landing page preview lengkap dengan copywriting natural, daftar layanan, jam buka, dan FAQ relevan.",
  },
  {
    num: "03",
    title: "Kirim Penawaran & Closing",
    desc: "Kirim pesan WhatsApp yang sudah dipersonalisasi beserta link demo. Pantau siapa saja yang sudah membuka preview untuk diprioritaskan.",
  },
];

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-emerald-500/30">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/welcome" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold tracking-tight text-sm sm:text-base">
                LeadHunter AI
              </span>
              <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-400/95 text-slate-950">
                SaaS
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
            <a href="#fitur" className="hover:text-white transition">
              Fitur
            </a>
            <a href="#cara-kerja" className="hover:text-white transition">
              Cara Kerja
            </a>
            <Link href="/pricing" className="hover:text-white transition">
              Harga
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 hover:text-white border border-slate-800 hover:bg-slate-900 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/20 transition"
            >
              Coba Gratis
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-40 left-1/4 h-[420px] w-[420px] rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute top-20 right-1/4 h-[360px] w-[360px] rounded-full bg-teal-500/10 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-16 sm:pb-24 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <Zap className="w-3.5 h-3.5" />
              Alat Outreach Lengkap untuk Agensi Web & Freelancer
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Cari Prospek Maps, Buat{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                Demo Website AI
              </span>
              , & Closing via WhatsApp.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Berhenti menawarkan jasa website hanya dengan teks panjang. Dengan
              LeadHunter AI, kirimkan link preview website yang sudah dibuatkan
              khusus untuk bisnis calon klien — dalam hitungan detik.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/20 transition"
              >
                Mulai Gratis Sekarang
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-700 hover:border-slate-600 bg-slate-900/70 hover:bg-slate-900 text-white font-semibold text-sm transition"
              >
                Lihat Paket Harga
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Gratis 50 prospek/bulan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Tanpa kartu kredit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Siap pakai dalam 1 menit
              </span>
            </div>
          </div>

          {/* Mock Dashboard Preview */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                  Live Preview Pipeline
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3.5">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                    Prospek Terkumpul
                  </p>
                  <p className="text-2xl font-extrabold mt-1">166</p>
                </div>
                <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-3.5">
                  <p className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    Target Panas
                  </p>
                  <p className="text-2xl font-extrabold text-emerald-400 mt-1">
                    60
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    name: "Klinik Estetika Glow Semarang",
                    meta: "No Web • WA Valid • Skor 100",
                    badge: "Dilihat 4×",
                  },
                  {
                    name: "Kirana Catering & Event",
                    meta: "No Web • 4.9★ (72 ulasan)",
                    badge: "Demo Siap",
                  },
                  {
                    name: "Bengkel Mobil Jaya Abadi",
                    meta: "No Web • WA Valid • Skor 92",
                    badge: "Baru",
                  },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl bg-slate-950/60 border border-slate-800/90 p-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-100 truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                        {item.meta}
                      </p>
                    </div>
                    <span className="shrink-0 text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {item.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section id="cara-kerja" className="border-y border-slate-800/80 bg-slate-900/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
              Alur Kerja Praktis
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Dari Pencarian sampai Closing dalam 3 Langkah
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl bg-slate-950/70 border border-slate-800 p-6 space-y-3"
              >
                <span className="inline-block text-2xl font-black text-emerald-400/90 tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-white">{step.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">
            Fitur Utama
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Semua Kebutuhan Prospecting & Demo dalam Satu Dashboard
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 p-6 transition space-y-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${feat.accent}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">{feat.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-600/25 via-teal-600/15 to-slate-900 border border-emerald-500/30 p-8 sm:p-12 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Siap Mendapatkan Klien Website Pertama Anda Minggu Ini?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto">
            Daftar gratis sekarang, tarik 50 prospek pertama dari Google Maps,
            dan rasakan bedanya mengirim penawaran dengan prototype website asli.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-sm transition"
            >
              Buat Akun Gratis
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-700 bg-slate-950/70 hover:bg-slate-900 text-white font-semibold text-sm transition"
            >
              Bandingkan Paket
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} LeadHunter AI — Platform Prospecting & AI
        Web Prototype untuk Agensi Indonesia.
      </footer>
    </div>
  );
}
