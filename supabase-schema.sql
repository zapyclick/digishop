create table if not exists public.vitrine_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  caption text not null,
  category text not null default 'Novidades',
  image_url text not null,
  storage_path text not null,
  price text,
  promo_price text,
  created_at timestamptz not null default now()
);

alter table public.vitrine_posts enable row level security;

create policy "Owners can read their posts"
  on public.vitrine_posts
  for select
  using (auth.uid() = owner_id);

create policy "Owners can insert their posts"
  on public.vitrine_posts
  for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update their posts"
  on public.vitrine_posts
  for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete their posts"
  on public.vitrine_posts
  for delete
  using (auth.uid() = owner_id);

insert into storage.buckets (id, name, public)
values ('vitrine-products', 'vitrine-products', true)
on conflict (id) do nothing;
