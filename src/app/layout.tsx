import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FruitStudio AI — Histórias & Vídeos 3D com Frutas",
  description:
    "Crie roteiros virais de 1 a 12 capítulos, personagens 3D de frutas e vídeos prontos para TikTok e Reels usando a API do Gemini.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "FruitStudio AI",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#070B14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-[100dvh] bg-navy-950 text-slate-100 antialiased selection:bg-pink-500/30 selection:text-pink-100 touch-manipulation">
        {children}
      </body>
    </html>
  );
}
