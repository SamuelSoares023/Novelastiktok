import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const requiresPin = Boolean(process.env.APP_ACCESS_PIN?.trim());
  const hasServerKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    requiresPin,
    hasServerKey,
    defaultModels: {
      textModel: process.env.GEMINI_TEXT_MODEL || "gemini-3.8-flash",
      imageModel: process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image",
      videoModel: process.env.GEMINI_VIDEO_MODEL || "gemini-omni-1.1-flash",
    },
  });
}

export async function POST(req: NextRequest) {
  const requiredPin = process.env.APP_ACCESS_PIN?.trim();
  if (!requiredPin) {
    return NextResponse.json({ valid: true });
  }
  const body = (await req.json().catch(() => ({}))) as { pin?: string };
  const valid = body.pin?.trim() === requiredPin;
  if (!valid) {
    return NextResponse.json({ valid: false, error: "PIN incorreto." }, { status: 401 });
  }
  return NextResponse.json({ valid: true });
}
