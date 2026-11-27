"use client";

import React, { useState } from "react";
import { ArrowDown, Check, Shuffle, Sparkles, Trash2 } from "lucide-react";
import { Character, CharacterCategory } from "@/types/story";
import CharacterAvatar from "./CharacterAvatar";

interface CharacterCatalogProps {
  characters: Character[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onRandomize: () => void;
  onDeleteCustom?: (id: string) => void;
  onContinueToForm?: () => void;
  minSelection?: number;
  maxSelection?: number;
}

type FilterTab = "todos" | CharacterCategory | "custom";

export default function CharacterCatalog({
  characters,
  selectedIds,
  onToggleSelect,
  onRandomize,
  onDeleteCustom,
  onContinueToForm,
  minSelection = 4,
  maxSelection = 6,
}: CharacterCatalogProps) {
  const [filter, setFilter] = useState<FilterTab>("todos");

  const filtered = characters.filter((c) => {
    if (filter === "todos") return true;
    if (filter === "custom") return Boolean(c.isCustom);
    return c.category === filter;
  });

  const selectedChars = characters.filter((c) => selectedIds.includes(c.id));
  const customCount = characters.filter((c) => c.isCustom).length;
  const count = selectedIds.length;
  const isReady = count >= minSelection && count <= maxSelection;

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "todos", label: "Todos" },
    { id: "fruta", label: "Frutas" },
    { id: "legume", label: "Legumes" },
    { id: "raiz", label: "Raízes" },
    ...(customCount > 0 ? [{ id: "custom" as FilterTab, label: `Meus 3D (${customCount})` }] : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h3 className="text-base font-bold text-white flex flex-wrap items-center gap-2">
            Escolha o Elenco
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                isReady
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                  : "bg-pink-500/15 text-pink-300 border-pink-500/30"
              }`}
            >
              {count} / {maxSelection}
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Toque em {minSelection} a {maxSelection} personagens para o episódio.
          </p>
        </div>

        <button
          type="button"
          onClick={onRandomize}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 min-h-[44px] rounded-xl bg-navy-800 hover:bg-navy-700 active:scale-95 text-pink-300 border border-pink-500/30 transition"
        >
          <Shuffle className="w-4 h-4" />
          Sortear
        </button>
      </div>

      {/* Selected Cast Summary Bar with Mobile Quick Jump */}
      {selectedChars.length > 0 && (
        <div className="rounded-2xl bg-navy-950/85 border border-slate-800 px-3 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <div className="flex -space-x-2 shrink-0">
              {selectedChars.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onToggleSelect(ch.id)}
                  title={`Remover ${ch.name}`}
                  className="rounded-xl ring-2 ring-navy-950 active:scale-95 transition"
                >
                  <CharacterAvatar character={ch} size="sm" />
                </button>
              ))}
            </div>
            <span className="text-[11px] text-slate-400 whitespace-nowrap pl-1">
              {isReady
                ? "Elenco pronto!"
                : `Faltam ${minSelection - count}`}
            </span>
          </div>

          {isReady && onContinueToForm && (
            <button
              type="button"
              onClick={onContinueToForm}
              className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-3 py-2 min-h-[38px] rounded-xl bg-pink-500/20 text-pink-300 border border-pink-500/35 active:scale-95 transition"
            >
              Configurar <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Category Filter Pills (44px touch height) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
        {tabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 min-h-[40px] rounded-full text-xs font-semibold whitespace-nowrap transition active:scale-95 border ${
                active
                  ? "bg-pink-500 text-white border-pink-400 shadow-lg shadow-pink-500/20"
                  : "bg-navy-800/80 text-slate-300 border-slate-700/80 hover:border-slate-500"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Character Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
        {filtered.map((char) => {
          const isSelected = selectedIds.includes(char.id);
          const disabled = !isSelected && count >= maxSelection;

          return (
            <div
              key={char.id}
              onClick={() => {
                if (!disabled) onToggleSelect(char.id);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !disabled) {
                  e.preventDefault();
                  onToggleSelect(char.id);
                }
              }}
              className={`group relative rounded-2xl p-3 border transition-all cursor-pointer select-none flex flex-col items-center text-center active:scale-[0.98] ${
                isSelected
                  ? "bg-pink-500/15 border-pink-400 shadow-lg shadow-pink-500/15"
                  : disabled
                  ? "bg-navy-900/40 border-slate-800/50 opacity-45 cursor-not-allowed"
                  : "bg-navy-900/80 border-slate-800 hover:border-slate-600 hover:bg-navy-800/70"
              }`}
            >
              {/* Selection Check */}
              <div
                className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center border transition ${
                  isSelected
                    ? "bg-pink-500 border-pink-300 text-white"
                    : "bg-navy-950/70 border-slate-700 text-transparent"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </div>

              {/* Custom Badge & Delete */}
              {char.isCustom && (
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1">
                  <span
                    className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md border"
                    style={{
                      backgroundColor: `${char.primaryColor}26`,
                      borderColor: `${char.primaryColor}66`,
                      color: char.primaryColor,
                    }}
                  >
                    <Sparkles className="w-2.5 h-2.5" /> 3D
                  </span>
                  {onDeleteCustom && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustom(char.id);
                      }}
                      title="Remover personagem"
                      className="p-1.5 rounded-md bg-navy-950/80 hover:bg-red-500/20 text-slate-400 hover:text-red-300 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              <div className="mt-1 mb-2">
                <CharacterAvatar character={char} size="md" />
              </div>

              <div className="font-bold text-sm text-white leading-tight">{char.name}</div>
              <div className="text-[11px] font-medium text-pink-300/90 mt-0.5">{char.nickname}</div>
              <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                {char.personality}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
