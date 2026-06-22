"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgePercent,
  Camera,
  CheckCircle2,
  ImagePlus,
  Instagram,
  LayoutGrid,
  LogIn,
  LogOut,
  MessageCircle,
  Send,
  Sparkles,
  Store,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { categories } from "@/data/products";
import { getAccount } from "@/lib/appwrite/client";
import type { Models } from "appwrite";

type DraftPost = {
  image: string;
  caption: string;
  price: string;
  promoPrice: string;
  category: string;
};

type PublishedPost = {
  id: string;
  title: string;
  caption: string;
  category: string;
  image_url: string;
  price: string | null;
  promo_price: string | null;
  created_at: string;
};

type SharedDraft = {
  imageDataUrl: string;
  fileName: string;
  fileType: string;
  caption: string;
};

const emptyDraft: DraftPost = {
  image: "",
  caption: "",
  price: "",
  promoPrice: "",
  category: "Novidades",
};

function dataUrlToFile(dataUrl: string, fileName: string, fileType: string) {
  const [header, base64] = dataUrl.split(",");
  const mime = header.match(/data:(.*);base64/)?.[1] || fileType || "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new File([bytes], fileName || "foto-compartilhada.jpg", { type: mime });
}

export function AdminPublisher() {
  const [draft, setDraft] = useState<DraftPost>(emptyDraft);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [publishedAt, setPublishedAt] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [posts, setPosts] = useState<PublishedPost[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canPublish = Boolean(user && selectedFile && draft.caption.trim() && !isSaving);

  const previewTitle = useMemo(() => {
    const [firstLine] = draft.caption.trim().split("\n");
    return firstLine || "Nova peca da vitrine";
  }, [draft.caption]);

  async function loadPosts() {
    try {
      const response = await fetch("/api/public-posts", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) {
        setErrorMessage(payload.error || "Erro ao carregar posts.");
        return;
      }
      if (payload.posts) setPosts(payload.posts);
    } catch {
      setErrorMessage("Erro de rede ao carregar posts.");
    }
  }

  useEffect(() => {
    getAccount()
      .get()
      .then((currentUser) => {
        setUser(currentUser);
        loadPosts();
      })
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    const rawDraft = sessionStorage.getItem("vitrine-viva-shared-draft");

    if (!rawDraft) {
      return;
    }

    try {
      const sharedDraft = JSON.parse(rawDraft) as SharedDraft;
      const file = dataUrlToFile(
        sharedDraft.imageDataUrl,
        sharedDraft.fileName,
        sharedDraft.fileType
      );

      setSelectedFile(file);
      setDraft((current) => ({
        ...current,
        image: sharedDraft.imageDataUrl,
        caption: sharedDraft.caption || current.caption,
      }));
      setStatusMessage("Foto recebida do compartilhamento. Revise e publique.");
      sessionStorage.removeItem("vitrine-viva-shared-draft");
    } catch {
      setErrorMessage("Nao foi possivel abrir a foto compartilhada.");
    }
  }, []);

  function updateDraft(field: keyof DraftPost, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function handleFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) {
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    updateDraft("image", previewUrl);
    setPublishedAt("");
    setStatusMessage("");
    setErrorMessage("");
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    handleFile(event.target.files?.[0]);
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErrorMessage("");
    setStatusMessage("");

    try {
      await getAccount().createEmailPasswordSession(email, password);
      const currentUser = await getAccount().get();
      setUser(currentUser);
      loadPosts();
      setStatusMessage("Login realizado. Agora voce pode publicar.");
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erro ao fazer login.");
    }
  }

  async function handleLogout() {
    await getAccount().deleteSession("current");
    setUser(null);
    setPosts([]);
    setStatusMessage("Voce saiu do painel.");
  }

  async function handleDelete(postId: string) {
    if (!confirm("Tem certeza que deseja excluir esta publicacao?")) return;

    setDeletingId(postId);
    setErrorMessage("");

    let jwt: string;

    try {
      const jwtResult = await getAccount().createJWT();
      jwt = jwtResult.jwt;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erro de autenticacao.");
      setDeletingId(null);
      return;
    }

    const response = await fetch(`/api/posts?id=${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${jwt}` },
    });

    if (!response.ok) {
      const payload = await response.json();
      setErrorMessage(payload.error || "Erro ao deletar.");
      setDeletingId(null);
      return;
    }

    setPosts((current) => current.filter((p) => p.id !== postId));
    setDeletingId(null);
    setStatusMessage("Publicacao excluida.");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canPublish || !selectedFile || !user) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");
    setStatusMessage("");

    let jwt: string;

    try {
      const jwtResult = await getAccount().createJWT();
      jwt = jwtResult.jwt;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Erro de autenticacao.");
      setIsSaving(false);
      return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);
    formData.append("caption", draft.caption);
    formData.append("category", draft.category);
    formData.append("price", draft.price);
    formData.append("promoPrice", draft.promoPrice);

    const response = await fetch("/api/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
      body: formData,
    });

    const payload = await response.json();

    if (!response.ok) {
      setErrorMessage(payload.error || "Nao foi possivel publicar.");
      setIsSaving(false);
      return;
    }

    setPublishedAt(
      new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date())
    );
    setStatusMessage("Publicado na vitrine e salvo no Appwrite.");
    setIsSaving(false);
    loadPosts();
  }

  return (
    <div className="min-h-screen bg-[#10100f] px-4 py-5 text-ink sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-rosewood px-4 py-2 text-xs font-bold text-white shadow-lift">
            <Sparkles aria-hidden="true" size={15} />
            Publicar novidade na Vitrine Viva
          </span>
        </div>

        <div className="grid gap-8 lg:grid-cols-[390px_1fr] lg:items-start">
          <div className="flex flex-col gap-6">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="w-full max-w-[390px] rounded-[2.25rem] border border-white/10 bg-[#252421] p-3 shadow-soft"
              aria-label="Painel de publicacao"
            >
              <div className="rounded-[1.8rem] bg-white shadow-lift">
                <header className="flex items-center justify-between border-b border-black/10 px-5 py-4">
                  <a
                    href="/"
                    className="text-xs font-bold text-ink/70 transition hover:text-rosewood"
                  >
                    Vitrine
                  </a>
                  <span className="border-b-2 border-rosewood pb-1 text-xs font-bold text-ink">
                    Compartilhar foto
                  </span>
                  {user ? (
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1 text-xs font-bold text-rosewood"
                    >
                      <LogOut aria-hidden="true" size={14} />
                      Sair
                    </button>
                  ) : (
                    <span className="text-xs font-bold text-rosewood">Login</span>
                  )}
                </header>

                {!user ? (
                  <form onSubmit={handleLogin} className="space-y-4 px-5 py-5">
                    <div>
                      <h1 className="text-lg font-bold text-ink">Entrar no painel</h1>
                      <p className="mt-1 text-xs font-medium text-ink/50">
                        Use o email e senha criados no Appwrite Auth.
                      </p>
                    </div>
                    <label className="block">
                      <span className="text-xs font-bold text-ink/70">Email</span>
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        className="mt-1 min-h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-sm text-ink shadow-sm focus:border-rosewood focus:outline-none"
                        autoComplete="email"
                        required
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-ink/70">Senha</span>
                      <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        className="mt-1 min-h-11 w-full rounded-lg border border-black/10 bg-white px-3 text-sm text-ink shadow-sm focus:border-rosewood focus:outline-none"
                        autoComplete="current-password"
                        required
                      />
                    </label>
                    <button
                      type="submit"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-bold text-white shadow-lift transition hover:bg-rosewood"
                    >
                      <LogIn aria-hidden="true" size={17} />
                      Entrar
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4 px-5 py-5">
                    <div>
                      <h1 className="text-lg font-bold text-ink">Publicar na vitrine</h1>
                      <p className="mt-1 text-xs font-medium text-ink/50">Moda Bella Bairro</p>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleInputChange}
                      className="sr-only"
                      aria-label="Selecionar foto da peca"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(event) => {
                        event.preventDefault();
                        setIsDragging(false);
                        handleFile(event.dataTransfer.files[0]);
                      }}
                      className={`group relative grid min-h-[250px] w-full place-items-center overflow-hidden rounded-xl border transition ${
                        isDragging
                          ? "border-rosewood bg-rosewood/10"
                          : "border-transparent bg-[#f2a7c3]"
                      }`}
                      aria-label="Compartilhar foto da galeria"
                    >
                      {draft.image ? (
                        <>
                          <img
                            src={draft.image}
                            alt="Preview da foto selecionada"
                            className="absolute inset-0 h-full w-full object-cover"
                          />
                          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">
                            <Camera aria-hidden="true" size={13} />
                            Trocar foto
                          </span>
                        </>
                      ) : (
                        <div className="text-center text-rosewood">
                          <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-white/60 text-rosewood shadow-sm">
                            <ImagePlus aria-hidden="true" size={30} />
                          </span>
                          <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white">
                            <Upload aria-hidden="true" size={13} />
                            Compartilhar da galeria
                          </span>
                        </div>
                      )}
                    </button>

                    <label className="block">
                      <span className="text-xs font-bold text-ink/70">Legenda</span>
                      <textarea
                        value={draft.caption}
                        onChange={(event) => updateDraft("caption", event.target.value)}
                        placeholder="Ex: Vestido floral novo, disponivel em P, M e G..."
                        rows={3}
                        className="mt-1 min-h-20 w-full resize-none rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-ink shadow-sm transition placeholder:text-ink/35 focus:border-rosewood focus:outline-none"
                      />
                    </label>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-bold text-ink/70">Preco</span>
                        <input
                          value={draft.price}
                          onChange={(event) => updateDraft("price", event.target.value)}
                          placeholder="R$ 189,00"
                          inputMode="decimal"
                          className="mt-1 min-h-11 w-full rounded-lg border border-black/10 bg-[#2d2d2b] px-3 text-sm font-semibold text-white shadow-sm placeholder:text-white/35 focus:border-rosewood focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-bold text-ink/70">Preco promo</span>
                        <input
                          value={draft.promoPrice}
                          onChange={(event) => updateDraft("promoPrice", event.target.value)}
                          placeholder="R$ 149,00"
                          inputMode="decimal"
                          className="mt-1 min-h-11 w-full rounded-lg border border-black/10 bg-[#2d2d2b] px-3 text-sm font-semibold text-white shadow-sm placeholder:text-white/35 focus:border-rosewood focus:outline-none"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs font-bold text-ink/70">Secao / Destaque</span>
                      <select
                        value={draft.category}
                        onChange={(event) => updateDraft("category", event.target.value)}
                        className="mt-1 min-h-11 w-full rounded-lg border border-black/10 bg-[#2d2d2b] px-3 text-sm font-bold text-white shadow-sm focus:border-rosewood focus:outline-none"
                        aria-label="Selecionar secao da vitrine"
                      >
                        {categories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      disabled={!canPublish}
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 text-sm font-bold text-white shadow-lift transition hover:bg-rosewood disabled:cursor-not-allowed disabled:bg-ink/35"
                    >
                      <Send aria-hidden="true" size={17} />
                      {isSaving ? "Publicando..." : "Publicar"}
                    </button>

                    {publishedAt ? (
                      <div
                        role="status"
                        className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700"
                      >
                        <CheckCircle2 aria-hidden="true" size={17} />
                        Publicado as {publishedAt}
                      </div>
                    ) : null}
                  </form>
                )}

                {statusMessage ? (
                  <div className="mx-5 mb-5 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-700">
                    {statusMessage}
                  </div>
                ) : null}
                {errorMessage ? (
                  <div className="mx-5 mb-5 rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-700">
                    {errorMessage}
                  </div>
                ) : null}
              </div>
            </motion.section>

            {user && posts.length > 0 ? (
              <section className="w-full max-w-[390px] space-y-3">
                <h2 className="text-sm font-bold text-white/70">Publicacoes recentes</h2>
                <div className="grid gap-3">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#252421] p-3"
                    >
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-white">{post.title}</p>
                        <p className="truncate text-xs text-white/50">{post.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDelete(post.id)}
                        disabled={deletingId === post.id}
                        className="grid size-9 shrink-0 place-items-center rounded-lg bg-red-500/20 text-red-400 transition hover:bg-red-500/40 disabled:opacity-50"
                      >
                        <Trash2 aria-hidden="true" size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <section className="grid gap-5 lg:grid-cols-[1fr_260px]">
            <article className="rounded-[2rem] bg-white p-5 shadow-soft ring-1 ring-black/5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-rosewood">
                    Preview
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-ink">Como aparece na vitrine</h2>
                </div>
                <span className="grid size-11 place-items-center rounded-full bg-mist text-rosewood">
                  <LayoutGrid aria-hidden="true" size={20} />
                </span>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-[280px_1fr]">
                <div className="overflow-hidden rounded-[1.5rem] bg-mist shadow-sm ring-1 ring-black/5">
                  {draft.image ? (
                    <img
                      src={draft.image}
                      alt="Preview do produto na vitrine"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  ) : (
                    <div className="grid aspect-[4/5] place-items-center bg-[#f2a7c3] text-rosewood">
                      <ImagePlus aria-hidden="true" size={42} />
                    </div>
                  )}
                </div>

                <div className="flex flex-col justify-center">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-rosewood">
                    {draft.category}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold text-ink">{previewTitle}</h3>
                  <p className="mt-4 max-w-xl text-sm leading-6 text-ink/65">
                    {draft.caption ||
                      "A legenda vira a descricao da peca. Use uma frase curta, tamanhos disponiveis e um convite para chamar no WhatsApp."}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {draft.price ? (
                      <span
                        className={`text-xl font-bold ${
                          draft.promoPrice ? "text-ink/35 line-through" : "text-ink"
                        }`}
                      >
                        {draft.price}
                      </span>
                    ) : null}
                    {draft.promoPrice ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-rosewood px-4 py-2 text-sm font-bold text-white">
                        <BadgePercent aria-hidden="true" size={16} />
                        {draft.promoPrice}
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="mt-7 inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-full bg-rosewood px-6 text-sm font-bold text-white shadow-lift"
                  >
                    <MessageCircle aria-hidden="true" size={18} />
                    Consultar no WhatsApp
                  </button>
                </div>
              </div>
            </article>

            <aside className="rounded-[2rem] bg-white p-5 shadow-soft ring-1 ring-black/5">
              <h2 className="text-sm font-bold text-ink">Resumo do painel</h2>
              <div className="mt-5 grid grid-cols-3 gap-2 lg:grid-cols-1">
                <Metric icon={Store} label="visitas hoje" value="47" />
                <Metric icon={LayoutGrid} label="itens na vitrine" value="12" />
                <Metric icon={Instagram} label="cliques no WhatsApp" value="8" />
              </div>
              <button
                type="button"
                onClick={() => {
                  setDraft(emptyDraft);
                  setSelectedFile(null);
                  setPublishedAt("");
                  setStatusMessage("");
                  setErrorMessage("");
                }}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-black/10 px-4 text-sm font-bold text-ink transition hover:bg-mist"
              >
                <X aria-hidden="true" size={17} />
                Limpar post
              </button>
            </aside>
          </section>
        </div>
      </div>
    </div>
  );
}

type MetricProps = {
  icon: typeof Store;
  label: string;
  value: string;
};

function Metric({ icon: Icon, label, value }: MetricProps) {
  return (
    <div className="rounded-2xl bg-mist p-3 text-center">
      <Icon aria-hidden="true" className="mx-auto text-rosewood" size={18} />
      <p className="mt-2 text-xl font-bold text-rosewood">{value}</p>
      <p className="mt-1 text-[11px] font-semibold leading-4 text-ink/55">{label}</p>
    </div>
  );
}
