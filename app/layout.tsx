import type { Metadata, Viewport } from "next";
import { PwaRegistration } from "@/components/PwaRegistration";
import "./globals.css";

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: "Vitrine Viva Digital | Moda com novidades toda semana",
  description:
    "Landing page e vitrine digital para loja de roupas de bairro, com novidades visuais e atendimento direto pelo WhatsApp.",
  openGraph: {
    title: "Vitrine Viva Digital",
    description:
      "Veja lançamentos da semana, escolha sua peça favorita e fale com a loja pelo WhatsApp.",
    type: "website",
    images: [
      {
        url: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
        width: 1200,
        height: 630,
        alt: "Fachada elegante de loja de roupas",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Vitrine Viva",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#7f3548",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body suppressHydrationWarning>
        <PwaRegistration />
        {children}
      </body>
    </html>
  );
}
