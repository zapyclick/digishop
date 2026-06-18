import { CheckCircle2, MessageCircle, Sparkles } from "lucide-react";

const benefits = [
  {
    title: "Novidades toda semana",
    icon: Sparkles,
  },
  {
    title: "Atendimento rápido pelo WhatsApp",
    icon: MessageCircle,
  },
  {
    title: "Produtos selecionados com qualidade",
    icon: CheckCircle2,
  },
];

export function Benefits() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
      <h2 className="text-center text-3xl font-bold text-ink md:text-4xl">
        Por que comprar conosco?
      </h2>
      <div className="mt-9 grid gap-4 md:grid-cols-3">
        {benefits.map(({ title, icon: Icon }) => (
          <article
            key={title}
            className="rounded-[1.5rem] bg-white p-6 shadow-sm ring-1 ring-black/5"
          >
            <span className="grid size-12 place-items-center rounded-full bg-clay/12 text-clay">
              <Icon aria-hidden="true" size={23} />
            </span>
            <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
          </article>
        ))}
      </div>
    </section>
  );
}
