import type { Metadata } from "next";
import Link from "next/link";
import { MenuAdmin } from "@/components/admin/MenuAdmin";
import { Logo } from "@/components/Logo";
import { exigirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" } };

// Moldura do painel admin. Só quem tem papel "admin" entra (os outros veem "página não encontrada").
export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const { supabase } = await exigirAdmin();
  const { count } = await supabase
    .from("reportes_erro")
    .select("*", { count: "exact", head: true })
    .eq("status", "aberto");

  return (
    <div className="min-h-dvh">
      <header className="border-b border-borda bg-fundo">
        <div className="mx-auto max-w-5xl space-y-2 px-4 py-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Logo href="/admin" />
              <span className="rounded-full bg-destaque-forte px-2 py-0.5 text-xs font-semibold text-sobre-destaque">
                admin
              </span>
            </div>
            <Link href="/painel" className="inline-flex min-h-11 items-center px-2 text-sm font-medium text-texto-suave hover:text-texto">
              Voltar ao app
            </Link>
          </div>
          <MenuAdmin reportesAbertos={count ?? 0} />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-16">{children}</main>
    </div>
  );
}
