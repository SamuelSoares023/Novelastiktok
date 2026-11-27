"use client";

import React, { useEffect, useState } from "react";
import { Check, KeyRound, Settings, ShieldCheck, X } from "lucide-react";
import { UserSettings } from "@/types/story";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: UserSettings;
  hasServerKey: boolean;
  onSave: (updated: UserSettings) => void;
}

export default function SettingsModal({
  isOpen,
  onClose,
  settings,
  hasServerKey,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<UserSettings>(settings);

  useEffect(() => {
    if (isOpen) setDraft(settings);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-navy-900 border-t sm:border border-slate-700 p-5 sm:p-6 shadow-2xl space-y-5 max-h-[90dvh] overflow-y-auto safe-bottom"
      >
        {/* Mobile Drag Handle */}
        <div className="sm:hidden w-12 h-1.5 rounded-full bg-slate-700 mx-auto -mt-1 mb-2" />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Configurações da API Gemini</h3>
              <p className="text-xs text-slate-400">
                Ajuste modelos ou informe uma chave temporária.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-10 h-10 rounded-xl hover:bg-navy-800 flex items-center justify-center text-slate-400 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Server Key Status */}
        <div
          className={`rounded-2xl p-3.5 border text-xs flex items-center gap-2.5 ${
            hasServerKey
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-200"
              : "bg-amber-500/10 border-amber-500/30 text-amber-200"
          }`}
        >
          <ShieldCheck className="w-5 h-5 shrink-0" />
          <div>
            {hasServerKey ? (
              <span>
                <strong>GEMINI_API_KEY ativa no servidor Vercel.</strong> Só cole abaixo se quiser substituir temporariamente.
              </span>
            ) : (
              <span>
                Nenhuma <code>GEMINI_API_KEY</code> no servidor. Configure na Vercel ou cole sua chave abaixo.
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-purple-400" />
              Chave API Gemini (Opcional)
            </label>
            <input
              type="password"
              value={draft.customApiKey}
              onChange={(e) => setDraft({ ...draft, customApiKey: e.target.value })}
              placeholder="AIzaSy..."
              className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-4 py-3 min-h-[48px] text-base sm:text-sm text-white placeholder:text-slate-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Modelo de Roteiro (Texto)
              </label>
              <input
                type="text"
                value={draft.textModel}
                onChange={(e) => setDraft({ ...draft, textModel: e.target.value })}
                placeholder="gemini-3.8-flash"
                className="w-full rounded-xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-3.5 py-2.5 min-h-[46px] text-base sm:text-xs font-mono text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Modelo de Personagem 3D (Imagem)
              </label>
              <input
                type="text"
                value={draft.imageModel}
                onChange={(e) => setDraft({ ...draft, imageModel: e.target.value })}
                placeholder="gemini-3.1-flash-image"
                className="w-full rounded-xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-3.5 py-2.5 min-h-[46px] text-base sm:text-xs font-mono text-white"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Exemplos: <code>gemini-3.1-flash-image</code> ou <code>imagen-3.0-generate-002</code>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Modelo de Vídeo (Capítulos)
              </label>
              <input
                type="text"
                value={draft.videoModel}
                onChange={(e) => setDraft({ ...draft, videoModel: e.target.value })}
                placeholder="veo-3.0-generate-001"
                className="w-full rounded-xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-3.5 py-2.5 min-h-[46px] text-base sm:text-xs font-mono text-white"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Exemplos: <code>veo-3.0-generate-001</code>, <code>veo-3.0-fast-generate-001</code> ou <code>veo-2.0-generate-001</code>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-navy-800/70 hover:bg-navy-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 active:scale-95 text-white shadow-lg"
            >
              <Check className="w-4 h-4" /> Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
