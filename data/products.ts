import type { Product } from "@/types/product";

export const products: Product[] = [
  {
    id: "vestido-midi-flor",
    name: "Vestido midi flor",
    category: "Novidades",
    image:
      "https://images.unsplash.com/photo-1612336307429-8a898d10e223?auto=format&fit=crop&w=900&q=85",
    description: "Vestido leve com caimento fluido para usar do almoço ao fim de tarde.",
    price: "R$ 189,90",
  },
  {
    id: "jaqueta-jeans-clara",
    name: "Jaqueta jeans clara",
    category: "Jeans",
    image:
      "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=85",
    description: "Jaqueta atemporal, confortável e fácil de combinar com vestidos ou alfaiataria.",
    price: "R$ 229,90",
  },
  {
    id: "conjunto-canelado",
    name: "Conjunto canelado",
    category: "Novidades",
    image:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    description: "Conjunto macio para uma produção prática com aparência arrumada.",
    price: "R$ 159,90",
  },
  {
    id: "blazer-festa",
    name: "Blazer festa",
    category: "Moda Festa",
    image:
      "https://images.unsplash.com/photo-1551803091-e20673f15770?auto=format&fit=crop&w=900&q=85",
    description: "Blazer estruturado para eventos, jantares e produções mais elegantes.",
    price: "R$ 279,90",
  },
  {
    id: "calca-wide-leg",
    name: "Calça wide leg",
    category: "Jeans",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=900&q=85",
    description: "Jeans com cintura alta e perna ampla para alongar a silhueta.",
    price: "R$ 199,90",
  },
  {
    id: "camisa-linho",
    name: "Camisa de linho",
    category: "Promoções",
    image:
      "https://images.unsplash.com/photo-1603217192634-61068e4d4bf5?auto=format&fit=crop&w=900&q=85",
    description: "Camisa fresca e elegante, ideal para o dia a dia com acabamento refinado.",
    price: "R$ 119,90",
  },
  {
    id: "vestido-plus-estampado",
    name: "Vestido plus estampado",
    category: "Plus Size",
    image:
      "https://images.unsplash.com/photo-1612722432474-b971cdcea546?auto=format&fit=crop&w=900&q=85",
    description: "Modelo confortável com estampa expressiva e caimento pensado para movimento.",
    price: "R$ 179,90",
  },
  {
    id: "saia-satinada",
    name: "Saia satinada",
    category: "Moda Festa",
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85",
    description: "Saia com brilho sutil para combinar com regatas, camisas e blazers.",
    price: "R$ 149,90",
  },
  {
    id: "tricot-cropped",
    name: "Tricot cropped",
    category: "Promoções",
    image:
      "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
    description: "Tricot macio com textura delicada para meia-estação.",
    price: "R$ 99,90",
  },
  {
    id: "macacao-preto",
    name: "Macacão preto",
    category: "Novidades",
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=900&q=85",
    description: "Peça única elegante para resolver o look em poucos segundos.",
    price: "R$ 249,90",
  },
  {
    id: "short-jeans",
    name: "Short jeans",
    category: "Jeans",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
    description: "Short de lavagem média, confortável para combinações casuais.",
    price: "R$ 129,90",
  },
  {
    id: "kimono-plus",
    name: "Kimono plus leve",
    category: "Plus Size",
    image:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
    description: "Terceira peça fluida para dar acabamento ao visual sem pesar.",
    price: "R$ 139,90",
  },
];

export const categories = [
  "Novidades",
  "Inverno",
  "Jeans",
  "Promoções",
  "Plus Size",
  "Moda Festa",
] as const;
