-- 在 Supabase Dashboard -> SQL Editor 中执行此脚本，创建留言表

-- 创建 mood_messages 表
create table if not exists public.mood_messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  nickname text,
  created_at timestamptz not null default now()
);

-- 若表已存在且无 nickname 列，可单独执行下面一行添加列：
-- alter table public.mood_messages add column if not exists nickname text;

-- 允许匿名用户插入和读取（适合公开留言墙；若需鉴权可改为 RLS）
alter table public.mood_messages enable row level security;

create policy "允许所有人读取留言"
  on public.mood_messages for select
  using (true);

create policy "允许所有人插入留言"
  on public.mood_messages for insert
  with check (true);

-- 启用 Realtime：在 Dashboard -> Database -> Replication 中
-- 将 public.mood_messages 表加入 Replication 列表，以便实时推送变更。
