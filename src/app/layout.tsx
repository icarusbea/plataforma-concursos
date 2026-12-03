import type { Metadata, Viewport } from "next";
import { Inter, Josefin_Sans } from "next/font/google";
import { DESCRICAO_PRODUTO, NOME_PRODUTO } from "@/lib/marca";
import "./globals.css";

// Fontes do Google: Inter (texto) e Josefin Sans (títulos)
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: NOME_PRODUTO, template: `%s · ${NOME_PRODUTO}` },
  description: DESCRICAO_PRODUTO,
  appleWebApp: { title: NOME_PRODUTO, statusBarStyle: "default" },
};

// Cor da barra do navegador no celular, conforme o modo claro/escuro
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eceef1" },
    { media: "(prefers-color-scheme: dark)", color: "#181b21" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${josefin.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
