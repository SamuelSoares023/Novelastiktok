import { CharacterCategory, CharacterExpression } from "@/types/story";

export interface FruitPalette {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
}

const KNOWN_PALETTES: Array<{ keywords: string[]; palette: FruitPalette }> = [
  // Vermelhas / Rosas
  { keywords: ["morango", "cereja", "framboesa", "acerola"], palette: { primaryColor: "#FB7185", secondaryColor: "#E11D48", accentColor: "#16A34A" } },
  { keywords: ["maca", "maçã", "roma", "romã", "tomate"], palette: { primaryColor: "#EF4444", secondaryColor: "#B91C1C", accentColor: "#22C55E" } },
  { keywords: ["pitaya", "pitaia", "fruta do dragao", "fruta-do-dragão"], palette: { primaryColor: "#EC4899", secondaryColor: "#BE185D", accentColor: "#84CC16" } },
  { keywords: ["goiaba"], palette: { primaryColor: "#84CC16", secondaryColor: "#4D7C0F", accentColor: "#FB7185" } },
  { keywords: ["melancia"], palette: { primaryColor: "#22C55E", secondaryColor: "#14532D", accentColor: "#F43F5E" } },
  { keywords: ["beterraba", "rabanete"], palette: { primaryColor: "#BE185D", secondaryColor: "#831843", accentColor: "#22C55E" } },

  // Roxas / Azuis
  { keywords: ["uva", "acai", "açaí", "jabuticaba", "amora", "ameixa", "figo"], palette: { primaryColor: "#A855F7", secondaryColor: "#581C87", accentColor: "#22C55E" } },
  { keywords: ["berinjela"], palette: { primaryColor: "#7E22CE", secondaryColor: "#3B0764", accentColor: "#22C55E" } },
  { keywords: ["mirtilo", "blueberry"], palette: { primaryColor: "#3B82F6", secondaryColor: "#1E3A8A", accentColor: "#93C5FD" } },

  // Verdes
  { keywords: ["abacate"], palette: { primaryColor: "#4ADE80", secondaryColor: "#15803D", accentColor: "#78350F" } },
  { keywords: ["limao", "limão", "lima"], palette: { primaryColor: "#84CC16", secondaryColor: "#4D7C0F", accentColor: "#DCFCE7" } },
  { keywords: ["pera", "pêra"], palette: { primaryColor: "#BEF264", secondaryColor: "#65A30D", accentColor: "#3F6212" } },
  { keywords: ["kiwi"], palette: { primaryColor: "#84CC16", secondaryColor: "#4D7C0F", accentColor: "#92400E" } },
  { keywords: ["coco", "côco", "graviola"], palette: { primaryColor: "#22C55E", secondaryColor: "#166534", accentColor: "#ECFCCB" } },
  { keywords: ["brocolis", "brócolis", "pepino", "abobrinha", "alface", "couve", "quiabo", "ervilha"], palette: { primaryColor: "#16A34A", secondaryColor: "#14532D", accentColor: "#86EFAC" } },

  // Amarelas / Douradas
  { keywords: ["banana", "melao", "melão", "milho"], palette: { primaryColor: "#FDE047", secondaryColor: "#CA8A04", accentColor: "#713F12" } },
  { keywords: ["maracuja", "maracujá", "carambola", "abacaxi", "caju"], palette: { primaryColor: "#FACC15", secondaryColor: "#B45309", accentColor: "#15803D" } },
  { keywords: ["pimentao amarelo", "pimentão amarelo"], palette: { primaryColor: "#FACC15", secondaryColor: "#CA8A04", accentColor: "#16A34A" } },

  // Laranjas / Pêssego (somente frutas realmente alaranjadas)
  { keywords: ["laranja", "tangerina", "mexerica", "bergamota", "mamao", "mamão", "caqui", "cenoura", "abobora", "abóbora"], palette: { primaryColor: "#FB923C", secondaryColor: "#C2410C", accentColor: "#22C55E" } },
  { keywords: ["manga", "pessego", "pêssego", "damasco"], palette: { primaryColor: "#FB923C", secondaryColor: "#EA580C", accentColor: "#EF4444" } },
  { keywords: ["pimentao", "pimentão"], palette: { primaryColor: "#EF4444", secondaryColor: "#991B1B", accentColor: "#22C55E" } },

  // Marrons / Beges / Brancas (Raízes e afins)
  { keywords: ["batata", "mandioca", "aipim", "inhame", "cara", "cará", "gengibre", "cupuacu", "cupuaçu", "tamarindo"], palette: { primaryColor: "#D6B278", secondaryColor: "#926B36", accentColor: "#573D1B" } },
  { keywords: ["cebola"], palette: { primaryColor: "#E9D5FF", secondaryColor: "#9333EA", accentColor: "#581C87" } },
  { keywords: ["alho", "cogumelo", "couve-flor"], palette: { primaryColor: "#F1F5F9", secondaryColor: "#94A3B8", accentColor: "#64748B" } },
];

const CATEGORY_FALLBACK: Record<CharacterCategory, FruitPalette> = {
  fruta: { primaryColor: "#EC4899", secondaryColor: "#9D174D", accentColor: "#22C55E" },
  legume: { primaryColor: "#22C55E", secondaryColor: "#15803D", accentColor: "#86EFAC" },
  raiz: { primaryColor: "#D6B278", secondaryColor: "#855E2B", accentColor: "#22C55E" },
};

const VALID_EXPRESSIONS: CharacterExpression[] = [
  "angry",
  "happy",
  "cool",
  "shocked",
  "smug",
  "sad",
  "zen",
  "dramatic",
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function inferFruitPalette(name: string, category: CharacterCategory): FruitPalette {
  const normalized = normalizeText(name);
  if (normalized) {
    for (const entry of KNOWN_PALETTES) {
      if (entry.keywords.some((kw) => normalized.includes(normalizeText(kw)))) {
        return entry.palette;
      }
    }
  }
  return CATEGORY_FALLBACK[category] || CATEGORY_FALLBACK.fruta;
}

export function isValidHex(color?: string): color is string {
  return Boolean(color && /^#([0-9A-Fa-f]{6})$/.test(color.trim()));
}

export function sanitizeExpression(expr?: string): CharacterExpression {
  if (expr && VALID_EXPRESSIONS.includes(expr as CharacterExpression)) {
    return expr as CharacterExpression;
  }
  return "happy";
}
