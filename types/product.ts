export type ProductCategory =
  | "Novidades"
  | "Jeans"
  | "Promoções"
  | "Moda Festa"
  | "Plus Size";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  image: string;
  description: string;
  price?: string;
};
