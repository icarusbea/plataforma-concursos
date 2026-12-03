// Anel de progresso: mostra a % do edital concluída.
export function AnelProgresso({ porcentagem }: { porcentagem: number }) {
  const raio = 52;
  const circunferencia = 2 * Math.PI * raio;
  const valor = Math.max(0, Math.min(100, Math.round(porcentagem)));
  const preenchido = (valor / 100) * circunferencia;

  return (
    <div
      className="relative h-36 w-36"
      role="img"
      aria-label={`${valor}% do edital concluído`}
    >
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle cx="60" cy="60" r={raio} fill="none" stroke="var(--borda)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={raio}
          fill="none"
          stroke="var(--destaque)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${preenchido} ${circunferencia}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-titulo text-3xl font-semibold">{valor}%</span>
        <span className="text-xs text-texto-suave">do edital</span>
      </div>
    </div>
  );
}
