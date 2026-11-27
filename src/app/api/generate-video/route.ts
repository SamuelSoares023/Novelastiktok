import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_VIDEO_MODEL, getGeminiClient, verifyAccessPin } from "@/lib/gemini";
import { AspectRatio } from "@/types/story";

interface GenerateVideoPayload {
  prompt: string;
  aspectRatio?: AspectRatio;
  durationSeconds?: number;
  referenceImageDataUrl?: string;
  videoModel?: string;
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

    const { ai } = getGeminiClient(req);
    const model = body.videoModel?.trim() || DEFAULT_VIDEO_MODEL;
    const aspectRatio: AspectRatio = body.aspectRatio === "16:9" ? "16:9" : "9:16";
    const durationSeconds = Math.min(8, Math.max(5, Number(body.durationSeconds) || 8));

    let imageInput: { imageBytes: string; mimeType: string } | undefined;
    if (body.referenceImageDataUrl?.startsWith("data:image/")) {
      const match = body.referenceImageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        imageInput = {
          mimeType: match[1],
          imageBytes: match[2],
        };
      }
    }

    const operation = await ai.models.generateVideos({
      model,
      prompt: body.prompt.trim(),
      ...(imageInput ? { image: imageInput } : {}),
      config: {
        aspectRatio,
        numberOfVideos: 1,
        durationSeconds,
      },
    });

    if (!operation?.name) {
      throw new Error("A API não retornou o identificador da operação de vídeo.");
    }

    return NextResponse.json({
      operationName: operation.name,
      done: Boolean(operation.done),
      model,
    });
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? err.message : "Erro ao iniciar geração de vídeo.";
    console.error("[generate-video]", rawMsg);

    let friendlyMsg = rawMsg;
    if (rawMsg.includes("404") || rawMsg.toLowerCase().includes("not found")) {
      friendlyMsg = `Modelo de vídeo não encontrado ou não liberado para esta chave (${rawMsg}). Tente ajustar o modelo de vídeo nas Configurações (ex: veo-3.0-generate-001 ou veo-2.0-generate-001).`;
    } else if (rawMsg.includes("403") || rawMsg.toLowerCase().includes("billing") || rawMsg.toLowerCase().includes("quota")) {
      friendlyMsg = `A geração de vídeo exige faturamento ativo (Pay-as-you-go) na conta Google AI Studio vinculada à sua chave. Detalhe: ${rawMsg}`;
    }

    return NextResponse.json({ error: friendlyMsg }, { status: 500 });
  }
}
