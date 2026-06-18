import type { Metadata } from "next";
import { AdminPublisher } from "@/components/AdminPublisher";

export const metadata: Metadata = {
  title: "Painel Admin | Vitrine Viva Digital",
  description:
    "Painel para o dono da loja publicar fotos, legendas, preços e novidades na vitrine digital.",
};

export default function AdminPage() {
  return <AdminPublisher />;
}
