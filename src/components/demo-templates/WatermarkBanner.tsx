import { Sparkles } from "lucide-react";

interface WatermarkBannerProps {
  businessName: string;
  agencyShort: string;
  agencyName: string;
  activateWaLink: string;
  dark?: boolean;
}

export function WatermarkBanner({
  businessName,
  agencyShort,
  agencyName,
  activateWaLink,
  dark = false,
}: WatermarkBannerProps) {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none opacity-[0.045] flex flex-wrap items-center justify-center gap-24 -rotate-12 scale-125"
      >
        {Array.from({ length: 12 }).map((_, idx) => (
          <span
            key={idx}
            className={`text-3xl md:text-4xl font-black tracking-widest whitespace-nowrap ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            PROTOTYPE DEMO • {agencyShort}
          </span>
        ))}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-50 bg-slate-950/95 backdrop-blur text-white border-t border-slate-800 px-4 py-3 shadow-2xl">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <div className="flex items-center gap-2 text-xs sm:text-sm">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[11px]">
              <Sparkles className="w-3 h-3" /> {agencyShort} DEMO
            </span>
            <span className="text-slate-200">
              Prototype eksklusif untuk <strong>{businessName}</strong> oleh{" "}
              {agencyName}.
            </span>
          </div>
          <a
            href={activateWaLink}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
          >
            Aktifkan Domain Resmi & Hapus Watermark →
          </a>
        </div>
      </div>
    </>
  );
}
