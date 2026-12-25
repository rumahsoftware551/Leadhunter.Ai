import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Crown, Sparkles } from "lucide-react";

const PLANS = [
  {
    code: "free",
    name: "Free Trial",
    price: "Gratis",
    period: "selamanya",
    desc: "Cocok untuk mencoba alur pencarian Maps dan membuat prototype pertama.",
    highlight: false,
    cta: "Mulai Gratis",
    features: [
      "50 prospek Google Maps / bulan",
      "5 prototype website AI / bulan",
      "20 draf pesan WhatsApp AI / bulan",
      "Tracking klik link demo",
      "Catatan internal & jadwal follow-up",
    ],
  },
  {
    code: "starter",
    name: "Starter",
    price: "Rp 99.000",
    period: "/ bulan",
    desc: "Pas untuk freelancer web pemula yang rutin mengirim penawaran harian.",
    highlight: false,
    cta: "Pilih Starter",
    features: [
      "300 prospek Google Maps / bulan",
      "30 prototype website AI / bulan",
      "150 draf pesan WhatsApp AI / bulan",
      "Semua 8 layout website demo",
      "Manajemen template prompt WA",
      "Export CSV prospek",
    ],
  },
  {
    code: "pro",
    name: "Pro",
    price: "Rp 249.000",
    period: "/ bulan",
    desc: "Pilihan utama untuk agensi kecil & tim sales yang butuh volume tinggi.",
    highlight: true,
    badge: "Paling Populer",
    cta: "Pilih Pro",
    features: [
      "1.500 prospek Google Maps / bulan",
      "150 prototype website AI / bulan",
      "800 draf pesan WhatsApp AI / bulan",
      "Gambar hero unik (Cloudflare AI)",
      "White-label nama agensi & WA",
      "Prioritas dukungan teknis",
    ],
  },
  {
    code: "agency",
    name: "Agency Unlimited",
    price: "Rp 499.000",
    period: "/ bulan",
    desc: "Kuota tanpa batas untuk studio web & agency berskala besar.",
    highlight: false,
    cta: "Pilih Agency",
    features: [
      "Prospek Google Maps tanpa batas",
      "Prototype website AI tanpa batas",
      "Draf pesan WhatsApp AI tanpa batas",
      "White-label penuh per workspace",
      "Siap integrasi domain kustom",
      "Dukungan onboarding prioritas",
    ],
  },
];

const FAQS = [
  {
    q: "Apakah saya harus pakai kartu kredit untuk mencoba Free Trial?",
    a: "Tidak. Anda cukup mendaftar dengan email dan langsung mendapatkan kuota 50 prospek, 5 prototype web AI, dan 20 draf WA AI setiap bulan.",
  },
  {
    q: "Bagaimana cara pembayaran saat saya upgrade paket?",
    a: "Pembayaran mendukung QRIS, Transfer Virtual Account, dan e-wallet Indonesia. Setelah pembayaran terkonfirmasi, kuota workspace Anda akan otomatis bertambah.",
  },
  {
    q: "Apakah data prospek saya aman dan tidak terlihat pengguna lain?",
    a: "Ya. Setiap akun memiliki workspace terisolasi dengan filter database ketat per workspaceId sehingga seluruh prospek, catatan, dan template prompt hanya bisa diakses oleh akun Anda.",
  },
  {
    q: "Bisakah saya mengganti paket kapan saja?",
    a: "Tentu. Anda bisa upgrade atau kembali ke paket lain di akhir periode tagihan tanpa kehilangan data prospek yang sudah tersimpan.",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/welcome" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold tracking-tight text-sm sm:text-base">
              LeadHunter AI
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/welcome"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Beranda
            </Link>
            <Link
              href="/login"
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 border border-slate-800 hover:bg-slate-900 transition"
            >
              Masuk
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
            Harga Transparan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Pilih Paket Sesuai Target Closing Anda
          </h1>
          <p className="text-sm text-slate-400">
            Mulai dari gratis untuk uji coba. Upgrade kapan saja saat jumlah
            prospek dan tim Anda berkembang.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.code}
              className={`rounded-3xl p-6 flex flex-col border transition ${
                plan.highlight
                  ? "bg-gradient-to-b from-emerald-950/60 to-slate-900 border-emerald-500/60 shadow-2xl shadow-emerald-500/10"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-bold text-white flex items-center gap-1.5">
                  {plan.highlight && (
                    <Crown className="w-4 h-4 text-amber-400" />
                  )}
                  {plan.name}
                </h2>
                {plan.badge && (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-400 text-slate-950">
                    {plan.badge}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1 mb-2">
                <span className="text-3xl font-extrabold tracking-tight">
                  {plan.price}
                </span>
                <span className="text-xs text-slate-400">{plan.period}</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-6">
                {plan.desc}
              </p>

              <ul className="space-y-2.5 text-xs text-slate-200 flex-1 mb-6">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={`/register?plan=${plan.code}`}
                className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold transition ${
                  plan.highlight
                    ? "bg-emerald-400 hover:bg-emerald-300 text-slate-950"
                    : "bg-slate-800 hover:bg-slate-700 text-white border border-slate-700"
                }`}
              >
                {plan.cta}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <section className="max-w-3xl mx-auto mt-20 space-y-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-center mb-6">
            Pertanyaan yang Sering Diajukan
          </h2>
          {FAQS.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-2xl bg-slate-900/60 border border-slate-800 p-5"
            >
              <summary className="cursor-pointer list-none font-bold text-sm text-white flex items-center justify-between gap-4">
                <span>{faq.q}</span>
                <span className="text-emerald-400 text-lg leading-none group-open:rotate-45 transition">
                  +
                </span>
              </summary>
              <p className="mt-3 text-xs sm:text-sm text-slate-400 leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </section>
      </main>
    </div>
  );
}
