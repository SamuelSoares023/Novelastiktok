import { NextRequest, NextResponse } from "next/server";
import { resolveApiKey, verifyAccessPin } from "@/lib/gemini";

interface FileResource {
  name?: string;
  state?: string;
  error?: { message?: string };
}

export async function GET(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const operationName = req.nextUrl.searchParams.get("operationName")?.trim();
    if (!operationName || !/^files\/[A-Za-z0-9_-]+$/.test(operationName)) {
      return NextResponse.json({ error: "operationName inválido." }, { status: 400 });
    }

    const apiKey = resolveApiKey(req);
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/${operationName}`, {
      method: "GET",
      headers: { "x-goog-api-key": apiKey },
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Falha ao consultar status do vídeo (${res.status}): ${errText.slice(0, 300)}` },
        { status: res.status }
      );
    }

    const data = (await res.json()) as FileResource;
    const state = (data.state || "").toUpperCase();

    if (state === "FAILED") {
      return NextResponse.json({
        done: true,
        error: data.error?.message || "Falha na renderização do vídeo pela API.",
      });
    }

    if (state !== "ACTIVE") {
      return NextResponse.json({ done: false, status: "processing" });
    }

    return NextResponse.json({
      done: true,
      videoUri: `https://generativelanguage.googleapis.com/v1beta/${operationName}:download?alt=media`,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao verificar status do vídeo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
