import type { MetadataRoute } from "next";
import { DESCRICAO_PRODUTO, NOME_PRODUTO } from "@/lib/marca";

// Manifesto do app: permite "instalar" o site na tela inicial do celular.
// Os ícones em PNG definitivos entram na Fase 6, junto com a marca final.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOME_PRODUTO,
    short_name: "Pétala",
    description: DESCRICAO_PRODUTO,
    lang: "pt-BR",
    start_url: "/painel",
    display: "standalone",
    background_color: "#181b21",
    theme_color: "#181b21",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
