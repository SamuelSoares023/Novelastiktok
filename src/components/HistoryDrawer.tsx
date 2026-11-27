"use client";

import React from "react";
import { Clock, Film, Trash2, X } from "lucide-react";
import { GeneratedStory } from "@/types/story";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stories: GeneratedStory[];
  onSelect: (story: GeneratedStory) => void;
  onDelete: (id: string) => void;
}

export default function HistoryDrawer({
  isOpen,
  onClose,
  stories,
  onSelect,
  onDelete,
}: HistoryDrawerProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-stretch sm:justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-navy-900 border-t sm:border-t-0 sm:border-l border-slate-800 rounded-t-3xl sm:rounded-none max-h-[85dvh] sm:max-h-none sm:h-full flex flex-col shadow-2xl safe-bottom"
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden w-12 h-1.5 rounded-full bg-slate-700 mx-auto mt-3" />

        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-white">Histórico de Roteiros</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar histórico"
            className="w-10 h-10 rounded-xl hover:bg-navy-800 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {stories.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              Nenhum roteiro salvo ainda. Crie sua primeira história para ela aparecer aqui!
            </div>
          ) : (
            stories.map((st) => (
              <div
                key={st.id}
                onClick={() => {
                  onSelect(st);
                  onClose();
                }}
                className="p-4 rounded-2xl bg-navy-950/80 hover:bg-navy-800/80 active:scale-[0.99] border border-slate-800 hover:border-purple-500/40 cursor-pointer transition group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1">
                      <span className="uppercase font-bold text-pink-400">{st.mode}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1">
                        <Film className="w-3 h-3" /> {st.chapters.length} cap.
                      </span>
                      <span>•</span>
                      <span>{new Date(st.createdAt).toLocaleDateString("pt-BR")}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">
                      {st.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{st.synopsis}</p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(st.id);
                    }}
                    className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:text-red-400 hover:bg-red-500/10"
                    title="Apagar"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
