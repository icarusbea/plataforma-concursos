// Aviso que aparece quando o cargo exige mais que o ensino médio
// (por exemplo, curso técnico). Ajuda o aluno a não escolher errado.
export function AlertaEscolaridade({ escolaridade }: { escolaridade: string }) {
  return (
    <div
      role="note"
      className="flex gap-3 rounded-xl border border-destaque bg-destaque/10 px-4 py-3 text-sm"
    >
      <span aria-hidden="true" className="text-lg leading-none">⚠️</span>
      <p>
        <strong className="font-semibold">Exige curso técnico.</strong>{" "}
        Escolaridade pedida no edital: {escolaridade}.
      </p>
    </div>
  );
}
