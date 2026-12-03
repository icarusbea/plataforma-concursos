import { IconePetala } from "./Logo";

// Posições fixas para as pétalas (assim a página é igual no servidor e no celular)
const PETALAS = [
  { esquerda: "8%", atraso: "0s", duracao: "14s", tamanho: 14 },
  { esquerda: "22%", atraso: "5s", duracao: "18s", tamanho: 10 },
  { esquerda: "37%", atraso: "2s", duracao: "16s", tamanho: 12 },
  { esquerda: "55%", atraso: "8s", duracao: "20s", tamanho: 9 },
  { esquerda: "68%", atraso: "3s", duracao: "15s", tamanho: 13 },
  { esquerda: "82%", atraso: "10s", duracao: "19s", tamanho: 11 },
  { esquerda: "93%", atraso: "6s", duracao: "17s", tamanho: 10 },
];

// Pétalas caindo no fundo da tela. Só enfeite: leitores de tela ignoram.
// Somem para quem ativou "reduzir movimento" no celular (ver globals.css).
export function Petalas() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {PETALAS.map((p, i) => (
        <span
          key={i}
          className="petala absolute top-0 text-destaque opacity-0"
          style={{
            left: p.esquerda,
            animationDelay: p.atraso,
            animationDuration: p.duracao,
            width: p.tamanho,
            height: p.tamanho,
          }}
        >
          <IconePetala className="block h-full w-full" />
        </span>
      ))}
    </div>
  );
}
