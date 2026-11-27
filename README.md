# 🍍 FruitStudio AI (v3 Mobile-First & PWA)

Ferramenta web em **Next.js + Tailwind CSS + API do Google Gemini** projetada para usar **direto no celular (como aplicativo instalado / PWA)** ou no computador. Cria roteiros virais (TikTok, Reels e Shorts), personagens 3D nas cores reais das frutas e gera os vídeos capítulo por capítulo — **100% para uso próprio, sem paywall**.

## ✨ Novidades da v3 (Celular)

- **Barra de navegação inferior fixa** para trocar com o polegar entre *Frutas*, *História*, *Criar 3D* e *Histórico*.
- **Modo App (PWA):** instale na tela inicial do Android ou iPhone com ícone próprio e suporte a *safe-area*.
- **Campos sem zoom automático** (`16px` no mobile) e botões de toque confortáveis (`44px+`), incluindo stepper **`-` / `+`** para escolher de 1 a 12 capítulos.
- **Atalho horizontal de capítulos (`Cap 1` a `Cap 12`)** fixo no topo do estúdio de resultados.
- **Botão Compartilhar nativo** para mandar roteiro, legenda ou vídeo `.mp4` direto para WhatsApp, TikTok ou Notas.
- **Gavetas estilo Bottom Sheet** para *Configurações da API* e *Histórico*.
- **Cores reais das frutas** no Criador 3D (detecção automática + ajuste manual opcional).

---

## 📱 Como subir no GitHub usando apenas o celular (GitHub Codespaces)

1. Acesse [github.com](https://github.com) no navegador do celular, toque em **+** → **New repository**.
2. Dê o nome `fruit-studio-ai`, marque **Add a README file** e toque em **Create repository**.
3. Na página do repositório, toque em **Code** → aba **Codespaces** → **Create codespace on main** *(ative "Para computador" no navegador se o botão não aparecer)*.
4. Arraste ou faça upload do arquivo `fruit-studio-ai-github-v3.zip` para dentro do explorador de arquivos do Codespace.
5. Abra o menu (☰) → **Terminal** → **New Terminal** e execute:

```bash
unzip fruit-studio-ai-github-v3.zip
cp -r fruit-studio-ai/. .
rm -rf fruit-studio-ai fruit-studio-ai-github-v3.zip
git add .
git commit -m "Subindo FruitStudio AI v3 Mobile"
git push
```

---

## 🚀 Publicar grátis na Vercel (também pelo celular)

1. Acesse [vercel.com](https://vercel.com), entre com sua conta do **GitHub** e toque em **Add New → Project**.
2. Toque em **Import** no repositório `fruit-studio-ai`.
3. Em **Environment Variables**, adicione:
   - `GEMINI_API_KEY` → sua chave do [Google AI Studio](https://aistudio.google.com/apikey)
   - `APP_ACCESS_PIN` *(opcional)* → uma senha/PIN pessoal para travar o acesso
   - `GEMINI_TEXT_MODEL` *(opcional)* → padrão `gemini-3.8-flash`
   - `GEMINI_IMAGE_MODEL` *(opcional)* → padrão `gemini-3.1-flash-image`
   - `GEMINI_VIDEO_MODEL` *(opcional)* → padrão `gemini-omni-1.1-flash`
4. Toque em **Deploy**. Quando abrir o link no celular, use **Adicionar à tela inicial** para usar em tela cheia como aplicativo!
