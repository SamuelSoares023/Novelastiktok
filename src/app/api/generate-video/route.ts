import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_VIDEO_MODEL, resolveApiKey, verifyAccessPin } from "@/lib/gemini";
import { AspectRatio } from "@/types/story";

export const maxDuration = 300;

interface GenerateVideoPayload {
  prompt: string;
  aspectRatio?: AspectRatio;
  durationSeconds?: number;
  referenceImageDataUrl?: string;
  videoModel?: string;
}

// Procura recursivamente o primeiro objeto de vídeo (com "uri") na resposta da Interactions API.
function findVideoUri(node: unknown): string | undefined {
  if (!node || typeof node !== "object") return undefined;
  const obj = node as Record<string, unknown>;
  if (typeof obj.uri === "string" && (obj.type === "video" || String(obj.mime_type || "").startsWith("video/"))) {
    return obj.uri;
  }
  for (const value of Object.values(obj)) {
    const found = findVideoUri(value);
    if (found) return found;
  }
  return undefined;
}

export async function POST(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado (PIN inválido)." }, { status: 401 });
    }

    const body = (await req.json()) as GenerateVideoPayload;
    if (!body.prompt?.trim()) {
      return NextResponse.json({ error: "Prompt de vídeo vazio." }, { status: 400 });
    }

    const apiKey = resolveApiKey(req);
    const model = body.videoModel?.trim() || DEFAULT_VIDEO_MODEL;
    const aspectRatio: AspectRatio = body.aspectRatio === "16:9" ? "16:9" : "9:16";
    const prompt = body.prompt.trim();

    let input: unknown = prompt;
    if (body.referenceImageDataUrl?.startsWith("data:image/")) {
      const match = body.referenceImageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        input = [
          { type: "image", data: match[2], mime_type: match[1] },
          { type: "text", text: prompt },
        ];
      }
    }

    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        model,
        input,
        response_format: { type: "video", aspect_ratio: aspectRatio, delivery: "uri" },
      }),
    });

    const rawText = await res.text();
    if (!res.ok) {
      throw new Error(`${res.status} ${rawText.slice(0, 400)}`);
    }

    const data = JSON.parse(rawText) as unknown;
    const uri = findVideoUri(data);
    if (!uri) {
      throw new Error(
        "A API não retornou o vídeo (pode ter sido bloqueado por filtro de segurança). Tente ajustar o prompt."
      );
    }

    const fileMatch = uri.match(/files\/([A-Za-z0-9_-]+)/);
    if (fileMatch) {
      // O vídeo vira um arquivo; o app consulta o estado até ficar ACTIVE.
      return NextResponse.json({ operationName: `files/${fileMatch[1]}`, done: false, model });
    }
    return NextResponse.json({ done: true, videoUri: uri, model });
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "Erro ao iniciar geração de vídeo.";
    console.error("[generate-video]", rawMsg);

    let friendlyMsg = rawMsg;
    if (rawMsg.includes("404") || rawMsg.toLowerCase().includes("not found")) {
      friendlyMsg = `Modelo de vídeo não encontrado ou não liberado para esta chave (${rawMsg}). Confira o modelo nas Configurações (padrão: gemini-omni-1.1-flash).`;
    } else if (rawMsg.includes("403") || rawMsg.toLowerCase().includes("billing") || rawMsg.toLowerCase().includes("quota")) {
      friendlyMsg = `A geração de vídeo exige faturamento ativo (Pay-as-you-go) na conta Google AI Studio vinculada à sua chave. Detalhe: ${rawMsg}`;
    }

    return NextResponse.json({ error: friendlyMsg }, { status: 500 });
  }
}
