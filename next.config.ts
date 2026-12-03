import type { NextConfig } from "next";

// Configuração do Next.js.
// Deixamos o "cacheComponents" desligado para manter o código simples:
// todas as páginas com login são montadas na hora, a cada acesso.
const nextConfig: NextConfig = {
  // Permite enviar o PDF do edital (até 4 MB) para a IA no painel admin
  experimental: {
    serverActions: { bodySizeLimit: "5mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
