import { NextRequest, NextResponse } from "next/server";
import { resolveApiKey, verifyAccessPin } from "@/lib/gemini";

export async function GET(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    const uri = req.nextUrl.searchParams.get("uri")?.trim();
    const filename = req.nextUrl.searchParams.get("filename")?.trim() || "capitulo-fruitstudio.mp4";

    if (!uri || !uri.startsWith("https://generativelanguage.googleapis.com/")) {
      return NextResponse.json({ error: "URI de vídeo inválida." }, { status: 400 });
    }

    const apiKey = resolveApiKey(req);
    const upstream = await fetch(uri, {
      headers: {
        "x-goog-api-key": apiKey,
      },
    });

    if (!upstream.ok || !upstream.body) {
      return NextResponse.json(
        { error: `Erro ao baixar vídeo (${upstream.status}).` },
        { status: upstream.status }
      );
    }

    const safeFilename = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
    const isDownload = req.nextUrl.searchParams.get("download") === "1";

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("content-type") || "video/mp4",
        ...(isDownload
          ? { "Content-Disposition": `attachment; filename="${safeFilename}"` }
          : { "Content-Disposition": `inline; filename="${safeFilename}"` }),
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao transmitir vídeo.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
