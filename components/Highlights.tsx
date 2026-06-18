"use client";

import { Sparkles, Snowflake, BadgePercent, Shirt, Gem, Plus } from "lucide-react";
import { motion } from "framer-motion";

const iconMap = {
  Novidades: Sparkles,
  Inverno: Snowflake,
  Jeans: Shirt,
  Promoções: BadgePercent,
  "Plus Size": Plus,
  "Moda Festa": Gem,
};

type HighlightsProps = {
  categories: readonly string[];
  activeCategory: string;
  onChange: (category: string) => void;
};

export function Highlights({ categories, activeCategory, onChange }: HighlightsProps) {
  return (
    <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6" aria-label="Destaques">
      <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => {
          const Icon = iconMap[category as keyof typeof iconMap] ?? Sparkles;
          const isActive = activeCategory === category;

          return (
            <motion.button
              key={category}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onChange(category)}
              aria-pressed={isActive}
              className="flex min-w-[82px] flex-col items-center gap-2 text-center"
            >
              <span
                className={`grid size-16 place-items-center rounded-full border transition ${
                  isActive
                    ? "border-rosewood bg-rosewood text-white shadow-lift"
                    : "border-black/5 bg-white text-ink shadow-sm"
                }`}
              >
                <Icon aria-hidden="true" size={24} strokeWidth={1.8} />
              </span>
              <span className="text-xs font-semibold text-ink/75">{category}</span>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}
