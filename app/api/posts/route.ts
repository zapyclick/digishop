import { NextResponse } from "next/server";
import { createAdminClient, createSessionClient } from "@/lib/appwrite/server";
import { ID } from "node-appwrite";
import { InputFile } from "node-appwrite/file";

const bucketId = process.env.APPWRITE_STORAGE_BUCKET_ID || "vitrine-products";
const databaseId = process.env.APPWRITE_DATABASE_ID!;
const collectionId = process.env.APPWRITE_POSTS_COLLECTION_ID!;

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const jwt = authHeader?.replace("Bearer ", "");

    if (!jwt) {
      return NextResponse.json({ error: "Login obrigatorio para publicar." }, { status: 401 });
    }

    const { account } = createSessionClient(jwt);
    let user;
    try {
      user = await account.get();
    } catch {
      return NextResponse.json({ error: "Sessao invalida ou expirada." }, { status: 401 });
    }

    const formData = await request.formData();
    const image = formData.get("image");
    const caption = String(formData.get("caption") || "").trim();
    const category = String(formData.get("category") || "Novidades");
    const price = String(formData.get("price") || "").trim();
    const promoPrice = String(formData.get("promoPrice") || "").trim();

    if (!(image instanceof File) || !caption) {
      return NextResponse.json(
        { error: "Envie uma foto e uma legenda para publicar." },
        { status: 400 }
      );
    }

    const { storage, databases } = createAdminClient();

    const buffer = Buffer.from(await image.arrayBuffer());
    const inputFile = InputFile.fromBuffer(buffer, image.name);
    const uploadedFile = await storage.createFile(bucketId, ID.unique(), inputFile);

    const endpoint = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!;
    const projectId = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!;
    const publicUrl = `${endpoint}/storage/buckets/${bucketId}/files/${uploadedFile.$id}/view?project=${projectId}`;

    const title = caption.split("\n")[0]?.slice(0, 80) || "Nova peca da vitrine";

    const document = await databases.createDocument(databaseId, collectionId, ID.unique(), {
      owner_id: user.$id,
      title,
      caption,
      category,
      image_url: publicUrl,
      storage_path: uploadedFile.$id,
      price: price || null,
      promo_price: promoPrice || null,
    });

    return NextResponse.json({
      post: {
        id: document.$id,
        owner_id: document.owner_id,
        title: document.title,
        caption: document.caption,
        category: document.category,
        image_url: document.image_url,
        storage_path: document.storage_path,
        price: document.price,
        promo_price: document.promo_price,
        created_at: document.$createdAt,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro inesperado ao publicar.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const jwt = authHeader?.replace("Bearer ", "");

    if (!jwt) {
      return NextResponse.json({ error: "Login obrigatorio." }, { status: 401 });
    }

    const { account } = createSessionClient(jwt);
    try {
      await account.get();
    } catch {
      return NextResponse.json({ error: "Sessao invalida ou expirada." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const documentId = searchParams.get("id");

    if (!documentId) {
      return NextResponse.json({ error: "ID da publicacao nao informado." }, { status: 400 });
    }

    const { databases, storage } = createAdminClient();

    const document = await databases.getDocument(databaseId, collectionId, documentId);
    const storageFileId = document.storage_path;

    if (storageFileId) {
      try {
        await storage.deleteFile(bucketId, storageFileId);
      } catch {
        // arquivo já pode ter sido removido, ignora
      }
    }

    await databases.deleteDocument(databaseId, collectionId, documentId);

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao deletar publicacao.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
