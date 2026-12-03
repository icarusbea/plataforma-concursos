import type { NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/proxy";

// O "proxy" roda antes de cada página (no Next.js 16 ele substitui o antigo "middleware").
export async function proxy(request: NextRequest) {
  return atualizarSessao(request);
}

export const config = {
  // Roda em todas as páginas, menos arquivos estáticos (imagens, ícones etc.)
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon|apple-icon|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
