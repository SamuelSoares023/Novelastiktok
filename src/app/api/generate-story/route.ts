import { NextRequest, NextResponse } from "next/server";
import {
  cleanJsonResponse,
  generateContentWithRetry,
  DEFAULT_TEXT_MODEL,
  getGeminiClient,
  verifyAccessPin,
} from "@/lib/gemini";
import { AspectRatio, Character, StoryChapter } from "@/types/story";

interface GenerateStoryPayload {
  mode: "storytelling" | "historia";
  topic: string;
  scenario: string;
  tone: string;
  chaptersCount: number;
  durationSeconds: number;
  aspectRatio: AspectRatio;
  characters: Character[];
  textModel?: string;
}

export const maxDuration = 300;

export async function POST(req: NextRequest) {
  try {
    if (!verifyAccessPin(req)) {
      return NextResponse.json({ error: "Acesso não autorizado (PIN inválido)." }, { status: 401 });
    }

    const body = (await req.json()) as GenerateStoryPayload;
    const chaptersCount = Math.min(12, Math.max(1, Number(body.chaptersCount) || 4));
    const durationSeconds = Math.min(10, Math.max(5, Number(body.durationSeconds) || 8));
    const aspectRatio: AspectRatio = body.aspectRatio === "16:9" ? "16:9" : "9:16";
    const mode = body.mode === "historia" ? "historia" : "storytelling";

    if (mode === "storytelling" && (!body.characters || body.characters.length < 4 || body.characters.length > 6)) {
      return NextResponse.json(
        { error: "Selecione entre 4 e 6 personagens para o modo Storytelling de Frutas." },
        { status: 400 }
      );
    }

    const { ai } = getGeminiClient(req);
    const model = body.textModel?.trim() || DEFAULT_TEXT_MODEL;

    const characterBlock =
      body.characters && body.characters.length > 0
        ? body.characters
            .map(
              (c) =>
                `- ${c.name} (${c.nickname} | Categoria: ${c.category}): Personalidade: ${c.personality}. Visual 3D: ${c.visualDescription}`
            )
            .join("\n")
        : "Crie personagens originais de frutas, legumes ou raízes 3D super carismáticos adequados ao tema.";

    const systemInstruction = `Você é um roteirista premiado especialista em vídeos virais de animação 3D (estilo Pixar/Disney) de frutas e vegetais falantes para TikTok, Reels e YouTube Shorts no Brasil.
Sua missão é criar roteiros viciantes com ritmo acelerado, humor brasileiro natural, ganchos fortes nos primeiros 2 segundos e continuidade perfeita entre capítulos.
Responda EXCLUSIVAMENTE com um JSON válido, sem texto fora do JSON.`;

    const userPrompt = `Crie uma história completa dividida em EXATAMENTE ${chaptersCount} capítulos (${chaptersCount === 1 ? "episódio único" : "série conectada com gancho entre capítulos"}).

CONFIGURAÇÕES:
- Modo: ${mode === "storytelling" ? "Storytelling Viral de Frutas" : "História Livre em Capítulos"}
- Tema / Ideia central: ${body.topic || "Uma confusão épica e hilária na cozinha"}
- Cenário principal: ${body.scenario || "Cozinha moderna à meia-noite"}
- Tom / Estilo: ${body.tone || "Comédia viral brasileira"}
- Duração estimada de cada capítulo: ${durationSeconds} segundos
- Formato de vídeo: ${aspectRatio} (${aspectRatio === "9:16" ? "Vertical TikTok/Reels" : "Horizontal YouTube"})

ELENCO DE PERSONAGENS:
${characterBlock}

REGRAS OBRIGATÓRIAS:
1. O idioma dos títulos, sinopse, falas/diálogos, legenda e descrição de cena deve ser Português do Brasil (PT-BR) bem natural, expressivo e divertido.
2. VISUAL DOS PERSONAGENS (obrigatório): todo personagem é um híbrido humanoide estilo animação 3D Pixar/Disney — corpo humano atlético, bonito e bem proporcionado (físico padrão, braços, pernas e mãos humanas normais) com a CABEÇA sendo a própria fruta/legume/raiz (cabeça inteira é a fruta, com as cores e textura naturais, folha ou cabinho no topo). O ROSTO dentro da fruta é muito humano e expressivo: olhos grandes e brilhantes com cílios longos, sobrancelhas marcadas, nariz e lábios definidos, boca aberta mostrando dentes quando fala ou grita, emoções fortes e exageradas de novela. Cada personagem usa roupas e acessórios que combinam com a personalidade (vestido, camisa estampada, saia, salto, brincos de argola dourados, cinto etc.), personagens femininas têm figura curvilínea de ampulheta e vestidos justos e glamourosos (ex: vestido vermelho justo com decote em V e cinto dourado, saia lápis, salto alto, brincos de argola dourados); personagens masculinos têm físico atlético e musculoso, rosto marcante e rústico (sobrancelhas grossas e franzidas, barba por fazer ou cavanhaque, expressão de homem durão) e roupa de rua (regata branca justa, camiseta, jeans, grossa corrente de ouro no pescoço, pulseiras). Em TODOS os personagens a pele do corpo (braços, pernas, mãos) tem a mesma cor e textura da fruta da cabeça (ex: manchas, poros, textura de casca), e cabelo/topo da cabeça vem da própria fruta (folhas, cabinho, fibras). Se a história tiver criança, desenhe como versão pequena e fofa no mesmo estilo. Estilo de personagem de animação 3D, sem nudez e sem conteúdo explícito. NUNCA desenhe uma fruta pequena com bracinhos e perninhas. Ignore qualquer menção a "tiny arms and legs" ou "pequenos membros" nas descrições do elenco.
3. O campo "videoPromptEn" DEVE ser escrito em INGLÊS cinematográfico altamente detalhado para geradores de vídeo IA (Google Veo / Gemini Video). Inclua sempre: estilo "Pixar 3D animation, hyper-detailed glossy skin, dramatic cinematic neon lighting, telenovela drama", e para CADA personagem da cena a descrição "[nome] — anthropomorphic character with a fit, well-proportioned human body, wearing [roupa e acessórios, ex: for female characters a form-fitting glamorous V-neck dress with gold belt, curvy hourglass figure, high heels and gold hoop earrings; for male characters a muscular athletic build with a rugged face (thick furrowed eyebrows, stubble or goatee, tough guy expression), white fitted tank top or tee, jeans, thick gold chain necklace and bracelets; body skin matches the fruit's natural color and texture], and a [fruta] as the head (the whole head is the fruit with natural color, texture and leaf/stem on top) with a very human expressive face: big glossy eyes with long eyelashes, defined eyebrows, lips and teeth, exaggerated dramatic emotion; not a small fruit with tiny limbs" (mantendo consistência visual entre capítulos), ação clara, expressão facial, cenário, movimento de câmera e indicação do diálogo falado em português brasileiro entre aspas (ex: speaking in Brazilian Portuguese: "...").
4. Mantenha continuidade entre os ${chaptersCount} capítulos — cada capítulo termina com um mini-gancho que puxa o próximo, e o último capítulo entrega uma reviravolta ou piada final memorável.
5. Retorne EXATAMENTE esta estrutura JSON:
{
  "title": "Título chamativo da série/episódio",
  "viralHook": "Frase de gancho dos primeiros 2 segundos para prender retenção",
  "synopsis": "Resumo curto de 2 linhas da história",
  "tiktokCaption": "Legenda pronta para postar no TikTok/Reels incentivando comentários",
  "hashtags": ["#frutas3d", "#animacaoia", "#tiktokbrasil", "#humor", "#storytelling"],
  "chapters": [
    {
      "chapterNumber": 1,
      "title": "Nome curto do capítulo",
      "featuredCharacters": ["Nome Personagem 1", "Nome Personagem 2"],
      "dialoguePtBr": "Personagem 1: Fala natural...\nPersonagem 2: Resposta engraçada...",
      "sceneActionPtBr": "Descrição clara do que acontece visualmente na cena",
      "cameraMovement": "Ex: Close-up dramático puxando para plano aberto",
      "soundEffects": "Ex: Som de porta de geladeira abrindo, música tensa cômica",
      "videoPromptEn": "Detailed Pixar-style 3D animated vertical video prompt in English with consistent character visuals, lighting, camera motion, sound cues and spoken Brazilian Portuguese dialogue...",
      "durationSeconds": ${durationSeconds}
    }
  ]
}`;

    const response = await generateContentWithRetry(ai, {
      model,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        temperature: 0.9,
      },
    });

    const rawText = response.text || "";
    const cleaned = cleanJsonResponse(rawText);
    const parsed = JSON.parse(cleaned) as {
      title: string;
      viralHook: string;
      synopsis: string;
      tiktokCaption: string;
      hashtags: string[];
      chapters: StoryChapter[];
    };

    if (!parsed.chapters || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
      throw new Error("O modelo não retornou capítulos válidos. Tente novamente.");
    }

    const story = {
      id: `story_${Date.now()}`,
      createdAt: new Date().toISOString(),
      mode,
      title: parsed.title || "Episódio Sem Título",
      viralHook: parsed.viralHook || "",
      synopsis: parsed.synopsis || "",
      tiktokCaption: parsed.tiktokCaption || "",
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
      aspectRatio,
      selectedCharacters: body.characters || [],
      chapters: parsed.chapters.map((ch, idx) => ({
        chapterNumber: ch.chapterNumber || idx + 1,
        title: ch.title || `Capítulo ${idx + 1}`,
        featuredCharacters: Array.isArray(ch.featuredCharacters) ? ch.featuredCharacters : [],
        dialoguePtBr: ch.dialoguePtBr || "",
        sceneActionPtBr: ch.sceneActionPtBr || "",
        cameraMovement: ch.cameraMovement || "Plano médio dinâmico",
        soundEffects: ch.soundEffects || "Trilha cômica leve",
        videoPromptEn: ch.videoPromptEn || "",
        durationSeconds: ch.durationSeconds || durationSeconds,
      })),
    };

    return NextResponse.json({ story });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Erro inesperado ao gerar roteiro.";
    console.error("[generate-story]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
