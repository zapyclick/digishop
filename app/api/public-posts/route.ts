import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/appwrite/server";
import { Query } from "node-appwrite";

const databaseId = process.env.APPWRITE_DATABASE_ID!;
const collectionId = process.env.APPWRITE_POSTS_COLLECTION_ID!;
const storesCollectionId = process.env.APPWRITE_STORES_COLLECTION_ID!;

function getSlugFromRequest(request: NextRequest): string | null {
  // 1. Tenta pegar do header x-store-slug (enviado pelo middleware ou cliente)
  const headerSlug = request.headers.get("x-store-slug");
  if (headerSlug) return headerSlug;

  // 2. Tenta pegar do subdomínio (ex: arteiras.zapy.click → "arteiras")
  const host = request.headers.get("host") || "";
  const parts = host.split(".");
  // Se tiver mais de 2 partes é subdomínio (ex: arteiras.zapy.click)
  if (parts.length > 2) {
    const sub = parts[0];
    // Ignora "www" e "admin"
    if (sub !== "www" && sub !== "admin") return sub;
  }

  // 3. Fallback: pega da query string (?slug=arteiras) — útil em dev
  const slug = request.nextUrl.searchParams.get("slug");
  if (slug) return slug;

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const { databases } = createAdminClient();

    const slug = getSlugFromRequest(request);

    let ownerId: string | null = null;

    if (slug) {
      // Busca o owner_id pelo slug na tabela stores
      const storesResult = await databases.listDocuments(
        databaseId,
        storesCollectionId,
        [Query.equal("slug", slug), Query.limit(1)]
      );

      if (storesResult.documents.length > 0) {
        ownerId = storesResult.documents[0].owner_id;
      }
    }

    // Monta os filtros
    const filters = ownerId
      ? [Query.equal("owner_id", ownerId), Query.orderDesc("$createdAt"), Query.limit(100)]
      : [Query.orderDesc("$createdAt"), Query.limit(100)];

    const documents = await databases.listDocuments(databaseId, collectionId, filters);

    const posts = documents.documents.map((doc) => ({
      id: doc.$id,
      title: doc.title,
      caption: doc.caption,
      category: doc.category,
      image_url: doc.image_url,
      price: doc.price,
      promo_price: doc.promo_price,
      created_at: doc.$createdAt,
    }));

    return NextResponse.json({ posts });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao carregar vitrine.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}