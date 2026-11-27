"use client";

import React from "react";
import { Clapperboard, Film, Loader2, Minus, Plus, Sparkles } from "lucide-react";
import { AspectRatio } from "@/types/story";
import { STORY_SCENARIOS, STORY_TONES } from "@/data/characters";

interface StoryFormProps {
  mode: "storytelling" | "historia";
  topic: string;
  setTopic: (v: string) => void;
  scenario: string;
  setScenario: (v: string) => void;
  tone: string;
  setTone: (v: string) => void;
  chaptersCount: number;
  setChaptersCount: (v: number) => void;
  durationSeconds: number;
  setDurationSeconds: (v: number) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (v: AspectRatio) => void;
  canSubmit: boolean;
  isGenerating: boolean;
  onSubmit: () => void;
}

export default function StoryForm({
  mode,
  topic,
  setTopic,
  scenario,
  setScenario,
  tone,
  setTone,
  chaptersCount,
  setChaptersCount,
  durationSeconds,
  setDurationSeconds,
  aspectRatio,
  setAspectRatio,
  canSubmit,
  isGenerating,
  onSubmit,
}: StoryFormProps) {
  const accentBtn =
    mode === "storytelling"
      ? "from-pink-600 via-fuchsia-600 to-purple-600 shadow-pink-600/25 hover:from-pink-500 hover:to-purple-500"
      : "from-violet-600 via-purple-600 to-indigo-600 shadow-purple-600/25 hover:from-violet-500 hover:to-indigo-500";

  return (
    <div className="rounded-3xl bg-navy-900/90 border border-slate-800 p-4 sm:p-6 space-y-5 shadow-xl">
      <div className="flex items-center gap-2.5">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            mode === "storytelling"
              ? "bg-pink-500/20 text-pink-400 border border-pink-500/30"
              : "bg-purple-500/20 text-purple-400 border border-purple-500/30"
          }`}
        >
          <Clapperboard className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-white">Configurar Episódio</h3>
          <p className="text-xs text-slate-400">
            Defina capítulos, clima da história e formato para TikTok/Reels.
          </p>
        </div>
      </div>

      {/* Topic / Idea (16px on mobile avoids browser auto-zoom) */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
          Ideia ou Tema da História (opcional — deixe vazio para a IA criar)
        </label>
        <textarea
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          rows={3}
          placeholder="Ex: O Abacate tenta convencer a Batata a treinar às 5h da manhã enquanto o Maracujá perde a paciência..."
          className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 resize-none"
        />
      </div>

      {/* Scenario */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1.5">Cenário Principal</label>
        <select
          value={scenario}
          onChange={(e) => setScenario(e.target.value)}
          className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-4 py-3 min-h-[48px] text-base sm:text-sm text-white"
        >
          {STORY_SCENARIOS.map((sc) => (
            <option key={sc} value={sc}>
              {sc}
            </option>
          ))}
        </select>
      </div>

      {/* Tone Pills */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-2">Tom & Estilo Viral</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {STORY_TONES.map((t) => {
            const active = tone === t.label;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTone(t.label)}
                className={`text-left p-3 min-h-[68px] rounded-2xl border transition active:scale-[0.98] ${
                  active
                    ? "bg-purple-500/20 border-purple-400 text-white"
                    : "bg-navy-950/70 border-slate-800 text-slate-300 hover:border-slate-600"
                }`}
              >
                <div className="text-xs font-bold">{t.label}</div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">{t.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chapters Stepper (- / +) + Slider (1 to 12) + Duration + Aspect Ratio */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
        <div className="rounded-2xl bg-navy-950/80 border border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-300">Capítulos</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setChaptersCount(Math.max(1, chaptersCount - 1))}
                aria-label="Diminuir capítulos"
                className="w-11 h-11 rounded-xl bg-navy-900 border border-slate-700 active:scale-95 flex items-center justify-center text-white disabled:opacity-35"
                disabled={chaptersCount <= 1}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="min-w-[44px] text-center text-base font-extrabold text-purple-300">
                {chaptersCount}
              </span>
              <button
                type="button"
                onClick={() => setChaptersCount(Math.min(12, chaptersCount + 1))}
                aria-label="Aumentar capítulos"
                className="w-11 h-11 rounded-xl bg-navy-900 border border-slate-700 active:scale-95 flex items-center justify-center text-white disabled:opacity-35"
                disabled={chaptersCount >= 12}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <input
            type="range"
            min={1}
            max={12}
            value={chaptersCount}
            onChange={(e) => setChaptersCount(Number(e.target.value))}
            className="w-full accent-purple-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500">
            <span>1 cena</span>
            <span>6 cenas</span>
            <span>12 cenas</span>
          </div>
        </div>

        <div className="rounded-2xl bg-navy-950/80 border border-slate-800 p-4 flex flex-col justify-between">
          <span className="block text-xs font-semibold text-slate-300 mb-2.5">
            Duração por Capítulo
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[5, 8].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setDurationSeconds(sec)}
                className={`min-h-[46px] rounded-xl text-xs font-bold border transition active:scale-95 ${
                  durationSeconds === sec
                    ? "bg-purple-500/20 border-purple-400 text-white"
                    : "bg-navy-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {sec} segundos
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-navy-950/80 border border-slate-800 p-4 flex flex-col justify-between">
          <span className="block text-xs font-semibold text-slate-300 mb-2.5">
            Formato do Vídeo
          </span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: "9:16", label: "9:16 TikTok" },
                { value: "16:9", label: "16:9 YouTube" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setAspectRatio(opt.value)}
                className={`min-h-[46px] rounded-xl text-xs font-bold border transition active:scale-95 flex items-center justify-center gap-1.5 ${
                  aspectRatio === opt.value
                    ? "bg-purple-500/20 border-purple-400 text-white"
                    : "bg-navy-900 border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                <Film className="w-3.5 h-3.5" />
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="button"
        disabled={!canSubmit || isGenerating}
        onClick={onSubmit}
        className={`w-full min-h-[54px] py-4 px-4 rounded-2xl font-bold text-sm sm:text-base text-white bg-gradient-to-r ${accentBtn} shadow-lg transition active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-45 disabled:cursor-not-allowed`}
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin shrink-0" />
            <span>
              Escrevendo {chaptersCount} {chaptersCount === 1 ? "capítulo" : "capítulos"}...
            </span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>Gerar Roteiro e Estúdio de Vídeo</span>
          </>
        )}
      </button>
    </div>
  );
}
