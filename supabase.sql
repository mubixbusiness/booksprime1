-- KitobPrime — танзими пурраи Supabase.
-- SQL Editor-ро кушоед, ҳамаи ин файлро гузоред ва Run-ро пахш кунед. Такрор иҷро кардан бехатар аст.

-- ===== Ҷадвалҳо =====
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  author text not null default '' check (char_length(author) <= 200),
  price numeric(10,2) not null default 0 check (price >= 0),
  old_price numeric(10,2) not null default 0 check (old_price >= 0),
  description text not null default '' check (char_length(description) <= 3000),
  category text not null default '',
  tags text[] not null default '{}' check (tags <@ array['popular','new','russian']),
  img text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.sets (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  price numeric(10,2) not null default 0 check (price >= 0),
  old_price numeric(10,2) not null default 0 check (old_price >= 0),
  description text not null default '' check (char_length(description) <= 3000),
  books uuid[] not null default '{}',
  gifts uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  text text not null default '' check (char_length(text) <= 3000),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  text text not null check (char_length(btrim(text)) between 1 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  address text not null default '',
  items jsonb not null,
  total numeric(12,2) not null,
  free_delivery boolean not null default false,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id int primary key check (id = 1),
  hero text not null,
  sub text not null,
  cats text not null,
  whatsapp text not null check (whatsapp ~ '^[0-9]{8,15}$'),
  instagram text not null check (instagram like 'https://%'),
  tiktok text not null check (tiktok like 'https://%'),
  telegram text not null check (telegram like 'https://%')
);

insert into public.settings values (1,
  'Китоби хуб — беҳтарин тӯҳфа',
  'Китобҳои машҳур, нав ва русӣ. Фармоиш тавассути WhatsApp.',
  'Бизнес, Психология, Рушди шахсӣ, Адабиёт',
  '992119910064',
  'https://instagram.com/kitobprime',
  'https://www.tiktok.com/@kitobprime',
  'https://t.me/kitobprime')
on conflict (id) do nothing;

-- ===== Функсияҳо =====
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Ҳангоми нест кардани китоб онро аз наборҳо низ мегирад
create or replace function public.drop_book_from_sets() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.sets set books = array_remove(books, old.id), gifts = array_remove(gifts, old.id)
  where old.id = any(books) or old.id = any(gifts);
  return old;
end $$;
drop trigger if exists books_cleanup on public.books;
create trigger books_cleanup after delete on public.books
  for each row execute function public.drop_book_from_sets();

-- Маҳдудият алайҳи спам
create or replace function public.limit_reviews() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.reviews where not approved) >= 200
     or (select count(*) from public.reviews where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Фикрҳо аз ҳад зиёданд, баъдтар такрор кунед';
  end if;
  return new;
end $$;
drop trigger if exists reviews_limit on public.reviews;
create trigger reviews_limit before insert on public.reviews
  for each row execute function public.limit_reviews();

-- Сабти фармоиш: нархро сервер ҳисоб мекунад, на браузер
create or replace function public.place_order(p_items jsonb, p_name text, p_address text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  it jsonb; v_id uuid; v_qty int; v_title text; v_price numeric; v_count int;
  v_lines jsonb := '[]'; v_total numeric := 0; v_books int := 0; v_order uuid;
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Сабад нодуруст аст';
  end if;
  if (select count(*) from public.orders where created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Баъдтар такрор кунед';
  end if;
  for it in select * from jsonb_array_elements(p_items) loop
    v_id := (it->>'id')::uuid;
    v_qty := (it->>'qty')::int;
    if v_qty is null or v_qty not between 1 and 99 then raise exception 'Миқдор нодуруст'; end if;
    select title, price, 1 into v_title, v_price, v_count from public.books where id = v_id;
    if not found then
      select 'Набор: ' || s.title, s.price,
             (select count(*) from public.books b where b.id = any(s.books))
        into v_title, v_price, v_count from public.sets s where s.id = v_id;
      if not found then raise exception 'Мол ёфт нашуд'; end if;
    end if;
    v_lines := v_lines || jsonb_build_object('id', v_id, 'title', v_title, 'price', v_price, 'qty', v_qty);
    v_total := v_total + v_price * v_qty;
    v_books := v_books + v_count * v_qty;
  end loop;
  insert into public.orders (name, address, items, total, free_delivery)
  values (left(coalesce(p_name,''), 80), left(coalesce(p_address,''), 200), v_lines, v_total, v_books >= 3)
  returning id into v_order;
  return v_order;
end $$;

revoke all on function public.is_admin() from public;
revoke all on function public.place_order(jsonb, text, text) from public;
revoke all on function public.drop_book_from_sets() from public, anon, authenticated;
revoke all on function public.limit_reviews() from public, anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.place_order(jsonb, text, text) to anon, authenticated;

-- ===== Ҳуқуқҳо ва RLS =====
alter table public.admins   enable row level security;
alter table public.books    enable row level security;
alter table public.sets     enable row level security;
alter table public.ideas    enable row level security;
alter table public.reviews  enable row level security;
alter table public.orders   enable row level security;
alter table public.settings enable row level security;

revoke all on public.admins, public.books, public.sets, public.ideas, public.reviews, public.orders, public.settings from anon, authenticated;
grant select on public.books, public.sets, public.ideas, public.reviews, public.settings to anon, authenticated;
grant insert, update, delete on public.books, public.sets, public.ideas to authenticated;
grant update on public.settings to authenticated;
grant insert (name, text) on public.reviews to anon, authenticated;
grant update (approved), delete on public.reviews to authenticated;
grant select, delete, update (done) on public.orders to authenticated;

do $$
declare t text;
begin
  foreach t in array array['books','sets','ideas','settings'] loop
    execute format('drop policy if exists "read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "read" on public.%I for select using (true)', t);
    execute format('create policy "admin write" on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "read approved" on public.reviews;
drop policy if exists "add pending" on public.reviews;
drop policy if exists "admin write" on public.reviews;
create policy "read approved" on public.reviews for select using (approved or public.is_admin());
create policy "add pending" on public.reviews for insert to anon, authenticated with check (not approved);
create policy "admin write" on public.reviews for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin only" on public.orders;
create policy "admin only" on public.orders for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ===== Storage: аксҳои китобҳо =====
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('covers', 'covers', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "covers admin select" on storage.objects;
drop policy if exists "covers admin insert" on storage.objects;
drop policy if exists "covers admin update" on storage.objects;
drop policy if exists "covers admin delete" on storage.objects;
create policy "covers admin select" on storage.objects for select to authenticated using (bucket_id = 'covers' and public.is_admin());
create policy "covers admin insert" on storage.objects for insert to authenticated with check (bucket_id = 'covers' and public.is_admin());
create policy "covers admin update" on storage.objects for update to authenticated using (bucket_id = 'covers' and public.is_admin()) with check (bucket_id = 'covers' and public.is_admin());
create policy "covers admin delete" on storage.objects for delete to authenticated using (bucket_id = 'covers' and public.is_admin());

-- ===== Китобҳои намунавӣ (танҳо агар ҷадвал холӣ бошад) =====
insert into public.books (title, author, price, old_price, category, tags, description, created_at)
select v.t, v.a, v.p, v.o, v.c, v.g, 'Китоби намунавӣ. Онро аз админ-панел иваз ё нест кунед.', now() - v.n * interval '1 second'
from (values
  (1,'Атомные привычки','Ҷеймс Клир',75,95,'Рушди шахсӣ',array['popular','russian']),
  (2,'Богатый папа, бедный папа','Роберт Кийосаки',60,80,'Бизнес',array['popular','russian']),
  (3,'Алхимик','Пауло Коэльо',45,0,'Психология',array['popular','russian']),
  (4,'Шоҳзодаи хурдакак','Антуан де Сент-Экзюпери',35,0,'Адабиёт',array['new']),
  (5,'Ёддоштҳо','Садриддин Айнӣ',55,70,'Адабиёт',array['new']),
  (6,'Преступление и наказание','Ф. М. Достоевский',65,0,'Адабиёт',array['russian'])
) as v(n,t,a,p,o,c,g)
where not exists (select 1 from public.books);

-- ===== АДМИН =====
-- Аввал дар Authentication → Users → Add user корбар созед, баъд email-и онро
-- дар сатри поён гузоред, "--"-ро аз аввалаш гиред ва танҳо ҳамин сатрро Run кунед:
-- insert into public.admins (user_id) select id from auth.users where email = 'EMAIL-И-ШУМО' on conflict do nothing;
