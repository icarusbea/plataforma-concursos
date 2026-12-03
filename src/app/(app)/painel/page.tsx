import type { Metadata } from "next";
import Link from "next/link";
import { AlertaEscolaridade } from "@/components/AlertaEscolaridade";
import { AnelProgresso } from "@/components/AnelProgresso";
import { BotaoConcluir } from "@/components/BotaoConcluir";
import { BotaoEnviar } from "@/components/Formulario";
import { montarCronograma, tamanhoDoBloco, type DiaPlano } from "@/lib/cronograma";
import { carregarEdital, dataBrasilia, nomeCurto } from "@/lib/estudo";
import { DIAS_SEMANA, dataPorExtenso, diasAte, horas } from "@/lib/formatar";
import { fraseDoDia, nivel, progressoDoNivel, sequencia } from "@/lib/gamificacao";
import type { Cargo, Concurso } from "@/lib/tipos";
import { exigirUsuario } from "@/lib/usuario";
import { registrarEstudoHoje } from "../acoes";

export const metadata: Metadata = { title: "Painel" };

// "2026-12-04" -> "Sex, 4/12"
function diaCurto(dataISO: string) {
  const [a, m, d] = dataISO.split("-").map(Number);
  const semana = DIAS_SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
  return `${semana}, ${d}/${m}`;
}

export default async function PaginaPainel() {
  const { usuario, perfil, supabase } = await exigirUsuario();
  const primeiroNome = (perfil?.nome || usuario.email || "").split(" ")[0];

  const [{ data: concurso }, { data: cargo }, { data: perfilXp }, { data: diasEstudados }] =
    await Promise.all([
      supabase
        .from("concursos")
        .select("id, nome, orgaos, banca, data_prova")
        .eq("id", perfil?.concurso_id)
        .maybeSingle<Concurso>(),
      supabase.from("cargos").select("*").eq("id", perfil?.cargo_id).maybeSingle<Cargo>(),
      supabase.from("profiles").select("xp").eq("id", usuario.id).single(),
      supabase.from("dias_estudo").select("data").order("data", { ascending: false }).limit(400),
    ]);
  if (!cargo) return null;

  const edital = await carregarEdital(supabase, cargo);
  const hoje = edital.hoje;
  const rotina: number[] = perfil?.dias_estudo ?? [];
  const horasDia = Number(perfil?.horas_dia ?? 2);

  // Gamificação
  const xp = perfilXp?.xp ?? 0;
  const datas = (diasEstudados ?? []).map((d) => d.data as string);
  const estudouHoje = datas.includes(hoje);
  const diasSeguidos = sequencia(datas, rotina, hoje);

  // Cronograma: monta a partir do que está pendente
  const materiasPlano = edital.materias.map((m) => ({
    nome: nomeCurto(m.nome),
    peso: m.peso,
    pendentes: m.topicos
      .filter((t) => !t.concluido)
      .map((t) => ({ id: t.id, titulo: t.titulo, materiaNome: nomeCurto(m.nome), peso: m.peso })),
  }));
  const concluidosHoje = edital.materias.flatMap((m) =>
    m.topicos
      .filter((t) => t.concluidoEm && dataBrasilia(t.concluidoEm) === hoje)
      .map((t) => ({ id: t.id, titulo: t.titulo, materiaNome: nomeCurto(m.nome), peso: m.peso })),
  );
  const plano = montarCronograma({
    hoje,
    dataProva: concurso?.data_prova ?? null,
    diasEstudo: rotina,
    horasDia,
    materias: materiasPlano,
    concluidosHoje,
  });
  const diaDeHoje = plano.dias[0];
  const proximosDias = plano.dias.slice(1, 8);
  const bloco = tamanhoDoBloco(horasDia);
  const faltam = concurso?.data_prova ? diasAte(concurso.data_prova) : null;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-titulo text-2xl font-semibold sm:text-3xl">Olá, {primeiroNome}!</h1>
        <p className="text-texto-suave">{fraseDoDia(hoje)}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Progresso no edital e contagem regressiva */}
        <section className="flex items-center gap-5 rounded-card border border-borda bg-superficie p-5">
          <AnelProgresso porcentagem={edital.porcentagem} />
          <div className="min-w-0">
            <p className="text-sm text-texto-suave">{concurso?.nome}</p>
            <h2 className="font-titulo text-lg leading-tight font-semibold">{cargo.nome}</h2>
            <p className="mt-1 text-sm text-texto-suave">
              {edital.feitos} de {edital.total} tópicos
            </p>
            {faltam !== null && concurso?.data_prova && (
              <p className="mt-2 text-sm">
                {faltam > 0 ? (
                  <>
                    Faltam <strong className="text-destaque-forte">{faltam} dias</strong> ·{" "}
                    {dataPorExtenso(concurso.data_prova)}
                  </>
                ) : faltam === 0 ? (
                  <strong className="text-destaque-forte">A prova é hoje. Boa sorte!</strong>
                ) : (
                  "A prova já aconteceu."
                )}
              </p>
            )}
          </div>
        </section>

        {/* XP, nível, sequência e "Estudei hoje" */}
        <section className="rounded-card border border-borda bg-superficie p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-texto-suave">Nível</p>
              <p className="font-titulo text-3xl font-semibold">{nivel(xp)}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-texto-suave">Sequência</p>
              <p className="font-titulo text-3xl font-semibold">
                {diasSeguidos} <span className="text-base font-normal">{diasSeguidos === 1 ? "dia" : "dias"}</span>
              </p>
            </div>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-xs text-texto-suave">
              <span>{xp} XP</span>
              <span>{100 - progressoDoNivel(xp)} XP para o nível {nivel(xp) + 1}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-fundo" aria-hidden="true">
              <div className="h-full rounded-full bg-destaque" style={{ width: `${progressoDoNivel(xp)}%` }} />
            </div>
          </div>
          <div className="mt-4">
            {estudouHoje ? (
              <p className="flex min-h-12 items-center justify-center rounded-xl border-2 border-verde font-semibold text-verde">
                ✓ Estudo de hoje registrado
              </p>
            ) : (
              <form action={registrarEstudoHoje}>
                <BotaoEnviar texto="Estudei hoje (+10 XP)" />
              </form>
            )}
          </div>
        </section>
      </div>

      {!cargo.so_ensino_medio && <AlertaEscolaridade escolaridade={cargo.escolaridade} />}

      {/* Plano de hoje */}
      <section className="rounded-card border border-borda bg-superficie p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-titulo text-xl font-semibold">Plano de hoje</h2>
          <span className="text-sm text-texto-suave">{diaCurto(hoje)}</span>
        </div>
        <PlanoDoDia dia={diaDeHoje} bloco={bloco} />
      </section>

      {plano.naoCouberam > 0 && (
        <p role="note" className="rounded-xl border border-destaque px-4 py-3 text-sm">
          Com a rotina atual, <strong>{plano.naoCouberam} tópicos</strong> não cabem antes da semana de
          revisão. Que tal aumentar as horas ou os dias de estudo?{" "}
          <Link href="/primeiro-acesso" className="font-semibold text-destaque-forte underline">
            Ajustar rotina
          </Link>
        </p>
      )}

      {/* Próximos 7 dias */}
      <section className="rounded-card border border-borda bg-superficie p-5">
        <h2 className="font-titulo text-xl font-semibold">Próximos dias</h2>
        <ul className="mt-2 divide-y divide-borda">
          {proximosDias.map((d) => (
            <li key={d.data} className="flex gap-3 py-3">
              <span className="w-20 shrink-0 text-sm font-semibold">{diaCurto(d.data)}</span>
              <span className="min-w-0 text-sm text-texto-suave">
                {d.tipo === "descanso" && "Descanso"}
                {d.tipo === "revisao" && "Revisão: flashcards e questões dos tópicos concluídos"}
                {d.tipo === "prova" && <strong className="text-destaque-forte">Dia da prova!</strong>}
                {d.tipo === "estudo" &&
                  d.topicos.map((t) => (
                    <span key={t.id} className="block">
                      <span className="text-texto">{t.titulo}</span> · {t.materiaNome}
                    </span>
                  ))}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Rotina */}
      <section className="flex items-center justify-between gap-4 rounded-card border border-borda bg-superficie p-5">
        <div>
          <h2 className="font-titulo text-lg font-semibold">Sua rotina</h2>
          <p className="text-sm text-texto-suave">
            {rotina.map((d) => DIAS_SEMANA[d]).join(", ")} · {horas(horasDia)} por dia ·{" "}
            {plano.porDia} {plano.porDia === 1 ? "tópico" : "tópicos"} por dia
          </p>
        </div>
        <Link
          href="/primeiro-acesso"
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-borda px-3 text-sm font-semibold hover:border-destaque"
        >
          Trocar
        </Link>
      </section>
    </div>
  );
}

// Blocos pomodoro do dia
function PlanoDoDia({ dia, bloco }: { dia: DiaPlano; bloco: { estudo: number; descanso: number; questoes: number } }) {
  if (dia.tipo === "descanso") {
    return <p className="mt-2 text-texto-suave">Hoje é dia de descanso. Recarregue as energias! 🌙</p>;
  }
  if (dia.tipo === "prova") {
    return <p className="mt-2 font-semibold text-destaque-forte">Hoje é o dia da prova. Você se preparou para isso!</p>;
  }
  if (dia.tipo === "revisao") {
    return (
      <p className="mt-2 text-texto-suave">
        Dia de revisão: refaça os flashcards e as questões dos tópicos que você já concluiu.
      </p>
    );
  }

  const todosFeitos = dia.topicos.every((t) => t.concluidoHoje);
  return (
    <>
      <ol className="mt-3 space-y-3">
        {dia.topicos.map((t, i) => (
          <li key={t.id} className="rounded-xl border border-borda bg-fundo p-3">
            <div className="flex items-center gap-1">
              <BotaoConcluir topicoId={t.id} concluido={Boolean(t.concluidoHoje)} titulo={t.titulo} />
              <Link href={`/topico/${t.id}`} className="min-w-0 flex-1 py-1 hover:text-destaque-forte">
                <span className="block text-xs text-texto-suave">
                  Bloco {i + 1} · {t.materiaNome}
                </span>
                <span className={`block font-medium ${t.concluidoHoje ? "text-texto-suave line-through" : ""}`}>
                  {t.titulo}
                </span>
              </Link>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2 text-center text-xs">
              <span className="rounded-lg bg-superficie px-2 py-1.5">📖 {bloco.estudo} min estudo</span>
              <span className="rounded-lg bg-superficie px-2 py-1.5">☕ {bloco.descanso} min pausa</span>
              <span className="rounded-lg bg-superficie px-2 py-1.5">✍️ {bloco.questoes} min questões</span>
            </div>
          </li>
        ))}
      </ol>
      {todosFeitos && (
        <p className="mt-3 text-sm font-semibold text-verde">Meta de hoje cumprida! 🎉 Que tal registrar seu estudo?</p>
      )}
    </>
  );
}
