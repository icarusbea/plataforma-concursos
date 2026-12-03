import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConcluir } from "@/components/BotaoConcluir";
import { nomeCurto } from "@/lib/estudo";
import { hojeEmBrasilia } from "@/lib/formatar";
import { exigirUsuario } from "@/lib/usuario";
import { Aula } from "./Aula";
import { Flashcards } from "./Flashcards";
import { MeusMateriais } from "./MeusMateriais";
import { Questoes } from "./Questoes";

export const metadata: Metadata = { title: "Tópico" };

const ABAS = [
  { id: "aula", rotulo: "Aula" },
  { id: "flashcards", rotulo: "Flashcards" },
  { id: "questoes", rotulo: "Questões" },
  { id: "materiais", rotulo: "Materiais" },
] as const;
type Aba = (typeof ABAS)[number]["id"];

const ICONE_MATERIAL: Record<string, string> = { link: "🔗", pdf: "📄", video: "▶️", imagem: "🖼️" };

// Aviso para quando a admin ainda não publicou o conteúdo da aba
function EmPreparacao({ oque }: { oque: string }) {
  return (
    <div className="py-6 text-center">
      <p className="text-4xl" aria-hidden="true">🌱</p>
      <p className="mt-2 font-semibold">{oque} em preparação</p>
      <p className="text-sm text-texto-suave">Enquanto isso, marque o tópico quando terminar de estudá-lo.</p>
    </div>
  );
}

export default async function PaginaTopico({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aba?: string }>;
}) {
  const { id } = await params;
  const { aba: abaParam } = await searchParams;
  const aba: Aba = ABAS.some((a) => a.id === abaParam) ? (abaParam as Aba) : "aula";
  const { supabase } = await exigirUsuario();

  const [{ data: topico }, { data: progresso }] = await Promise.all([
    supabase
      .from("topicos")
      .select("id, titulo, materias(nome)")
      .eq("id", id)
      .maybeSingle<{ id: string; titulo: string; materias: { nome: string } }>(),
    supabase.from("progresso_topicos").select("topico_id").eq("topico_id", id).maybeSingle(),
  ]);
  if (!topico) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <Link href="/materias" className="inline-flex min-h-11 items-center text-sm text-texto-suave hover:text-texto">
          ← {nomeCurto(topico.materias.nome)}
        </Link>
        <h1 className="font-titulo text-2xl leading-tight font-semibold sm:text-3xl">{topico.titulo}</h1>
        <div className="mt-3">
          <BotaoConcluir topicoId={topico.id} concluido={Boolean(progresso)} titulo={topico.titulo} grande />
        </div>
      </div>

      {/* Abas */}
      <nav aria-label="Conteúdo do tópico" className="grid grid-cols-4 gap-1 rounded-xl bg-superficie p-1">
        {ABAS.map((a) => (
          <Link
            key={a.id}
            href={`/topico/${id}?aba=${a.id}`}
            replace
            scroll={false}
            aria-current={aba === a.id ? "page" : undefined}
            className="flex min-h-11 items-center justify-center rounded-lg text-xs font-semibold text-texto-suave aria-[current=page]:bg-destaque-forte aria-[current=page]:text-sobre-destaque sm:text-sm"
          >
            {a.rotulo}
          </Link>
        ))}
      </nav>

      <section className="rounded-card border border-borda bg-superficie p-5">
        {aba === "aula" && <AbaAula topicoId={id} />}
        {aba === "flashcards" && <AbaFlashcards topicoId={id} />}
        {aba === "questoes" && <AbaQuestoes topicoId={id} />}
        {aba === "materiais" && <AbaMateriais topicoId={id} />}
      </section>
    </div>
  );
}

// Na Fase 5, quem não tiver assinatura verá aqui um aviso com botão para assinar.
// O bloqueio de verdade fica no banco (função tem_acesso).

async function AbaAula({ topicoId }: { topicoId: string }) {
  const { supabase } = await exigirUsuario();
  const { data: aula } = await supabase
    .from("aulas")
    .select("texto")
    .eq("topico_id", topicoId)
    .eq("status", "publicado")
    .maybeSingle();
  if (!aula?.texto) return <EmPreparacao oque="Aula" />;
  return <Aula texto={aula.texto} />;
}

async function AbaFlashcards({ topicoId }: { topicoId: string }) {
  const { supabase } = await exigirUsuario();
  const { data: cartoes } = await supabase
    .from("flashcards")
    .select("id, frente, verso")
    .eq("topico_id", topicoId)
    .eq("status", "publicado")
    .order("criado_em");
  if (!cartoes?.length) return <EmPreparacao oque="Flashcards" />;

  const { data: revisoes } = await supabase
    .from("flashcard_revisoes")
    .select("flashcard_id, proxima_revisao")
    .in("flashcard_id", cartoes.map((c) => c.id));
  const proxima = new Map((revisoes ?? []).map((r) => [r.flashcard_id, r.proxima_revisao as string]));
  const hoje = hojeEmBrasilia();

  return (
    <Flashcards
      cartoes={cartoes.map((c) => ({
        ...c,
        // pendente = nunca revisado, ou chegou o dia de revisar
        pendente: !proxima.has(c.id) || proxima.get(c.id)! <= hoje,
      }))}
    />
  );
}

async function AbaQuestoes({ topicoId }: { topicoId: string }) {
  const { supabase } = await exigirUsuario();
  const { data: questoes } = await supabase
    .from("questoes")
    .select("id, enunciado, alternativas, correta, explicacao")
    .eq("topico_id", topicoId)
    .eq("status", "publicado")
    .order("criado_em");
  if (!questoes?.length) return <EmPreparacao oque="Questões" />;

  const { data: respostas } = await supabase
    .from("respostas")
    .select("acertou")
    .in("questao_id", questoes.map((q) => q.id));

  return (
    <Questoes
      questoes={questoes}
      respondidasAntes={respostas?.length ?? 0}
      acertosAntes={(respostas ?? []).filter((r) => r.acertou).length}
    />
  );
}

async function AbaMateriais({ topicoId }: { topicoId: string }) {
  const { supabase } = await exigirUsuario();
  const [{ data: oficiais }, { data: meus }] = await Promise.all([
    supabase.from("materiais").select("id, tipo, titulo, url, arquivo").eq("topico_id", topicoId).order("criado_em"),
    supabase.from("meus_materiais").select("id, titulo, url, nota").eq("topico_id", topicoId).order("criado_em"),
  ]);

  // Arquivos enviados pela admin ficam numa pasta privada:
  // geramos um link que vale por 1 hora para cada um.
  const caminhos = (oficiais ?? []).map((m) => m.arquivo).filter(Boolean) as string[];
  const links = new Map<string, string>();
  if (caminhos.length) {
    const { data: assinados } = await supabase.storage.from("materiais").createSignedUrls(caminhos, 60 * 60);
    (assinados ?? []).forEach((a) => a.path && a.signedUrl && links.set(a.path, a.signedUrl));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-titulo text-lg font-semibold">Materiais oficiais</h2>
        {oficiais?.length ? (
          <ul className="mt-2 space-y-2">
            {oficiais.map((m) => (
              <li key={m.id}>
                <a
                  href={(m.arquivo ? links.get(m.arquivo) : m.url) ?? "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center gap-3 rounded-xl border border-borda bg-fundo px-3 hover:border-destaque"
                >
                  <span aria-hidden="true">{ICONE_MATERIAL[m.tipo] ?? "🔗"}</span>
                  <span className="font-medium">{m.titulo}</span>
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1 text-sm text-texto-suave">Nenhum material oficial neste tópico ainda.</p>
        )}
      </div>

      <div>
        <h2 className="mb-2 font-titulo text-lg font-semibold">Meus materiais</h2>
        <MeusMateriais topicoId={topicoId} itens={meus ?? []} />
      </div>
    </div>
  );
}
