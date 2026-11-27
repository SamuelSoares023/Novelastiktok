"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Clock,
  Flame,
  Settings,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  AppMode,
  AspectRatio,
  Character,
  GeneratedStory,
  UserSettings,
} from "@/types/story";
import { DEFAULT_CHARACTERS, STORY_SCENARIOS, STORY_TONES } from "@/data/characters";
import {
  buildApiHeaders,
  DEFAULT_SETTINGS,
  deleteCustomCharacter,
  deleteStory,
  loadAccessPin,
  loadCustomCharacters,
  loadSettings,
  loadStories,
  saveAccessPin,
  saveCustomCharacter,
  saveSettings,
  saveStory,
} from "@/lib/storage";
import CharacterCatalog from "@/components/CharacterCatalog";
import StoryForm from "@/components/StoryForm";
import CharacterCreator from "@/components/CharacterCreator";
import ResultStudio from "@/components/ResultStudio";
import SettingsModal from "@/components/SettingsModal";
import HistoryDrawer from "@/components/HistoryDrawer";
import PinGate from "@/components/PinGate";
import { readJson } from "@/lib/http";

export default function HomePage() {
  const [authChecked, setAuthChecked] = useState(false);
  const [locked, setLocked] = useState(false);
  const [hasServerKey, setHasServerKey] = useState(false);

  const [mode, setMode] = useState<AppMode>("storytelling");
  const [activeStory, setActiveStory] = useState<GeneratedStory | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [stories, setStories] = useState<GeneratedStory[]>([]);
  const [customCharacters, setCustomCharacters] = useState<Character[]>([]);

  const [selectedIds, setSelectedIds] = useState<string[]>([
    "maracuja",
    "abacate",
    "uva",
    "morango",
  ]);
  const [topic, setTopic] = useState("");
  const [scenario, setScenario] = useState(STORY_SCENARIOS[0]);
  const [tone, setTone] = useState(STORY_TONES[0].label);
  const [chaptersCount, setChaptersCount] = useState(4);
  const [durationSeconds, setDurationSeconds] = useState(8);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("9:16");
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const localSettings = loadSettings();
    setSettings(localSettings);
    setStories(loadStories());
    setCustomCharacters(loadCustomCharacters());

    fetch("/api/auth")
      .then((r) => r.json())
      .then((data) => {
        setHasServerKey(Boolean(data.hasServerKey));
        if (data.defaultModels && !localStorage.getItem("fruitstudio_settings_v1")) {
          setSettings((prev) => ({
            ...prev,
            textModel: data.defaultModels.textModel || prev.textModel,
            imageModel: data.defaultModels.imageModel || prev.imageModel,
            videoModel: data.defaultModels.videoModel || prev.videoModel,
          }));
        }
        if (data.requiresPin && !loadAccessPin()) {
          setLocked(true);
        }
      })
      .catch(() => {
        // offline fallback
      })
      .finally(() => setAuthChecked(true));
  }, []);

  const allCharacters = useMemo(
    () => [...customCharacters, ...DEFAULT_CHARACTERS],
    [customCharacters]
  );

  const selectedCharacters = useMemo(
    () => allCharacters.filter((c) => selectedIds.includes(c.id)),
    [allCharacters, selectedIds]
  );

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 6) return prev;
      return [...prev, id];
    });
  };

  const handleRandomize = () => {
    const shuffled = [...allCharacters].sort(() => Math.random() - 0.5);
    const count = Math.floor(Math.random() * 3) + 4;
    setSelectedIds(shuffled.slice(0, count).map((c) => c.id));
  };

  const handleSaveNewCharacter = (char: Character) => {
    const updated = saveCustomCharacter(char);
    setCustomCharacters(updated);
  };

  const handleDeleteCustomCharacter = (id: string) => {
    const updated = deleteCustomCharacter(id);
    setCustomCharacters(updated);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleSaveSettings = (updated: UserSettings) => {
    setSettings(updated);
    saveSettings(updated);
  };

  const switchMode = (nextMode: AppMode) => {
    setActiveStory(null);
    setMode(nextMode);
    setErrorMsg(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToStoryForm = () => {
    const el = document.getElementById("story-form-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleGenerateStory = async () => {
    setErrorMsg(null);
    if (mode === "storytelling" && (selectedIds.length < 4 || selectedIds.length > 6)) {
      setErrorMsg("Escolha entre 4 e 6 personagens antes de gerar o episódio.");
      return;
    }

    setIsGenerating(true);
    try {
      const res = await fetch("/api/generate-story", {
        method: "POST",
        headers: buildApiHeaders(settings),
        body: JSON.stringify({
          mode: mode === "historia" ? "historia" : "storytelling",
          topic: topic.trim(),
          scenario,
          tone,
          chaptersCount,
          durationSeconds,
          aspectRatio,
          characters: mode === "storytelling" ? selectedCharacters : [],
          textModel: settings.textModel,
        }),
      });

      const data = await readJson<{ error?: string; story: GeneratedStory }>(res);
      if (!res.ok) {
        throw new Error(data.error || "Erro ao gerar a história.");
      }

      const created: GeneratedStory = data.story;
      const updatedHistory = saveStory(created);
      setStories(updatedHistory);
      setActiveStory(created);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Erro ao conectar com a API Gemini.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdateStory = (updated: GeneratedStory) => {
    setActiveStory(updated);
    setStories(saveStory(updated));
  };

  const handleDeleteStory = (id: string) => {
    setStories(deleteStory(id));
    if (activeStory?.id === id) setActiveStory(null);
  };

  if (!authChecked) {
    return (
      <div className="min-h-[100dvh] bg-navy-950 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (locked) {
    return (
      <PinGate
        onUnlock={(pin) => {
          saveAccessPin(pin);
          setLocked(false);
        }}
      />
    );
  }

  const canSubmitStory =
    mode === "historia" || (selectedIds.length >= 4 && selectedIds.length <= 6);

  const mobileModeMeta: Record<
    AppMode,
    { title: string; subtitle: string; badge?: string; gradient: string }
  > = {
    storytelling: {
      title: "Storytelling de Frutas",
      subtitle: "Escolha 4 a 6 frutas e crie episódios virais",
      badge: "VIRAL",
      gradient: "from-pink-600/20 to-navy-900 border-pink-500/35",
    },
    historia: {
      title: "História Livre",
      subtitle: "Roteiro com IA de 1 a 12 capítulos",
      gradient: "from-purple-600/20 to-navy-900 border-purple-500/35",
    },
    personagem: {
      title: "Criador 3D",
      subtitle: "Crie frutas 3D com cores reais e salve no elenco",
      gradient: "from-emerald-600/20 to-navy-900 border-emerald-500/35",
    },
  };

  return (
    <div className="min-h-[100dvh] bg-navy-950 relative overflow-x-hidden">
      {/* Background Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-80 h-80 bg-pink-600/12 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-navy-950/90 backdrop-blur-md border-b border-slate-800/80 safe-top">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveStory(null)}
            className="flex items-center gap-2.5 text-left active:opacity-80"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-pink-500/20 shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base tracking-tight text-white leading-none">
                FruitStudio <span className="text-pink-400">AI</span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">
                Roteiros & Vídeos 3D com Gemini
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 border border-slate-800 text-xs font-semibold text-slate-200 transition min-h-[42px]"
            >
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Histórico</span>
              {stories.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-md bg-purple-500/20 text-purple-300 text-[10px] font-bold">
                  {stories.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Configurações da API"
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 active:scale-95 border border-slate-800 text-xs font-semibold text-slate-200 transition min-h-[44px] min-w-[44px]"
            >
              <Settings className="w-4 h-4 text-pink-400" />
              <span className="hidden sm:inline">API & Modelos</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-3.5 sm:px-4 pt-4 pb-28 md:py-8 space-y-5 sm:space-y-6">
        {activeStory ? (
          <ResultStudio
            story={activeStory}
            settings={settings}
            onBack={() => setActiveStory(null)}
            onUpdateStory={handleUpdateStory}
          />
        ) : (
          <>
            {/* Mobile Compact Active Mode Banner */}
            <section
              className={`md:hidden rounded-2xl p-3.5 border bg-gradient-to-r ${mobileModeMeta[mode].gradient} flex items-center justify-between gap-3`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-sm text-white truncate">
                    {mobileModeMeta[mode].title}
                  </h1>
                  {mobileModeMeta[mode].badge && (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500 text-white shrink-0">
                      {mobileModeMeta[mode].badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 truncate">
                  {mobileModeMeta[mode].subtitle}
                </p>
              </div>
            </section>

            {/* Desktop 3 Hero Mode Cards */}
            <section className="hidden md:grid md:grid-cols-3 gap-3.5">
              <button
                type="button"
                onClick={() => switchMode("historia")}
                className={`text-left rounded-3xl p-5 border transition-all relative overflow-hidden ${
                  mode === "historia"
                    ? "bg-gradient-to-br from-purple-600/25 to-navy-900 border-purple-400 shadow-lg shadow-purple-600/20"
                    : "bg-navy-900/80 border-slate-800 hover:border-purple-500/50"
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 mb-3">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-base text-white">História</div>
                <p className="text-xs text-slate-400 mt-1">
                  Roteiro livre com IA dividido de 1 a 12 capítulos prontos para vídeo.
                </p>
              </button>

              <button
                type="button"
                onClick={() => switchMode("storytelling")}
                className={`text-left rounded-3xl p-5 border transition-all relative overflow-hidden ${
                  mode === "storytelling"
                    ? "bg-gradient-to-br from-pink-600/25 to-navy-900 border-pink-400 shadow-lg shadow-pink-600/20"
                    : "bg-navy-900/80 border-slate-800 hover:border-pink-500/50"
                }`}
              >
                <span className="absolute top-3.5 right-3.5 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-pink-500 text-white shadow">
                  VIRAL
                </span>
                <div className="w-10 h-10 rounded-2xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center text-pink-300 mb-3">
                  <Flame className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-base text-white">Storytelling de Frutas</div>
                <p className="text-xs text-slate-400 mt-1">
                  Escolha de 4 a 6 personagens e gere episódios virais para TikTok.
                </p>
              </button>

              <button
                type="button"
                onClick={() => switchMode("personagem")}
                className={`text-left rounded-3xl p-5 border transition-all relative overflow-hidden ${
                  mode === "personagem"
                    ? "bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-navy-900 border-emerald-400 shadow-lg shadow-emerald-500/20"
                    : "bg-navy-900/80 border-slate-800 hover:border-emerald-500/50"
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/25 via-yellow-400/20 to-pink-500/25 border border-emerald-400/35 flex items-center justify-center text-emerald-300 mb-3">
                  <Wand2 className="w-5 h-5" />
                </div>
                <div className="font-extrabold text-base text-white">Personagem 3D</div>
                <p className="text-xs text-slate-400 mt-1">
                  Crie frutas 3D com suas cores reais, salve no catálogo e gere prompts.
                </p>
              </button>
            </section>

            {/* Error Banner */}
            {errorMsg && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/35 p-3.5 text-xs sm:text-sm text-red-200">
                {errorMsg}
              </div>
            )}

            {/* Active Workspace */}
            {mode === "personagem" ? (
              <CharacterCreator
                settings={settings}
                onSaveCharacter={handleSaveNewCharacter}
              />
            ) : (
              <div className="space-y-5 sm:space-y-6">
                {mode === "storytelling" && (
                  <section className="rounded-3xl bg-navy-900/75 border border-slate-800 p-4 sm:p-6 shadow-xl">
                    <CharacterCatalog
                      characters={allCharacters}
                      selectedIds={selectedIds}
                      onToggleSelect={handleToggleSelect}
                      onRandomize={handleRandomize}
                      onDeleteCustom={handleDeleteCustomCharacter}
                      onContinueToForm={scrollToStoryForm}
                      minSelection={4}
                      maxSelection={6}
                    />
                  </section>
                )}

                <div id="story-form-section" className="scroll-mt-20">
                  <StoryForm
                    mode={mode}
                    topic={topic}
                    setTopic={setTopic}
                    scenario={scenario}
                    setScenario={setScenario}
                    tone={tone}
                    setTone={setTone}
                    chaptersCount={chaptersCount}
                    setChaptersCount={setChaptersCount}
                    durationSeconds={durationSeconds}
                    setDurationSeconds={setDurationSeconds}
                    aspectRatio={aspectRatio}
                    setAspectRatio={setAspectRatio}
                    canSubmit={canSubmitStory}
                    isGenerating={isGenerating}
                    onSubmit={handleGenerateStory}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Navegação principal"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-navy-950/95 backdrop-blur-lg border-t border-slate-800/90 safe-bottom"
      >
        <div className="grid grid-cols-4 px-2 py-1.5">
          <button
            type="button"
            onClick={() => switchMode("storytelling")}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-2xl transition active:scale-95 ${
              !activeStory && mode === "storytelling"
                ? "text-pink-400 bg-pink-500/12"
                : "text-slate-400"
            }`}
          >
            <Flame className="w-5 h-5" />
            <span className="text-[10px] font-bold">Frutas</span>
          </button>

          <button
            type="button"
            onClick={() => switchMode("historia")}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-2xl transition active:scale-95 ${
              !activeStory && mode === "historia"
                ? "text-purple-400 bg-purple-500/12"
                : "text-slate-400"
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold">História</span>
          </button>

          <button
            type="button"
            onClick={() => switchMode("personagem")}
            className={`flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-2xl transition active:scale-95 ${
              !activeStory && mode === "personagem"
                ? "text-emerald-400 bg-emerald-500/12"
                : "text-slate-400"
            }`}
          >
            <Wand2 className="w-5 h-5" />
            <span className="text-[10px] font-bold">Criar 3D</span>
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            className={`relative flex flex-col items-center justify-center gap-1 py-2 min-h-[52px] rounded-2xl transition active:scale-95 ${
              historyOpen ? "text-purple-300 bg-purple-500/12" : "text-slate-400"
            }`}
          >
            <div className="relative">
              <Clock className="w-5 h-5" />
              {stories.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-purple-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                  {stories.length}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold">Histórico</span>
          </button>
        </div>
      </nav>

      {/* Modals & Drawers */}
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        hasServerKey={hasServerKey}
        onSave={handleSaveSettings}
      />

      <HistoryDrawer
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        stories={stories}
        onSelect={(st) => setActiveStory(st)}
        onDelete={handleDeleteStory}
      />
    </div>
  );
}
