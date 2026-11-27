import { NextRequest, NextResponse } from "next/server";
import { resolveApiKey, verifyAccessPin } from "@/lib/gemini";

interface OperationResponse {
  name?: string;
  done?: boolean;
  error?: { message?: string; code?: number };
  response?: {
    generateVideoResponse?: {
      generatedSamples?: Array<{
        video?: { uri?: string };
      }>;
    };
    generatedVideos?: Array<{
      video?: { uri?: string };
    }>;
  };
}

export async function GET(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const operationName = req.nextUrl.searchParams.get("operationName")?.trim();
    if (!operationName || !operationName.startsWith("models/")) {
      return NextResponse.json({ error: "operationName inválido." }, { status: 400 });
    }

    const apiKey = resolveApiKey(req);
    const url = `https://generativelanguage.googleapis.com/v1beta/${operationName}`;

    const res = await fetch(url, {
      method: "GET",
      headers: {
        "x-goog-api-key": apiKey,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Falha ao consultar status do vídeo (${res.status}): ${errText}` },
        { status: res.status }
      );
    }

    const data = (await res.json()) as OperationResponse;

    if (data.error) {
      return NextResponse.json({
        done: true,
        error: data.error.message || "Falha na renderização do vídeo pela API.",
      });
    }

    if (!data.done) {
      return NextResponse.json({
        done: false,
        status: "processing",
      });
    }

    const videoUri =
      data.response?.generateVideoResponse?.generatedSamples?.[0]?.video?.uri ||
      data.response?.generatedVideos?.[0]?.video?.uri;

    if (!videoUri) {
      return NextResponse.json({
        done: true,
        error: "Operação concluída, mas a API não retornou o link do vídeo (pode ter sido bloqueado por filtro de segurança).",
      });
    }

    return NextResponse.json({
      done: true,
      videoUri,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao verificar status do vídeo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
