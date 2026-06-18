import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/appwrite/server";
import { Query } from "node-appwrite";

const databaseId = process.env.APPWRITE_DATABASE_ID!;
const collectionId = process.env.APPWRITE_POSTS_COLLECTION_ID!;

export async function GET() {
  try {
    const { databases } = createAdminClient();
    const documents = await databases.listDocuments(databaseId, collectionId, [
      Query.orderDesc("$createdAt"),
    ]);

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
