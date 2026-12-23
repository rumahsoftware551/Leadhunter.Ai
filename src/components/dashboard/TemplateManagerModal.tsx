"use client";

import type { FormEvent } from "react";
import {
  Settings2,
  X,
  Pencil,
  Plus,
  Save,
  Star as StarIcon,
  Trash2,
} from "lucide-react";
import type { PromptTemplate } from "@/db/schema";

interface TemplateManagerModalProps {
  templates: PromptTemplate[];
  editingTplId: number | null;
  tplTitle: string;
  tplInstruction: string;
  savingTpl: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  onResetForm: () => void;
  onTitleChange: (val: string) => void;
  onInstructionChange: (val: string) => void;
  onSetDefault: (id: number) => void;
  onStartEdit: (tpl: PromptTemplate) => void;
  onDelete: (id: number) => void;
}

export function TemplateManagerModal({
  templates,
  editingTplId,
  tplTitle,
  tplInstruction,
  savingTpl,
  onClose,
  onSubmit,
  onResetForm,
  onTitleChange,
  onInstructionChange,
  onSetDefault,
  onStartEdit,
  onDelete,
}: TemplateManagerModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-amber-400" />
              Manajemen Template Prompt WA
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Atur preset gaya bahasa Gemini AI untuk penawaran WhatsApp.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 flex-1">
          <form
            onSubmit={onSubmit}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                {editingTplId ? (
                  <>
                    <Pencil className="w-3.5 h-3.5 text-indigo-600" /> Edit
                    Template
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 text-emerald-600" /> Tambah
                    Template Baru
                  </>
                )}
              </p>
              {editingTplId && (
                <button
                  type="button"
                  onClick={onResetForm}
                  className="text-[11px] text-slate-500 hover:text-slate-700 underline"
                >
                  Batal edit
                </button>
              )}
            </div>
            <input
              type="text"
              value={tplTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Nama preset (mis. Ramah & Santai UMKM)"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <textarea
              rows={3}
              value={tplInstruction}
              onChange={(e) => onInstructionChange(e.target.value)}
              placeholder="Instruksi gaya bahasa untuk Gemini AI..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingTpl}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                {savingTpl
                  ? "Menyimpan..."
                  : editingTplId
                  ? "Simpan Perubahan"
                  : "Tambah Template"}
              </button>
            </div>
          </form>

          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Daftar Template ({templates.length})
            </p>
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-slate-900">
                      {tpl.title}
                    </span>
                    {tpl.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        <StarIcon className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                        Default
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!tpl.isDefault && (
                      <button
                        onClick={() => onSetDefault(tpl.id)}
                        className="px-2 py-1 rounded-md text-[10px] font-semibold bg-slate-100 hover:bg-amber-100 text-slate-600 hover:text-amber-800 transition"
                      >
                        Jadikan Default
                      </button>
                    )}
                    <button
                      onClick={() => onStartEdit(tpl)}
                      title="Edit"
                      className="p-1.5 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(tpl.id)}
                      title="Hapus"
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                  {tpl.systemInstruction}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
