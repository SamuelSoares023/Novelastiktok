import { NextRequest, NextResponse } from "next/server";
import {
  cleanJsonResponse,
  generateContentWithRetry,
  DEFAULT_IMAGE_MODEL,
  DEFAULT_TEXT_MODEL,
  getGeminiClient,
  verifyAccessPin,
} from "@/lib/gemini";
import { inferFruitPalette, isValidHex, sanitizeExpression } from "@/lib/fruitColors";
import { CharacterCategory } from "@/types/story";

interface GenerateCharacterPayload {
  name: string;
  category: CharacterCategory;
  personality: string;
  accessories: string;
  generateImage: boolean;
  customColors?: {
    primaryColor?: string;
    secondaryColor?: string;
    accentColor?: string;
  };
  textModel?: string;
  imageModel?: string;
}

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado (PIN inválido)." }, { status: 401 });
    }

    const body = (await req.json()) as GenerateCharacterPayload;
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Informe o nome da fruta, legume ou raiz." }, { status: 400 });
    }

    const category: CharacterCategory =
      body.category === "legume" || body.category === "raiz" ? body.category : "fruta";
    const fallbackPalette = inferFruitPalette(body.name, category);

    const { ai } = getGeminiClient(req);
    const textModel = body.textModel?.trim() || DEFAULT_TEXT_MODEL;
    const imageModel = body.imageModel?.trim() || DEFAULT_IMAGE_MODEL;

    // 1. Generate character sheet + real fruit colors + 3D prompt + video prompt via Gemini Text
    const profilePrompt = `Crie a ficha de um personagem 3D estilo Pixar/Disney baseado em:
- Nome: ${body.name}
- Categoria: ${category}
- Personalidade desejada: ${body.personality || "Divertido, expressivo e carismático"}
- Acessórios / Detalhes visuais: ${body.accessories || "Corpo humano bonito e bem proporcionado com roupa estilosa e acessórios (ex: brincos), cabeça sendo a própria fruta, rosto humano muito expressivo"}

REGRAS DE COR OBRIGATÓRIAS:
- Use EXCLUSIVAMENTE as cores naturais e reais de "${body.name}" (por exemplo: Pitaya é rosa-magenta vibrante com pontas verdes; Kiwi é marrom peludo por fora e verde vibrante por dentro; Coco Verde é verde vivo; Uva/Açaí/Jabuticaba é roxo escuro brilhante; Melancia é verde listrado; Banana é amarela; Morango é vermelho vivo com pontinhos amarelos).
- Retorne os códigos HEX fiéis às cores naturais reais de "${body.name}" em primaryColor, secondaryColor e accentColor.

Responda EXCLUSIVAMENTE em JSON válido:
{
  "name": "${body.name}",
  "nickname": "Apelido curto de 2 palavras (ex: O Malandro, A Diva)",
  "personality": "Resumo divertido da personalidade em 1 frase em PT-BR",
  "primaryColor": "#HEX da cor natural principal da casca/corpo de ${body.name}",
  "secondaryColor": "#HEX de um tom mais escuro da cor natural de ${body.name} para sombra/volume 3D",
  "accentColor": "#HEX da cor natural da folha, coroa, polpa ou detalhe de ${body.name}",
  "expression": "Escolha EXATAMENTE um entre: angry | happy | cool | shocked | smug | sad | zen | dramatic",
  "visualDescription": "Prompt visual detalhado em INGLÊS descrevendo um personagem 3D estilo Pixar/Disney de CORPO INTEIRO: corpo humano bonito e bem proporcionado (braços, pernas e mãos humanas normais, roupa justa e glamourosa e acessórios como brincos de argola e cinto; personagens femininas com figura curvilínea de ampulheta e vestido justo com decote em V, masculinos com físico atlético e musculoso, rosto rústico (sobrancelhas grossas franzidas, barba por fazer), regata branca justa, jeans e corrente de ouro grossa; a pele do corpo tem a mesma cor e textura da fruta da cabeça; estilo de desenho animado 3D, sem nudez ou conteúdo explícito) e a CABEÇA é a própria ${body.name} (a cabeça inteira é a fruta, com folha/cabinho no topo, não uma fruta pequena com bracinhos), com ROSTO MUITO HUMANO e expressivo: olhos grandes e brilhantes com cílios longos, sobrancelhas marcadas, lábios e dentes, emoção forte de novela, com as CORES NATURAIS E REAIS de ${body.name}, textura realista da casca/superfície, rosto expressivo, acessórios, iluminação de estúdio neutra sem filtro alaranjado, fundo azul-marinho escuro suave",
  "videoPromptEn": "Prompt pronto em INGLÊS para gerar um vídeo curto 9:16 do personagem 3D (${body.name} com suas cores naturais autênticas) se apresentando com fala em português brasileiro, expressões faciais ricas e movimento de câmera 3D",
  "voiceProfilePtBr": "Descrição do timbre de voz, sotaque e bordão característico em PT-BR"
}`;

    const textRes = await generateContentWithRetry(ai, {
      model: textModel,
      contents: profilePrompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.85,
      },
    });

    const parsed = JSON.parse(cleanJsonResponse(textRes.text || "{}")) as {
      name?: string;
      nickname?: string;
      personality?: string;
      primaryColor?: string;
      secondaryColor?: string;
      accentColor?: string;
      expression?: string;
      visualDescription?: string;
      videoPromptEn?: string;
      voiceProfilePtBr?: string;
    };

    const primaryColor = isValidHex(body.customColors?.primaryColor)
      ? body.customColors!.primaryColor!
      : isValidHex(parsed.primaryColor)
      ? parsed.primaryColor.trim()
      : fallbackPalette.primaryColor;

    const secondaryColor = isValidHex(body.customColors?.secondaryColor)
      ? body.customColors!.secondaryColor!
      : isValidHex(parsed.secondaryColor)
      ? parsed.secondaryColor.trim()
      : fallbackPalette.secondaryColor;

    const accentColor = isValidHex(body.customColors?.accentColor)
      ? body.customColors!.accentColor!
      : isValidHex(parsed.accentColor)
      ? parsed.accentColor.trim()
      : fallbackPalette.accentColor;

    const expression = sanitizeExpression(parsed.expression);

    const visualPrompt =
      parsed.visualDescription ||
      `Cute 3D Pixar-style animated ${body.name} character preserving the authentic true-to-life natural colors and skin texture of real ${body.name}, curvy hourglass figure (female) or muscular athletic build with rugged face, stubble, tank top and gold chain (male), body skin matching the fruit color and texture in a form-fitting glamorous outfit with accessories (cartoon style, non-explicit), normal human arms, legs and hands, the head is the fruit itself with a very human expressive face (big glossy eyes with long eyelashes, defined eyebrows, lips and teeth), ${body.accessories || "fun expression"}, neutral studio lighting, 8k render`;

    let imageDataUrl: string | undefined;
    let imageWarning: string | undefined;

    // 2. Optionally generate 3D portrait image via Gemini Image / Imagen
    if (body.generateImage !== false) {
      try {
        const fullImgPrompt = `${visualPrompt}. Authentic true-to-life natural colors of ${body.name} (dominant color ${primaryColor}, shadow tone ${secondaryColor}, leaf/detail accent ${accentColor}), strictly faithful to how real ${body.name} looks in nature, no artificial color tint. Full-body standing character shot, head to toe, centered, 3D animated movie still, Pixar and Disney studio style, hyper-detailed glossy skin, dramatic cinematic lighting, realistic fruit texture with subsurface scattering, clean neutral dark navy gradient studio background, no text, no watermark.`;

        if (imageModel.toLowerCase().startsWith("imagen")) {
          const imgRes = await ai.models.generateImages({
            model: imageModel,
            prompt: fullImgPrompt,
            config: {
              numberOfImages: 1,
              aspectRatio: "1:1",
            },
          });
          const b64 = imgRes.generatedImages?.[0]?.image?.imageBytes;
          if (b64) {
            imageDataUrl = `data:image/png;base64,${b64}`;
          }
        } else {
          const imgRes = await ai.models.generateContent({
            model: imageModel,
            contents: fullImgPrompt,
            config: {
              responseModalities: ["IMAGE", "TEXT"],
            },
          });

          const parts = imgRes.candidates?.[0]?.content?.parts || [];
          for (const part of parts) {
            if (part.inlineData?.data) {
              const mime = part.inlineData.mimeType || "image/png";
              imageDataUrl = `data:${mime};base64,${part.inlineData.data}`;
              break;
            }
          }
        }
      } catch (imgErr: unknown) {
        imageWarning =
          imgErr instanceof Error
            ? `Ficha criada com as cores naturais da fruta, mas a imagem 3D falhou (${imgErr.message}). Você pode trocar o modelo de imagem nas Configurações.`
            : "Ficha criada com as cores naturais da fruta, mas não foi possível renderizar a imagem 3D agora.";
      }
    }

    return NextResponse.json({
      character: {
        name: parsed.name || body.name,
        nickname: parsed.nickname || "O Novo Astro",
        category,
        personality: parsed.personality || body.personality || "Carismático e expressivo.",
        primaryColor,
        secondaryColor,
        accentColor,
        expression,
        visualDescription: visualPrompt,
        videoPromptEn: parsed.videoPromptEn || visualPrompt,
        voiceProfilePtBr: parsed.voiceProfilePtBr || "Voz expressiva e divertida em PT-BR.",
        imageDataUrl,
      },
      warning: imageWarning,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro ao gerar personagem 3D.";
    console.error("[generate-character]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
