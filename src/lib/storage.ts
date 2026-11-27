import { Character, GeneratedStory, UserSettings } from "@/types/story";

const STORIES_KEY = "fruitstudio_stories_v1";
const CUSTOM_CHARS_KEY = "fruitstudio_custom_chars_v1";
const SETTINGS_KEY = "fruitstudio_settings_v1";
const PIN_KEY = "fruitstudio_access_pin_v1";

export const DEFAULT_SETTINGS: UserSettings = {
  customApiKey: "",
  textModel: "gemini-3.8-flash",
  imageModel: "gemini-3.1-flash-image",
  videoModel: "gemini-omni-1.1-flash",
};

export function loadStories(): GeneratedStory[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORIES_KEY);
    return raw ? (JSON.parse(raw) as GeneratedStory[]) : [];
  } catch {
    return [];
  }
}

export function saveStory(story: GeneratedStory): GeneratedStory[] {
  const current = loadStories().filter((s) => s.id !== story.id);
  const updated = [story, ...current].slice(0, 25);
  try {
    localStorage.setItem(STORIES_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function deleteStory(id: string): GeneratedStory[] {
  const updated = loadStories().filter((s) => s.id !== id);
  try {
    localStorage.setItem(STORIES_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function loadCustomCharacters(): Character[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_CHARS_KEY);
    return raw ? (JSON.parse(raw) as Character[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomCharacter(char: Character): Character[] {
  const current = loadCustomCharacters().filter((c) => c.id !== char.id);
  const updated = [char, ...current];
  try {
    localStorage.setItem(CUSTOM_CHARS_KEY, JSON.stringify(updated));
  } catch {
    // ignore quota errors
  }
  return updated;
}

export function deleteCustomCharacter(id: string): Character[] {
  const updated = loadCustomCharacters().filter((c) => c.id !== id);
  try {
    localStorage.setItem(CUSTOM_CHARS_KEY, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const merged = { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
    // Migra modelos antigos (desativados pelo Google) para os atuais
    if (merged.textModel === "gemini-2.5-flash") merged.textModel = DEFAULT_SETTINGS.textModel;
    if (merged.imageModel === "gemini-2.5-flash-image") merged.imageModel = DEFAULT_SETTINGS.imageModel;
    if (merged.videoModel.startsWith("veo-")) merged.videoModel = DEFAULT_SETTINGS.videoModel;
    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadAccessPin(): string {
  if (typeof window === "undefined") return "";
  return sessionStorage.getItem(PIN_KEY) || "";
}

export function saveAccessPin(pin: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(PIN_KEY, pin);
}

export function buildApiHeaders(settings: UserSettings): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const pin = loadAccessPin();
  if (pin) headers["x-access-pin"] = pin;
  if (settings.customApiKey?.trim()) {
    headers["x-gemini-api-key"] = settings.customApiKey.trim();
  }
  return headers;
}
