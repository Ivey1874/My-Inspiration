-- 在 Supabase Dashboard -> SQL Editor 中执行此脚本，创建名言表并支持随机取一条

-- 1. 创建名言表
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  created_at timestamptz not null default now()
);

-- 2. 开启 RLS，只允许所有人读取（不允许匿名插入/修改）
alter table public.quotes enable row level security;

create policy "允许所有人读取名言"
  on public.quotes for select
  using (true);

-- 3. 创建「随机返回一条名言」的函数（供前端 RPC 调用）
create or replace function public.get_random_quote()
returns setof public.quotes
language sql
security definer
stable
as $$
  select * from public.quotes order by random() limit 1;
$$;

-- 4. 允许匿名角色执行该函数
grant execute on function public.get_random_quote() to anon;

-- 5. 插入初始名言（若表已有数据可跳过本段）
insert into public.quotes (content) values
  ('生活不是等待风暴过去，而是学会在雨中跳舞。'),
  ('今天的努力，是明天的惊喜。'),
  ('每一个不曾起舞的日子，都是对生命的辜负。'),
  ('你若盛开，蝴蝶自来。'),
  ('山重水复疑无路，柳暗花明又一村。'),
  ('世上无难事，只要肯登攀。'),
  ('保持热爱，奔赴山海。'),
  ('星光不问赶路人，时光不负有心人。'),
  ('做最好的自己，遇见更好的世界。'),
  ('心有所期，全力以赴，定有所成。'),
  ('愿你眼里有星辰大海，心中有繁花似锦。'),
  ('温柔半两，从容一生。'),
  ('人间值得，未来可期。'),
  ('愿你以渺小启程，以伟大结尾。'),
  ('前路漫漫，万物皆可期待。');
