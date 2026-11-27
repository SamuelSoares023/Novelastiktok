export type CharacterCategory = "fruta" | "legume" | "raiz";

export type CharacterExpression =
  | "angry"
  | "happy"
  | "cool"
  | "shocked"
  | "smug"
  | "sad"
  | "zen"
  | "dramatic";

export interface Character {
  id: string;
  name: string;
  nickname: string;
  category: CharacterCategory;
  personality: string;
  visualDescription: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  expression: CharacterExpression;
  customImageUrl?: string;
  isCustom?: boolean;
}

export type AppMode = "storytelling" | "historia" | "personagem";

export type AspectRatio = "9:16" | "16:9";

export interface ChapterVideoState {
  status: "idle" | "generating" | "done" | "error";
  operationName?: string;
  videoUrl?: string;
  error?: string;
  progressText?: string;
}

export interface StoryChapter {
  chapterNumber: number;
  title: string;
  featuredCharacters: string[];
  dialoguePtBr: string;
  sceneActionPtBr: string;
  cameraMovement: string;
  soundEffects: string;
  videoPromptEn: string;
  durationSeconds: number;
}

export interface GeneratedStory {
  id: string;
  createdAt: string;
  mode: "storytelling" | "historia";
  title: string;
  viralHook: string;
  synopsis: string;
  tiktokCaption: string;
  hashtags: string[];
  aspectRatio: AspectRatio;
  selectedCharacters: Character[];
  chapters: StoryChapter[];
}

export interface UserSettings {
  customApiKey: string;
  textModel: string;
  imageModel: string;
  videoModel: string;
}

export interface GeneratedCharacterResult {
  name: string;
  nickname: string;
  category: CharacterCategory;
  personality: string;
  visualDescription: string;
  videoPromptEn: string;
  voiceProfilePtBr: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  expression: CharacterExpression;
  imageDataUrl?: string;
}
