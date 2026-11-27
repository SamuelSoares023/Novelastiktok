"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Palette,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import {
  Character,
  CharacterCategory,
  GeneratedCharacterResult,
  UserSettings,
} from "@/types/story";
import { buildApiHeaders } from "@/lib/storage";
import { inferFruitPalette } from "@/lib/fruitColors";
import CharacterAvatar from "./CharacterAvatar";
import { readJson } from "@/lib/http";

interface CharacterCreatorProps {
  settings: UserSettings;
  onSaveCharacter: (char: Character) => void;
}

export default function CharacterCreator({
  settings,
  onSaveCharacter,
}: CharacterCreatorProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<CharacterCategory>("fruta");
  const [personality, setPersonality] = useState("");
  const [accessories, setAccessories] = useState("");
  const [generateImage, setGenerateImage] = useState(true);
  const [uploadedPreview, setUploadedPreview] = useState<string | undefined>();

  const [useAutoColors, setUseAutoColors] = useState(true);
  const [primaryColor, setPrimaryColor] = useState("#EC4899");
  const [secondaryColor, setSecondaryColor] = useState("#9D174D");
  const [accentColor, setAccentColor] = useState("#22C55E");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [result, setResult] = useState<GeneratedCharacterResult | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    if (!useAutoColors) return;
    const inferred = inferFruitPalette(name, category);
    setPrimaryColor(inferred.primaryColor);
    setSecondaryColor(inferred.secondaryColor);
    setAccentColor(inferred.accentColor);
  }, [name, category, useAutoColors]);

  const previewCharacter: Character = useMemo(
    () => ({
      id: "preview-3d",
      name: name.trim() || "Sua Fruta 3D",
      nickname: "Prévia de Cor",
      category,
      personality: personality.trim() || "Expressivo e vibrante",
      visualDescription: "",
      primaryColor,
      secondaryColor,
      accentColor,
      expression: "happy",
      customImageUrl: uploadedPreview,
    }),
    [name, category, personality, primaryColor, secondaryColor, accentColor, uploadedPreview]
  );

  const handleResetAutoColors = () => {
    setUseAutoColors(true);
    const inferred = inferFruitPalette(name, category);
    setPrimaryColor(inferred.primaryColor);
    setSecondaryColor(inferred.secondaryColor);
    setAccentColor(inferred.accentColor);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!name.trim()) {
      setError("Digite o nome da fruta, legume ou raiz.");
      return;
    }
    setLoading(true);
    setError(null);
    setWarning(null);
    setSavedFeedback(false);

    try {
      const res = await fetch("/api/generate-character", {
        method: "POST",
        headers: buildApiHeaders(settings),
        body: JSON.stringify({
          name: name.trim(),
          category,
          personality: personality.trim(),
          accessories: accessories.trim(),
          generateImage: generateImage && !uploadedPreview,
          ...(useAutoColors
            ? {}
            : {
                customColors: {
                  primaryColor,
                  secondaryColor,
                  accentColor,
                },
              }),
          textModel: settings.textModel,
          imageModel: settings.imageModel,
        }),
      });
      const data = await readJson<{ error?: string; warning?: string; character: GeneratedCharacterResult }>(res);
      if (!res.ok) {
        throw new Error(data.error || "Falha ao criar personagem.");
      }
      const charRes: GeneratedCharacterResult = {
        ...data.character,
        imageDataUrl: uploadedPreview || data.character.imageDataUrl,
      };
      setResult(charRes);
      if (charRes.primaryColor) setPrimaryColor(charRes.primaryColor);
      if (charRes.secondaryColor) setSecondaryColor(charRes.secondaryColor);
      if (charRes.accentColor) setAccentColor(charRes.accentColor);
      if (data.warning) setWarning(data.warning);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao gerar personagem.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToCatalog = () => {
    if (!result) return;
    const newChar: Character = {
      id: `custom_${Date.now()}`,
      name: result.name,
      nickname: result.nickname,
      category: result.category,
      personality: result.personality,
      visualDescription: result.visualDescription,
      primaryColor: result.primaryColor || primaryColor,
      secondaryColor: result.secondaryColor || secondaryColor,
      accentColor: result.accentColor || accentColor,
      expression: result.expression || "happy",
      customImageUrl: result.imageDataUrl,
      isCustom: true,
    };
    onSaveCharacter(newChar);
    setSavedFeedback(true);
  };

  const handleCopyPrompt = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.videoPromptEn);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const resultCharForAvatar: Character | null = result
    ? {
        id: "result-preview",
        name: result.name,
        nickname: result.nickname,
        category: result.category,
        personality: result.personality,
        visualDescription: result.visualDescription,
        primaryColor: result.primaryColor,
        secondaryColor: result.secondaryColor,
        accentColor: result.accentColor,
        expression: result.expression,
        customImageUrl: result.imageDataUrl,
      }
    : null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <div
        className="rounded-3xl bg-navy-900/90 border p-4 sm:p-6 space-y-5 shadow-xl transition-colors"
        style={{ borderColor: `${primaryColor}55` }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 transition-colors"
              style={{
                backgroundColor: `${primaryColor}24`,
                borderColor: `${primaryColor}66`,
                color: primaryColor,
              }}
            >
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">Criador de Personagem 3D</h2>
              <p className="text-xs text-slate-400">
                As cores se adaptam automaticamente à cor real da fruta.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-navy-950/80 border border-slate-800 px-3 py-2 rounded-2xl w-full sm:w-auto">
            <CharacterAvatar character={previewCharacter} size="sm" />
            <div className="text-left min-w-0 flex-1">
              <div className="text-xs font-bold text-white leading-tight truncate">
                {name.trim() || "Prévia de Cor"}
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/25"
                  style={{ backgroundColor: primaryColor }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/25"
                  style={{ backgroundColor: secondaryColor }}
                />
                <span
                  className="w-3.5 h-3.5 rounded-full border border-white/25"
                  style={{ backgroundColor: accentColor }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Nome da Fruta / Vegetal *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Pitaya, Kiwi, Coco Verde, Açaí..."
              className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-emerald-400 focus:outline-none px-4 py-3 min-h-[48px] text-base sm:text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Categoria</label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "fruta", label: "Fruta" },
                  { id: "legume", label: "Legume" },
                  { id: "raiz", label: "Raiz" },
                ] as const
              ).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[48px] rounded-2xl text-xs font-bold border transition active:scale-95 ${
                    category === cat.id
                      ? "text-white"
                      : "bg-navy-950 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                  style={
                    category === cat.id
                      ? {
                          backgroundColor: `${primaryColor}26`,
                          borderColor: primaryColor,
                        }
                      : undefined
                  }
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Personalidade & Jeito de Falar
            </label>
            <input
              type="text"
              value={personality}
              onChange={(e) => setPersonality(e.target.value)}
              placeholder="Ex: Carioca malandro, fala rápido..."
              className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-emerald-400 focus:outline-none px-4 py-3 min-h-[48px] text-base sm:text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Visual & Acessórios 3D
            </label>
            <input
              type="text"
              value={accessories}
              onChange={(e) => setAccessories(e.target.value)}
              placeholder="Ex: Óculos juliet, corrente dourada..."
              className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-emerald-400 focus:outline-none px-4 py-3 min-h-[48px] text-base sm:text-sm text-white placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Natural Fruit Color Palette Controls */}
        <div className="rounded-2xl bg-navy-950/75 border border-slate-800 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
              <Palette className="w-4 h-4 shrink-0" style={{ color: primaryColor }} />
              <span>
                Paleta da Fruta{" "}
                <span className="text-[11px] font-normal text-slate-400">
                  ({useAutoColors ? "Automática" : "Personalizada"})
                </span>
              </span>
            </div>
            {!useAutoColors && (
              <button
                type="button"
                onClick={handleResetAutoColors}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300 hover:text-emerald-200 py-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Automática
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="flex items-center gap-3 bg-navy-900 border border-slate-800 rounded-xl px-3.5 py-2.5 min-h-[46px] cursor-pointer">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => {
                  setUseAutoColors(false);
                  setPrimaryColor(e.target.value);
                }}
                className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-300 font-medium">Cor Principal</span>
            </label>

            <label className="flex items-center gap-3 bg-navy-900 border border-slate-800 rounded-xl px-3.5 py-2.5 min-h-[46px] cursor-pointer">
              <input
                type="color"
                value={secondaryColor}
                onChange={(e) => {
                  setUseAutoColors(false);
                  setSecondaryColor(e.target.value);
                }}
                className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-300 font-medium">Sombra 3D</span>
            </label>

            <label className="flex items-center gap-3 bg-navy-900 border border-slate-800 rounded-xl px-3.5 py-2.5 min-h-[46px] cursor-pointer">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => {
                  setUseAutoColors(false);
                  setAccentColor(e.target.value);
                }}
                className="w-7 h-7 rounded bg-transparent border-0 cursor-pointer shrink-0"
              />
              <span className="text-xs text-slate-300 font-medium">Folha / Detalhe</span>
            </label>
          </div>
        </div>

        {/* Image Mode */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-navy-950/70 border border-slate-800 p-4">
          <label className="flex items-center gap-3 text-xs font-semibold text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={generateImage}
              onChange={(e) => setGenerateImage(e.target.checked)}
              className="w-5 h-5 accent-emerald-500 rounded shrink-0"
            />
            <span>Gerar retrato 3D com Gemini Image (cores reais)</span>
          </label>

          <label className="inline-flex items-center justify-center gap-2 text-xs font-semibold px-4 py-2.5 min-h-[44px] rounded-xl bg-navy-800 hover:bg-navy-700 active:scale-95 text-slate-200 border border-slate-700 cursor-pointer transition">
            <Upload className="w-4 h-4 text-emerald-400" />
            {uploadedPreview ? "Trocar Foto" : "Subir foto da galeria"}
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {uploadedPreview && (
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-navy-950 border border-emerald-500/30">
            <img
              src={uploadedPreview}
              alt="Prévia"
              className="w-14 h-14 rounded-xl object-cover border border-white/10 shrink-0"
            />
            <div className="flex-1 text-xs text-slate-300">
              Imagem própria carregada para este personagem.
            </div>
            <button
              type="button"
              onClick={() => setUploadedPreview(undefined)}
              className="text-xs text-red-400 hover:text-red-300 font-semibold px-3 py-2"
            >
              Remover
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-red-500/10 border border-red-500/30 p-3.5 text-xs text-red-300">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGenerate}
          className="w-full min-h-[54px] py-4 px-4 rounded-2xl font-bold text-sm sm:text-base text-white bg-gradient-to-r from-emerald-500 via-teal-500 to-pink-500 hover:from-emerald-400 hover:to-pink-400 shadow-lg shadow-emerald-600/20 transition active:scale-[0.99] flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin shrink-0" />
              <span>Criando personagem 3D...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 shrink-0" />
              <span>Criar Personagem 3D + Prompt</span>
            </>
          )}
        </button>
      </div>

      {/* Result Card */}
      {result && resultCharForAvatar && (
        <div
          className="rounded-3xl bg-navy-900 border p-4 sm:p-6 space-y-5 shadow-2xl"
          style={{ borderColor: `${result.primaryColor}70` }}
        >
          {warning && (
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200">
              {warning}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-full sm:w-44 shrink-0 flex flex-col items-center">
              {result.imageDataUrl ? (
                <>
                  <img
                    src={result.imageDataUrl}
                    alt={result.name}
                    className="w-full max-w-[240px] sm:max-w-none aspect-square object-cover rounded-2xl border border-white/15 shadow-lg"
                  />
                  <a
                    href={result.imageDataUrl}
                    download={`${result.name.toLowerCase().replace(/\s+/g, "-")}-3d.png`}
                    className="mt-2.5 w-full max-w-[240px] sm:max-w-none min-h-[44px] flex items-center justify-center text-xs font-semibold py-2.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 transition"
                  >
                    Baixar Imagem 3D
                  </a>
                </>
              ) : (
                <div className="w-full max-w-[220px] sm:max-w-none aspect-square rounded-2xl bg-navy-950 border border-slate-800 flex flex-col items-center justify-center gap-2 p-4">
                  <CharacterAvatar character={resultCharForAvatar} size="lg" />
                  <span className="text-[11px] text-slate-400 text-center">
                    Avatar 3D nas cores reais
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 w-full space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span
                    className="text-[11px] uppercase tracking-wider font-bold"
                    style={{ color: result.primaryColor }}
                  >
                    {result.category}
                  </span>
                  <h3 className="text-xl font-extrabold text-white">
                    {result.name}{" "}
                    <span
                      className="font-semibold text-base"
                      style={{ color: result.primaryColor }}
                    >
                      — {result.nickname}
                    </span>
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={handleSaveToCatalog}
                  disabled={savedFeedback}
                  className={`w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                    savedFeedback
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "text-white shadow-lg"
                  }`}
                  style={
                    savedFeedback
                      ? undefined
                      : {
                          background: `linear-gradient(135deg, ${result.primaryColor}, ${result.secondaryColor})`,
                        }
                  }
                >
                  {savedFeedback ? (
                    <>
                      <Check className="w-4 h-4" /> Salvo no Catálogo!
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" /> Salvar no Catálogo
                    </>
                  )}
                </button>
              </div>

              <p className="text-sm text-slate-300">{result.personality}</p>

              <div className="rounded-2xl bg-navy-950 p-3.5 border border-slate-800">
                <div
                  className="text-[11px] font-bold uppercase mb-1"
                  style={{ color: result.primaryColor }}
                >
                  Perfil de Voz & Bordão
                </div>
                <p className="text-xs text-slate-300">{result.voiceProfilePtBr}</p>
              </div>

              <div className="rounded-2xl bg-navy-950 p-3.5 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-purple-300 uppercase">
                    Prompt de Vídeo 3D (Inglês)
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPrompt}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white py-1 px-2"
                  >
                    {copiedPrompt ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copiar
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 font-mono leading-relaxed break-words">
                  {result.videoPromptEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
