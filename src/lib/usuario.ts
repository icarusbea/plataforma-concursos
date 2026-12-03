import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

// Busca quem está logado e o perfil dele.
// Se ninguém estiver logado, manda para a página de entrar.
export async function exigirUsuario() {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/entrar");
  }

  const { data: perfil } = await supabase
    .from("profiles")
    .select("nome, papel, aceite_termos_em, concurso_id, cargo_id, dias_estudo, horas_dia")
    .eq("id", data.user.id)
    .single();

  return { usuario: data.user, perfil, supabase };
}
