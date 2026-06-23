"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Instagram, MapPin, MessageCircle, Clock, ArrowDown, Store } from "lucide-react";
import { Benefits } from "@/components/Benefits";
import { Highlights } from "@/components/Highlights";
import { LiveShowcase } from "@/components/LiveShowcase";
import { ProductCard } from "@/components/ProductCard";
import { ProductModal } from "@/components/ProductModal";
import { categories, products as fallbackProducts } from "@/data/products";
import type { Product } from "@/types/product";

const whatsappHref = `https://wa.me/5511999999999?text=${encodeURIComponent(
  "Olá! Tenho interesse neste produto."
)}`;

const facadeImage =
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1800&q=88";

type PublicPost = {
  id: string;
  title: string;
  caption: string;
  category: string;
  image_url: string;
  price: string | null;
  promo_price: string | null;
};

function formatPrice(price?: string | null) {
  if (!price) return undefined;
  return price.trim().startsWith("R$") ? price : `R$ ${price}`;
}

// Detecta o slug do subdomínio no browser
function getSlugFromBrowser(): string | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  const parts = host.split(".");
  if (parts.length > 2) {
    const sub = parts[0];
    if (sub !== "www" && sub !== "admin") return sub;
  }
  return null;
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string>("Novidades");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productsState, setProductsState] = useState<Product[]>(fallbackProducts);

  useEffect(() => {
    let mounted = true;

    const slug = getSlugFromBrowser();
    const url = slug
      ? `/api/public-posts?slug=${slug}`
      : "/api/public-posts";

    fetch(url, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: { posts?: PublicPost[] } | null) => {
        if (!mounted || !payload?.posts?.length) return;

        const mapped: Product[] = payload.posts.map((row) => ({
          id: row.id,
          name: row.title,
          category: (row.category || "Novidades") as Product["category"],
          image: row.image_url,
          description: row.caption,
          price: formatPrice(row.promo_price || row.price),
        }));

        setProductsState(mapped);
      })
      .catch(() => undefined);

    return () => {
      mounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const list = productsState;
    if (activeCategory === "Inverno") {
      return list.filter((product) =>
        ["Jaqueta jeans clara", "Tricot cropped", "Blazer festa"].includes(product.name)
      );
    }
    return list.filter((product) => product.category === activeCategory);
  }, [activeCategory, productsState]);

  return (
    <main>
      <section
        className="relative z-0 min-h-[86svh] overflow-hidden rounded-b-[2.25rem] bg-ink text-white"
        aria-label="Fachada digital da loja"
      >
        <img
          src={facadeImage}
          alt="Fachada de loja de roupas com vitrine iluminada"
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/34 to-ink/74" />
        <div className="relative mx-auto flex min-h-[72svh] max-w-6xl flex-col justify-center px-4 pb-24 pt-16 sm:px-6 md:min-h-[76svh]">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-4 w-fit rounded-full border border-white/25 bg-white/14 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] backdrop-blur"
          >
            Moda Bella Bairro
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl"
          >
            Sua moda favorita, sempre com novidades.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="mt-5 max-w-xl text-lg leading-8 text-white/86"
          >
            Veja os lançamentos da semana e fale conosco pelo WhatsApp.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <a
              href="#novidades"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-ink shadow-lift transition hover:bg-mist"
            >
              Ver Novidades
              <ArrowDown aria-hidden="true" size={18} />
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/12 px-6 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/22"
            >
              <MessageCircle aria-hidden="true" size={18} />
              Chamar no WhatsApp
            </a>
          </motion.div>
        </div>
      </section>

      <LiveShowcase products={productsState} onSelect={setSelectedProduct} />

      <Highlights
        categories={categories}
        activeCategory={activeCategory}
        onChange={setActiveCategory}
      />

      <section id="novidades" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
        <div className="mb-7 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-rosewood">
              Vitrine da semana
            </p>
            <h2 className="mt-2 text-3xl font-bold text-ink md:text-4xl">
              {activeCategory}
            </h2>
          </div>
          <span className="hidden rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink/60 shadow-sm ring-1 ring-black/5 sm:inline-flex">
            {filteredProducts.length} peças
          </span>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onSelect={setSelectedProduct} />
          ))}
        </div>
      </section>

      <Benefits />

      <section className="mx-4 mb-16 overflow-hidden rounded-[2rem] bg-ink px-5 py-12 text-white sm:mx-6 md:mx-auto md:max-w-6xl md:px-12 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold md:text-5xl">Gostou de alguma peça?</h2>
          <p className="mt-4 text-base leading-7 text-white/74 md:text-lg">
            Fale agora com nossa equipe e consulte disponibilidade.
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-base font-bold text-ink shadow-lift transition hover:bg-mist"
          >
            <MessageCircle aria-hidden="true" size={20} />
            Chamar no WhatsApp
          </a>
        </div>
      </section>

      <footer className="border-t border-black/5 bg-white px-4 py-10 sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-7 text-sm text-ink/68 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <h2 className="text-xl font-bold text-ink">Moda Bella Bairro</h2>
            <p className="mt-3 max-w-md leading-6">
              Uma loja física com vitrine digital viva para você acompanhar as novidades antes
              de passar por aqui.
            </p>
          </div>
          <div className="space-y-3">
            <a href="#" className="flex items-center gap-2 transition hover:text-rosewood">
              <Instagram aria-hidden="true" size={18} />
              @modabellabairro
            </a>
            <a href="/admin" className="flex items-center gap-2 transition hover:text-rosewood">
              <Store aria-hidden="true" size={18} />
              Painel da loja
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 transition hover:text-rosewood"
            >
              <MessageCircle aria-hidden="true" size={18} />
              (11) 99999-9999
            </a>
          </div>
          <div className="space-y-3">
            <p className="flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
              Rua das Flores, 128 - Centro
            </p>
            <p className="flex items-start gap-2">
              <Clock aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
              Seg a sáb, 9h às 19h
            </p>
          </div>
        </div>
      </footer>

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </main>
  );
}