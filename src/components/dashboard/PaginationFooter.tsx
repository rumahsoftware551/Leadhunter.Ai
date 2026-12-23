"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationFooterProps {
  safePage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  onPageSizeChange: (size: number) => void;
  onPrev: () => void;
  onNext: () => void;
}

export function PaginationFooter({
  safePage,
  pageSize,
  totalItems,
  totalPages,
  onPageSizeChange,
  onPrev,
  onNext,
}: PaginationFooterProps) {
  if (totalItems === 0) return null;

  return (
    <div className="px-4 py-3 border-t border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
      <div className="flex items-center gap-2">
        <span>
          Menampilkan{" "}
          <strong className="text-slate-700 tabular-nums">
            {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, totalItems)}
          </strong>{" "}
          dari{" "}
          <strong className="text-slate-700 tabular-nums">{totalItems}</strong>{" "}
          prospek
        </span>
        <select
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="ml-2 px-2 py-1 rounded-md border border-slate-200 bg-white text-slate-700 text-xs focus:outline-none"
        >
          <option value={15}>15 / hal</option>
          <option value={20}>20 / hal</option>
          <option value={50}>50 / hal</option>
          <option value={100}>100 / hal</option>
        </select>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={onPrev}
          disabled={safePage <= 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 transition"
        >
          <ChevronLeft className="w-3.5 h-3.5" /> Prev
        </button>
        <span className="px-3 py-1 font-semibold text-slate-700 tabular-nums">
          {safePage} / {totalPages}
        </span>
        <button
          onClick={onNext}
          disabled={safePage >= totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium hover:bg-slate-100 disabled:opacity-40 transition"
        >
          Next <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
