"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { registrarArquivo } from "@/app/admin/topicos/acoes";
import { criarClienteNavegador } from "@/lib/supabase/client";

const TIPOS_ACEITOS = "application/pdf,video/mp4,video/webm,image/png,image/jpeg,image/webp";
const LIMITE_MB = 50;

// Envia um arquivo (PDF, vídeo ou imagem) direto do navegador para o Storage do Supabase.
// O envio usa o login da admin; o banco só aceita se ela for admin (regras do Storage).
export function EnviarArquivo({ topicoId }: { topicoId: string }) {
  const router = useRouter();
  const [mensagem, setMensagem] = useState<{ ok: boolean; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const form = evento.currentTarget;
    const dados = new FormData(form);
    const arquivo = dados.get("arquivo") as File | null;
    const titulo = String(dados.get("titulo") ?? "").trim() || arquivo?.name || "";

    if (!arquivo || arquivo.size === 0) return setMensagem({ ok: false, texto: "Escolha um arquivo." });
    if (arquivo.size > LIMITE_MB * 1024 * 1024) {
      return setMensagem({ ok: false, texto: `O arquivo passa de ${LIMITE_MB} MB.` });
    }

    setEnviando(true);
    setMensagem(null);
    // Nome seguro: sem acentos e espaços
    const nomeLimpo = arquivo.name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9.-]+/g, "-")
      .toLowerCase();
    const caminho = `${topicoId}/${Date.now()}-${nomeLimpo}`;

    const supabase = criarClienteNavegador();
    const { error } = await supabase.storage.from("materiais").upload(caminho, arquivo, { contentType: arquivo.type });
    if (error) {
      setEnviando(false);
      return setMensagem({ ok: false, texto: `Não deu para enviar: ${error.message}` });
    }

    const erro = await registrarArquivo(topicoId, titulo, caminho, arquivo.type);
    setEnviando(false);
    if (erro) return setMensagem({ ok: false, texto: erro });
    form.reset();
    setMensagem({ ok: true, texto: "Arquivo enviado!" });
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="space-y-3">
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Arquivo (PDF, vídeo MP4/WebM ou imagem; até {LIMITE_MB} MB)</span>
        <input
          name="arquivo"
          type="file"
          accept={TIPOS_ACEITOS}
          required
          className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-xl file:border file:border-borda file:bg-superficie file:px-3 file:font-semibold"
        />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-medium">Título (opcional)</span>
        <input
          name="titulo"
          className="min-h-11 w-full rounded-xl border border-borda bg-fundo px-3 text-base focus:border-destaque"
        />
      </label>
      <button
        type="submit"
        disabled={enviando}
        className="min-h-11 rounded-xl bg-destaque-forte px-4 text-sm font-semibold text-sobre-destaque disabled:opacity-60"
      >
        {enviando ? "Enviando…" : "Enviar arquivo"}
      </button>
      {mensagem && (
        <p role={mensagem.ok ? "status" : "alert"} className={`text-sm ${mensagem.ok ? "text-verde" : "text-erro"}`}>
          {mensagem.texto}
        </p>
      )}
    </form>
  );
}
