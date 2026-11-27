"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  Download,
  FileText,
  Film,
  Loader2,
  Play,
  RefreshCw,
  Share2,
  Sparkles,
  Volume2,
} from "lucide-react";
import { readJson } from "@/lib/http";
import { ChapterVideoState, GeneratedStory, UserSettings } from "@/types/story";
import { buildApiHeaders } from "@/lib/storage";
import CharacterAvatar from "./CharacterAvatar";

interface ResultStudioProps {
  story: GeneratedStory;
  settings: UserSettings;
  onBack: () => void;
  onUpdateStory: (updated: GeneratedStory) => void;
}

export default function ResultStudio({
  story,
  settings,
  onBack,
  onUpdateStory,
}: ResultStudioProps) {
  const [videoStates, setVideoStates] = useState<Record<number, ChapterVideoState>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [batchRunning, setBatchRunning] = useState(false);
  const [activeJumpChapter, setActiveJumpChapter] = useState<number>(
    story.chapters[0]?.chapterNumber || 1
  );
  const activePollsRef = useRef<Record<number, boolean>>({});
  const videoBlobsRef = useRef<Record<number, Blob>>({});

  useEffect(() => {
    const polls = activePollsRef.current;
    return () => {
      Object.keys(polls).forEach((k) => {
        polls[Number(k)] = false;
      });
    };
  }, []);

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const shareTextNative = async (title: string, text: string, fallbackId: string) => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    copyText(text, fallbackId);
  };

  const shareVideoNative = async (chapterNumber: number, videoUrl: string) => {
    const blob = videoBlobsRef.current[chapterNumber];
    if (blob && typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
      const file = new File([blob], `capitulo-${chapterNumber}.mp4`, { type: "video/mp4" });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `${story.title} — Capítulo ${chapterNumber}`,
            text: `${story.tiktokCaption}\n\n${story.hashtags.join(" ")}`,
            files: [file],
          });
          return;
        } catch {
          // user cancelled
        }
      }
    }
    // Fallback to direct download
    const a = document.createElement("a");
    a.href = videoUrl;
    a.download = `capitulo-${chapterNumber}.mp4`;
    a.click();
  };

  const jumpToChapter = (chapterNumber: number) => {
    setActiveJumpChapter(chapterNumber);
    const el = document.getElementById(`chapter-card-${chapterNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleEditPrompt = (chapterIndex: number, newPrompt: string) => {
    const updatedChapters = story.chapters.map((ch, idx) =>
      idx === chapterIndex ? { ...ch, videoPromptEn: newPrompt } : ch
    );
    onUpdateStory({ ...story, chapters: updatedChapters });
  };

  const handleEditDialogue = (chapterIndex: number, newDialogue: string) => {
    const updatedChapters = story.chapters.map((ch, idx) =>
      idx === chapterIndex ? { ...ch, dialoguePtBr: newDialogue } : ch
    );
    onUpdateStory({ ...story, chapters: updatedChapters });
  };

  const buildFullScriptText = () => {
    return [
      `TÍTULO: ${story.title}`,
      `GANCHO VIRAL: ${story.viralHook}`,
      `SINOPSE: ${story.synopsis}`,
      `LEGENDA TIKTOK: ${story.tiktokCaption}`,
      `HASHTAGS: ${story.hashtags.join(" ")}`,
      "",
      "==========================================",
      "",
      ...story.chapters.flatMap((ch) => [
        `CAPÍTULO ${ch.chapterNumber}: ${ch.title} (${ch.durationSeconds}s)`,
        `Personagens: ${ch.featuredCharacters.join(", ")}`,
        `Cena: ${ch.sceneActionPtBr}`,
        `Câmera: ${ch.cameraMovement} | Áudio: ${ch.soundEffects}`,
        `Diálogo (PT-BR):`,
        ch.dialoguePtBr,
        `Prompt de Vídeo (EN):`,
        ch.videoPromptEn,
        "",
        "------------------------------------------",
        "",
      ]),
    ].join("\n");
  };

  const exportFullScriptTxt = () => {
    const blob = new Blob([buildFullScriptText()], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${story.title.toLowerCase().replace(/[^a-z0-9]+/gi, "-")}-roteiro.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fetchVideoBlobUrl = async (videoUri: string, chapterNumber: number): Promise<string> => {
    const params = new URLSearchParams({
      uri: videoUri,
      filename: `capitulo-${chapterNumber}-${story.id}.mp4`,
    });
    const res = await fetch(`/api/download-video?${params.toString()}`, {
      method: "GET",
      headers: buildApiHeaders(settings),
    });
    if (!res.ok) {
      throw new Error(`Falha ao carregar o arquivo de vídeo (${res.status}).`);
    }
    const blob = await res.blob();
    videoBlobsRef.current[chapterNumber] = blob;
    return URL.createObjectURL(blob);
  };

  const generateChapterVideo = async (chapterIndex: number): Promise<void> => {
    const chapter = story.chapters[chapterIndex];
    if (!chapter) return;

    const chNum = chapter.chapterNumber;
    activePollsRef.current[chNum] = true;

    setVideoStates((prev) => ({
      ...prev,
      [chNum]: {
        status: "generating",
        progressText: "Enviando cena para o motor de vídeo Gemini...",
      },
    }));

    try {
      const refChar = story.selectedCharacters.find(
        (c) =>
          c.customImageUrl &&
          chapter.featuredCharacters.some((fc) =>
            fc.toLowerCase().includes(c.name.toLowerCase())
          )
      );

      const startRes = await fetch("/api/generate-video", {
        method: "POST",
        headers: buildApiHeaders(settings),
        body: JSON.stringify({
          prompt: chapter.videoPromptEn,
          aspectRatio: story.aspectRatio,
          durationSeconds: chapter.durationSeconds,
          referenceImageDataUrl: refChar?.customImageUrl,
          videoModel: settings.videoModel,
        }),
      });

      const startData = await readJson<{ error?: string; operationName?: string; done?: boolean; videoUri?: string }>(startRes);
      if (!startRes.ok) {
        throw new Error(startData.error || "Não foi possível iniciar a geração do vídeo.");
      }

      if (startData.done && startData.videoUri) {
        const directUrl = await fetchVideoBlobUrl(startData.videoUri, chNum);
        setVideoStates((prev) => ({
          ...prev,
          [chNum]: { status: "done", videoUrl: directUrl, progressText: "Pronto!" },
        }));
        return;
      }

      const operationName: string = startData.operationName || "";
      let attempts = 0;
      const maxAttempts = 60;

      while (attempts < maxAttempts && activePollsRef.current[chNum]) {
        attempts += 1;
        setVideoStates((prev) => ({
          ...prev,
          [chNum]: {
            status: "generating",
            operationName,
            progressText: `Renderizando animação 3D... (${attempts * 5}s)`,
          },
        }));

        await new Promise((r) => setTimeout(r, 5000));
        if (!activePollsRef.current[chNum]) break;

        const statusRes = await fetch(
          `/api/video-status?operationName=${encodeURIComponent(operationName)}`,
          {
            method: "GET",
            headers: buildApiHeaders(settings),
          }
        );
        const statusData = await readJson<{ error?: string; done?: boolean; videoUri?: string }>(statusRes);

        if (!statusRes.ok || statusData.error) {
          throw new Error(statusData.error || "Erro durante a renderização do vídeo.");
        }

        if (statusData.done && statusData.videoUri) {
          setVideoStates((prev) => ({
            ...prev,
            [chNum]: {
              status: "generating",
              operationName,
              progressText: "Baixando vídeo renderizado...",
            },
          }));
          const blobUrl = await fetchVideoBlobUrl(statusData.videoUri, chNum);
          setVideoStates((prev) => ({
            ...prev,
            [chNum]: {
              status: "done",
              operationName,
              videoUrl: blobUrl,
              progressText: "Pronto!",
            },
          }));
          return;
        }
      }

      if (attempts >= maxAttempts) {
        throw new Error("Tempo limite excedido aguardando o vídeo. Tente novamente.");
      }
    } catch (err: unknown) {
      setVideoStates((prev) => ({
        ...prev,
        [chNum]: {
          status: "error",
          error: err instanceof Error ? err.message : "Erro inesperado ao gerar vídeo.",
        },
      }));
    }
  };

  const handleGenerateAllSequential = async () => {
    setBatchRunning(true);
    for (let i = 0; i < story.chapters.length; i++) {
      const chNum = story.chapters[i].chapterNumber;
      if (videoStates[chNum]?.status === "done") continue;
      await generateChapterVideo(i);
    }
    setBatchRunning(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center sm:justify-start gap-2 text-xs font-bold px-4 py-2.5 min-h-[44px] rounded-xl bg-navy-800 hover:bg-navy-700 active:scale-95 text-slate-200 border border-slate-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar e Criar Outro
        </button>

        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={() => shareTextNative(story.title, buildFullScriptText(), "full_script")}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-2.5 min-h-[44px] rounded-xl bg-navy-800 hover:bg-navy-700 active:scale-95 text-slate-200 border border-slate-700 transition"
          >
            {copiedId === "full_script" ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" /> Copiado
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-pink-400" /> Compartilhar
              </>
            )}
          </button>

          <button
            type="button"
            onClick={exportFullScriptTxt}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-bold px-3.5 py-2.5 min-h-[44px] rounded-xl bg-navy-800 hover:bg-navy-700 active:scale-95 text-slate-200 border border-slate-700 transition"
          >
            <FileText className="w-4 h-4 text-purple-400" />
            Roteiro .txt
          </button>

          <button
            type="button"
            disabled={batchRunning}
            onClick={handleGenerateAllSequential}
            className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 text-xs font-bold px-4 py-2.5 min-h-[46px] rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 active:scale-95 text-white shadow-lg shadow-pink-600/20 transition disabled:opacity-50"
          >
            {batchRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Renderizando Série...
              </>
            ) : (
              <>
                <Film className="w-4 h-4" />
                Gerar Todos os Vídeos ({story.chapters.length})
              </>
            )}
          </button>
        </div>
      </div>

      {/* Story Overview Card */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy-900 to-purple-950/30 border border-purple-500/30 p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                {story.chapters.length} {story.chapters.length === 1 ? "Capítulo" : "Capítulos"}
              </span>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-navy-800 text-slate-300 border border-slate-700">
                Formato {story.aspectRatio}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">{story.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300">{story.synopsis}</p>
          </div>

          {story.selectedCharacters.length > 0 && (
            <div className="flex -space-x-2">
              {story.selectedCharacters.map((c) => (
                <div key={c.id} title={`${c.name} (${c.nickname})`}>
                  <CharacterAvatar character={c} size="sm" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Viral Hook + TikTok Caption */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-navy-950/80 border border-pink-500/25 p-3.5 sm:p-4">
            <div className="text-[11px] font-bold text-pink-400 uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Gancho Viral (Primeiros 2s)
            </div>
            <p className="text-sm font-semibold text-white">“{story.viralHook}”</p>
          </div>

          <div className="rounded-2xl bg-navy-950/80 border border-slate-800 p-3.5 sm:p-4">
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-bold text-slate-400 uppercase">
                Legenda & Hashtags
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    shareTextNative(
                      `Legenda — ${story.title}`,
                      `${story.tiktokCaption}\n\n${story.hashtags.join(" ")}`,
                      "caption"
                    )
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-pink-300 hover:text-white py-1"
                >
                  <Share2 className="w-3.5 h-3.5" /> Enviar
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyText(`${story.tiktokCaption}\n\n${story.hashtags.join(" ")}`, "caption")
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300 hover:text-white py-1"
                >
                  {copiedId === "caption" ? (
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
            </div>
            <p className="text-xs text-slate-300">{story.tiktokCaption}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {story.hashtags.map((tag, idx) => (
                <span key={idx} className="text-[11px] text-purple-300 font-medium">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Horizontal Chapter Quick-Jump Bar */}
      {story.chapters.length > 1 && (
        <div className="sticky top-14 sm:top-16 z-20 -mx-3.5 px-3.5 py-2.5 bg-navy-950/92 backdrop-blur-md border-y border-slate-800/80">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {story.chapters.map((ch) => {
              const st = videoStates[ch.chapterNumber]?.status;
              const isCurrent = activeJumpChapter === ch.chapterNumber;
              return (
                <button
                  key={ch.chapterNumber}
                  type="button"
                  onClick={() => jumpToChapter(ch.chapterNumber)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold border transition active:scale-95 ${
                    isCurrent
                      ? "bg-purple-500 text-white border-purple-400 shadow"
                      : "bg-navy-900 text-slate-300 border-slate-700"
                  }`}
                >
                  <span>Cap {ch.chapterNumber}</span>
                  {st === "done" && <Check className="w-3.5 h-3.5 text-emerald-300" />}
                  {st === "generating" && <Loader2 className="w-3.5 h-3.5 animate-spin text-pink-300" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Chapters List */}
      <div className="space-y-5">
        {story.chapters.map((chapter, idx) => {
          const vState = videoStates[chapter.chapterNumber] || { status: "idle" };

          return (
            <div
              key={chapter.chapterNumber}
              id={`chapter-card-${chapter.chapterNumber}`}
              className="scroll-mt-32 rounded-3xl bg-navy-900/95 border border-slate-800 p-4 sm:p-6 shadow-lg"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
                {/* Left Column: Script & Editable Prompts */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {chapter.chapterNumber}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white leading-tight">
                        {chapter.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1">
                        {chapter.featuredCharacters.map((name, i) => (
                          <span
                            key={i}
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-300 border border-pink-500/25"
                          >
                            {name}
                          </span>
                        ))}
                        <span className="text-[10px] text-slate-400">
                          • {chapter.durationSeconds}s
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Scene Visual Description */}
                  <div className="rounded-2xl bg-navy-950/70 border border-slate-800/80 p-3.5 space-y-2">
                    <p className="text-xs text-slate-300 leading-relaxed">
                      <span className="font-bold text-white">Cena: </span>
                      {chapter.sceneActionPtBr}
                    </p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
                      <span className="inline-flex items-center gap-1">
                        <Camera className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        {chapter.cameraMovement}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Volume2 className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        {chapter.soundEffects}
                      </span>
                    </div>
                  </div>

                  {/* Editable Dialogue PT-BR (16px on mobile) */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                      Diálogos / Falas (PT-BR — editável)
                    </label>
                    <textarea
                      value={chapter.dialoguePtBr}
                      onChange={(e) => handleEditDialogue(idx, e.target.value)}
                      rows={3}
                      className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-purple-500 focus:outline-none px-3.5 py-2.5 text-base sm:text-sm text-white leading-relaxed"
                    />
                  </div>

                  {/* Editable Video Prompt EN */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                        Prompt de Vídeo (EN)
                      </label>
                      <button
                        type="button"
                        onClick={() => copyText(chapter.videoPromptEn, `prompt_${chapter.chapterNumber}`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white py-1 px-2"
                      >
                        {copiedId === `prompt_${chapter.chapterNumber}` ? (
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
                    <textarea
                      value={chapter.videoPromptEn}
                      onChange={(e) => handleEditPrompt(idx, e.target.value)}
                      rows={3}
                      className="w-full rounded-2xl bg-navy-950 border border-slate-800 focus:border-pink-500 focus:outline-none px-3.5 py-2.5 text-base sm:text-xs font-mono text-slate-300 leading-relaxed"
                    />
                  </div>
                </div>

                {/* Right Column: Video Generator & Player */}
                <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl bg-navy-950 border border-slate-800 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Film className="w-4 h-4 text-pink-400" />
                      Vídeo — Capítulo {chapter.chapterNumber}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-navy-800 text-slate-400">
                      {story.aspectRatio}
                    </span>
                  </div>

                  {/* Preview Box */}
                  <div
                    className={`w-full rounded-2xl overflow-hidden border border-slate-800 bg-navy-900/70 flex items-center justify-center relative ${
                      story.aspectRatio === "9:16"
                        ? "aspect-[9/16] max-h-[380px] mx-auto max-w-[220px]"
                        : "aspect-video"
                    }`}
                  >
                    {vState.status === "done" && vState.videoUrl ? (
                      <video
                        src={vState.videoUrl}
                        controls
                        loop
                        playsInline
                        className="w-full h-full object-cover bg-black"
                      />
                    ) : vState.status === "generating" ? (
                      <div className="p-5 text-center space-y-3">
                        <Loader2 className="w-9 h-9 text-pink-400 animate-spin mx-auto" />
                        <p className="text-xs font-semibold text-white">
                          {vState.progressText || "Gerando vídeo..."}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Aguarde de 30s a 2 min na API Gemini.
                        </p>
                      </div>
                    ) : (
                      <div className="p-5 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-navy-800 border border-slate-700 flex items-center justify-center mx-auto text-slate-500">
                          <Play className="w-6 h-6" />
                        </div>
                        <p className="text-xs text-slate-400">
                          Toque abaixo para renderizar este capítulo.
                        </p>
                      </div>
                    )}
                  </div>

                  {vState.status === "error" && vState.error && (
                    <div className="rounded-xl bg-red-500/10 border border-red-500/30 p-3 text-[11px] text-red-300 leading-snug">
                      {vState.error}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={vState.status === "generating"}
                      onClick={() => generateChapterVideo(idx)}
                      className="flex-1 min-h-[46px] py-3 px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 active:scale-95 transition flex items-center justify-center gap-1.5 disabled:opacity-50"
                    >
                      {vState.status === "generating" ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> Renderizando...
                        </>
                      ) : vState.status === "done" ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5" /> Gerar Novamente
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" /> Gerar Vídeo (Gemini)
                        </>
                      )}
                    </button>

                    {vState.status === "done" && vState.videoUrl && (
                      <div className="grid grid-cols-2 sm:flex gap-2">
                        <button
                          type="button"
                          onClick={() => shareVideoNative(chapter.chapterNumber, vState.videoUrl!)}
                          className="min-h-[46px] py-3 px-3.5 rounded-xl text-xs font-bold text-pink-200 bg-pink-600/25 hover:bg-pink-600/40 active:scale-95 border border-pink-500/40 transition inline-flex items-center justify-center gap-1.5"
                        >
                          <Share2 className="w-4 h-4" /> Enviar
                        </button>
                        <a
                          href={vState.videoUrl}
                          download={`capitulo-${chapter.chapterNumber}.mp4`}
                          className="min-h-[46px] py-3 px-3.5 rounded-xl text-xs font-bold text-emerald-200 bg-emerald-600/25 hover:bg-emerald-600/40 active:scale-95 border border-emerald-500/40 transition inline-flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-4 h-4" /> MP4
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
