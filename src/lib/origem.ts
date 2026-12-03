import { headers } from "next/headers";

// Descobre o endereço do site que a pessoa está usando
// (ex.: http://localhost:3000 no computador ou https://seusite.com.br na Vercel).
// Usado para montar os links dos e-mails de confirmação e de senha.
export async function origemDoSite() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocolo = h.get("x-forwarded-proto") ?? "http";
  return `${protocolo}://${host}`;
}
