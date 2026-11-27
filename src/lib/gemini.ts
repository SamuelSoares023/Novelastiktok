import { GoogleGenAI } from "@google/genai";
import { NextRequest } from "next/server";

export const DEFAULT_TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.8-flash";
export const DEFAULT_IMAGE_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";
export const DEFAULT_VIDEO_MODEL = process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.1-flash";

export function verifyAccessPin(req: NextRequest): boolean {
  const requiredPin = process.env.APP_ACCESS_PIN?.trim();
  if (!requiredPin) return true;
  const providedPin = req.headers.get("x-access-pin")?.trim() || req.nextUrl.searchParams.get("pin")?.trim();
  return providedPin === requiredPin;
}

export function resolveApiKey(req: NextRequest): string {
  const headerKey = req.headers.get("x-gemini-api-key")?.trim();
  const envKey = process.env.GEMINI_API_KEY?.trim();
  const key = headerKey || envKey;
  if (!key) {
    throw new Error(
      "Chave da API do Gemini não configurada. Adicione GEMINI_API_KEY nas variáveis de ambiente da Vercel ou informe sua chave nas Configurações."
    );
  }
  return key;
}

export function getGeminiClient(req: NextRequest): { ai: GoogleGenAI; apiKey: string } {
  const apiKey = resolveApiKey(req);
  const ai = new GoogleGenAI({ apiKey });
  return { ai, apiKey };
}

export function cleanJsonResponse(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

const FALLBACK_TEXT_MODEL = "gemini-3.6-flash";

function isOverloaded(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("unavailable") ||
    msg.includes("high demand") ||
    msg.includes("overloaded") ||
    msg.includes("429")
  );
}

// Chama generateContent com novas tentativas e, se o modelo seguir sobrecarregado,
// usa um modelo de reserva.
export async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI["models"]["generateContent"]>[0]
) {
  const models = [params.model, ...(params.model !== FALLBACK_TEXT_MODEL ? [FALLBACK_TEXT_MODEL] : [])];
  let lastErr: unknown;
  for (const model of models) {
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await ai.models.generateContent({ ...params, model });
      } catch (err) {
        lastErr = err;
        if (!isOverloaded(err)) throw err;
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}
