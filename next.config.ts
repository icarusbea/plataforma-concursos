import type { NextConfig } from "next";

// Configuração do Next.js.
// Deixamos o "cacheComponents" desligado para manter o código simples:
// todas as páginas com login são montadas na hora, a cada acesso.
const nextConfig: NextConfig = {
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
