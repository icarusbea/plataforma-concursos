"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

// Grava o aceite dos Termos (a data e hora vêm do banco, não do navegador)
export async function aceitarTermos(formData: FormData) {
  if (formData.get("aceite") !== "on") return;

  const supabase = await criarClienteServidor();
  await supabase.rpc("aceitar_termos");
  redirect("/painel");
}
