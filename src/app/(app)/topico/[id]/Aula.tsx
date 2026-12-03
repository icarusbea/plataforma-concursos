import ReactMarkdown from "react-markdown";

// Mostra a aula escrita em Markdown com o visual da marca.
// (O Markdown não aceita HTML solto, então é seguro exibir.)
export function Aula({ texto }: { texto: string }) {
  return (
    <article className="space-y-4 leading-relaxed">
      <ReactMarkdown
        components={{
          h2: (p) => <h2 className="mt-6 font-titulo text-xl font-semibold first:mt-0" {...p} />,
          h3: (p) => <h3 className="mt-4 font-titulo text-lg font-semibold" {...p} />,
          p: (p) => <p {...p} />,
          ul: (p) => <ul className="list-disc space-y-1 pl-5" {...p} />,
          ol: (p) => <ol className="list-decimal space-y-1 pl-5" {...p} />,
          strong: (p) => <strong className="font-semibold text-texto" {...p} />,
          blockquote: (p) => (
            <blockquote className="rounded-xl border-l-4 border-destaque bg-fundo px-4 py-3" {...p} />
          ),
          a: (p) => <a className="text-destaque-forte underline" target="_blank" rel="noopener noreferrer" {...p} />,
        }}
      >
        {texto}
      </ReactMarkdown>
    </article>
  );
}
