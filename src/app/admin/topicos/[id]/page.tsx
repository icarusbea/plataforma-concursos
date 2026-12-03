import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Aula } from "@/app/(app)/topico/[id]/Aula";
import { apagarTopico, salvarTopico } from "@/app/admin/acoes";
import {
  apagarItem,
  apagarMaterial,
  gerarConteudo,
  mudarStatusDeTudo,
  salvarAula,
  salvarFlashcard,
  salvarMaterialLink,
  salvarQuestao,
} from "@/app/admin/topicos/acoes";
import { EnviarArquivo } from "@/components/admin/EnviarArquivo";
import { AreaAdmin, CampoAdmin, FormAcao, SeloStatus, SelecaoAdmin } from "@/components/admin/FormAcao";
import { dolar, exigirAdmin, gastoDoMes } from "@/lib/admin";

export const metadata: Metadata = { title: "Tópico" };

// A geração com IA pode levar alguns minutos: a Vercel espera até 5 minutos
export const maxDuration = 300;

const OPCOES_STATUS = [
  { valor: "rascunho", rotulo: "Rascunho" },
  { valor: "revisado", rotulo: "Revisado" },
  { valor: "publicado", rotulo: "Publicado (aluno vê)" },
];
const LETRAS = ["A", "B", "C", "D", "E"];

type Questao = {
  id: string;
  enunciado: string;
  alternativas: string[];
  correta: string;
  explicacao: string;
  status: string;
};

export default async function PaginaEditorTopico({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();

  const [{ data: topico }, { data: aula }, { data: flashcards }, { data: questoes }, { data: materiais }, custo] =
    await Promise.all([
      supabase.from("topicos").select("id, titulo, materia_id, materias(nome)").eq("id", id).maybeSingle(),
      supabase.from("aulas").select("texto, status, gerado_por_ia").eq("topico_id", id).maybeSingle(),
      supabase.from("flashcards").select("id, frente, verso, status").eq("topico_id", id).order("criado_em"),
      supabase
        .from("questoes")
        .select("id, enunciado, alternativas, correta, explicacao, status")
        .eq("topico_id", id)
        .order("criado_em")
        .returns<Questao[]>(),
      supabase.from("materiais").select("id, tipo, titulo, url, arquivo").eq("topico_id", id).order("criado_em"),
      gastoDoMes(supabase),
    ]);
  if (!topico) notFound();
  const materia = topico.materias as unknown as { nome: string };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={`/admin/materias/${topico.materia_id}`} className="text-sm text-texto-suave hover:text-texto">
          ← {materia.nome}
        </Link>
        <h1 className="font-titulo text-2xl font-semibold">{topico.titulo}</h1>
        <Link href={`/topico/${id}`} className="text-sm font-semibold text-destaque-forte underline">
          Ver como aluno
        </Link>
      </div>

      {/* GERAR COM IA */}
      <section className="rounded-card border border-destaque bg-superficie p-4">
        <h2 className="font-titulo text-lg font-semibold">Gerar com IA</h2>
        <p className="mt-1 text-sm text-texto-suave">
          Cria tudo como <strong>rascunho</strong>. Substitui só o que ainda é rascunho; o que está revisado ou
          publicado é mantido. Gasto do mês: {dolar(custo.gasto)} de {dolar(custo.teto)}.
        </p>
        <FormAcao acao={gerarConteudo} botao="✨ Gerar com IA" aguarde="Gerando… pode levar até 3 minutos. Não feche a página." className="mt-3">
          <input type="hidden" name="topico_id" value={id} />
          <div className="flex flex-wrap gap-2">
            {[
              { valor: "aula", rotulo: "Aula" },
              { valor: "flashcards", rotulo: "10 flashcards" },
              { valor: "questoes", rotulo: "10 questões" },
            ].map((p) => (
              <label
                key={p.valor}
                className="flex min-h-11 items-center gap-2 rounded-xl border border-borda bg-fundo px-3 text-sm has-checked:border-destaque"
              >
                <input type="checkbox" name="partes" value={p.valor} defaultChecked className="h-4 w-4 accent-destaque-forte" />
                {p.rotulo}
              </label>
            ))}
          </div>
        </FormAcao>
      </section>

      {/* STATUS DE TUDO */}
      <section className="flex flex-wrap gap-2">
        <FormAcao acao={mudarStatusDeTudo} botao="Marcar tudo como revisado" variante="secundario">
          <input type="hidden" name="topico_id" value={id} />
          <input type="hidden" name="status" value="revisado" />
        </FormAcao>
        <FormAcao acao={mudarStatusDeTudo} botao="Publicar tudo" confirmar="Publicar aula, flashcards e questões para os alunos?">
          <input type="hidden" name="topico_id" value={id} />
          <input type="hidden" name="status" value="publicado" />
        </FormAcao>
        <FormAcao acao={mudarStatusDeTudo} botao="Despublicar" variante="secundario" confirmar="Esconder este conteúdo dos alunos?">
          <input type="hidden" name="topico_id" value={id} />
          <input type="hidden" name="status" value="rascunho" />
        </FormAcao>
      </section>

      {/* AULA */}
      <section className="rounded-card border border-borda bg-superficie p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-titulo text-lg font-semibold">Aula</h2>
          <SeloStatus status={aula?.status} />
        </div>
        {aula?.gerado_por_ia && <p className="text-xs text-texto-suave">Gerada por IA. Confira números de lei e artigos.</p>}
        <FormAcao acao={salvarAula} botao="Salvar aula" className="mt-3 space-y-3">
          <input type="hidden" name="topico_id" value={id} />
          <AreaAdmin rotulo="Texto (Markdown: ## título, **negrito**, - lista)" nome="texto" valor={aula?.texto} linhas={18} />
          <SelecaoAdmin rotulo="Status" nome="status" valor={aula?.status ?? "rascunho"} opcoes={OPCOES_STATUS} />
        </FormAcao>
        {aula?.texto && (
          <details className="mt-3 rounded-xl border border-borda bg-fundo p-3">
            <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">Ver como o aluno vê</summary>
            <div className="mt-2">
              <Aula texto={aula.texto} />
            </div>
          </details>
        )}
      </section>

      {/* FLASHCARDS */}
      <section className="space-y-2">
        <h2 className="font-titulo text-lg font-semibold">Flashcards ({flashcards?.length ?? 0})</h2>
        {(flashcards ?? []).map((f, i) => (
          <details key={f.id} className="rounded-xl border border-borda bg-superficie p-3">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2">
              <span className="min-w-0 text-sm">
                <strong>{i + 1}.</strong> {f.frente}
              </span>
              <SeloStatus status={f.status} />
            </summary>
            <FormAcao acao={salvarFlashcard} botao="Salvar" className="mt-2 space-y-2">
              <input type="hidden" name="topico_id" value={id} />
              <input type="hidden" name="id" value={f.id} />
              <AreaAdmin rotulo="Frente (pergunta)" nome="frente" valor={f.frente} linhas={2} obrigatorio />
              <AreaAdmin rotulo="Verso (resposta)" nome="verso" valor={f.verso} linhas={3} obrigatorio />
              <SelecaoAdmin rotulo="Status" nome="status" valor={f.status} opcoes={OPCOES_STATUS} />
            </FormAcao>
            <FormAcao acao={apagarItem} botao="Apagar flashcard" variante="perigo" confirmar="Apagar este flashcard?">
              <input type="hidden" name="topico_id" value={id} />
              <input type="hidden" name="tabela" value="flashcards" />
              <input type="hidden" name="id" value={f.id} />
            </FormAcao>
          </details>
        ))}
        <details className="rounded-xl border border-dashed border-borda p-3">
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">+ Novo flashcard</summary>
          <FormAcao acao={salvarFlashcard} botao="Criar flashcard" limparAoSalvar className="mt-2 space-y-2">
            <input type="hidden" name="topico_id" value={id} />
            <AreaAdmin rotulo="Frente (pergunta)" nome="frente" linhas={2} obrigatorio />
            <AreaAdmin rotulo="Verso (resposta)" nome="verso" linhas={3} obrigatorio />
            <SelecaoAdmin rotulo="Status" nome="status" opcoes={OPCOES_STATUS} />
          </FormAcao>
        </details>
      </section>

      {/* QUESTÕES */}
      <section className="space-y-2">
        <h2 className="font-titulo text-lg font-semibold">Questões ({questoes?.length ?? 0})</h2>
        {(questoes ?? []).map((q, i) => (
          <details key={q.id} className="rounded-xl border border-borda bg-superficie p-3">
            <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2">
              <span className="min-w-0 text-sm">
                <strong>{i + 1}.</strong> {q.enunciado.slice(0, 120)}
                {q.enunciado.length > 120 && "…"} <span className="text-texto-suave">(gabarito {q.correta})</span>
              </span>
              <SeloStatus status={q.status} />
            </summary>
            <FormQuestao topicoId={id} questao={q} />
            <FormAcao acao={apagarItem} botao="Apagar questão" variante="perigo" confirmar="Apagar esta questão?">
              <input type="hidden" name="topico_id" value={id} />
              <input type="hidden" name="tabela" value="questoes" />
              <input type="hidden" name="id" value={q.id} />
            </FormAcao>
          </details>
        ))}
        <details className="rounded-xl border border-dashed border-borda p-3">
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">+ Nova questão</summary>
          <FormQuestao topicoId={id} />
        </details>
      </section>

      {/* MATERIAIS */}
      <section className="space-y-3 rounded-card border border-borda bg-superficie p-4">
        <h2 className="font-titulo text-lg font-semibold">Materiais ({materiais?.length ?? 0})</h2>
        <p className="text-sm text-texto-suave">Os alunos veem os materiais assim que você adiciona.</p>
        <ul className="space-y-2">
          {(materiais ?? []).map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 rounded-xl border border-borda bg-fundo p-2">
              <span className="min-w-0 text-sm">
                <strong>{m.titulo}</strong>
                <span className="block truncate text-xs text-texto-suave">
                  {m.tipo} · {m.arquivo ? "arquivo enviado" : m.url}
                </span>
              </span>
              <FormAcao acao={apagarMaterial} botao="Apagar" variante="perigo" confirmar={`Apagar "${m.titulo}"?`}>
                <input type="hidden" name="topico_id" value={id} />
                <input type="hidden" name="id" value={m.id} />
              </FormAcao>
            </li>
          ))}
        </ul>
        <details className="rounded-xl border border-dashed border-borda p-3">
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">+ Adicionar link (site ou YouTube)</summary>
          <FormAcao acao={salvarMaterialLink} botao="Adicionar link" limparAoSalvar className="mt-2 space-y-2">
            <input type="hidden" name="topico_id" value={id} />
            <CampoAdmin rotulo="Título" nome="titulo" obrigatorio />
            <CampoAdmin rotulo="Endereço (https://…)" nome="url" tipo="url" obrigatorio />
          </FormAcao>
        </details>
        <details className="rounded-xl border border-dashed border-borda p-3">
          <summary className="min-h-11 cursor-pointer content-center text-sm font-semibold">+ Enviar arquivo</summary>
          <div className="mt-2">
            <EnviarArquivo topicoId={id} />
          </div>
        </details>
      </section>

      {/* NOME E EXCLUSÃO */}
      <section className="space-y-3 rounded-card border border-borda bg-superficie p-4">
        <h2 className="font-titulo text-lg font-semibold">Tópico</h2>
        <FormAcao acao={salvarTopico} botao="Renomear">
          <input type="hidden" name="id" value={id} />
          <CampoAdmin rotulo="Título do tópico" nome="titulo" valor={topico.titulo} obrigatorio />
        </FormAcao>
        <FormAcao
          acao={apagarTopico}
          botao="Apagar tópico"
          variante="perigo"
          confirmar="Apagar este tópico com aula, flashcards, questões e o progresso dos alunos nele? Não dá para desfazer."
        >
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="materia_id" value={topico.materia_id} />
        </FormAcao>
      </section>
    </div>
  );
}

// Formulário de uma questão (editar ou criar)
function FormQuestao({ topicoId, questao }: { topicoId: string; questao?: Questao }) {
  return (
    <FormAcao acao={salvarQuestao} botao={questao ? "Salvar questão" : "Criar questão"}
      limparAoSalvar={!questao} className="mt-2 space-y-2">
      <input type="hidden" name="topico_id" value={topicoId} />
      <input type="hidden" name="id" value={questao?.id ?? ""} />
      <AreaAdmin rotulo="Enunciado" nome="enunciado" valor={questao?.enunciado} linhas={4} obrigatorio />
      {LETRAS.map((l, i) => (
        <AreaAdmin key={l} rotulo={`Alternativa ${l}`} nome={`alt_${l}`} valor={questao?.alternativas[i]} linhas={2} obrigatorio />
      ))}
      <div className="grid gap-2 sm:grid-cols-2">
        <SelecaoAdmin
          rotulo="Alternativa correta"
          nome="correta"
          valor={questao?.correta ?? "A"}
          opcoes={LETRAS.map((l) => ({ valor: l, rotulo: l }))}
        />
        <SelecaoAdmin rotulo="Status" nome="status" valor={questao?.status ?? "rascunho"} opcoes={OPCOES_STATUS} />
      </div>
      <AreaAdmin rotulo="Explicação (gabarito comentado)" nome="explicacao" valor={questao?.explicacao} linhas={5} />
    </FormAcao>
  );
}
