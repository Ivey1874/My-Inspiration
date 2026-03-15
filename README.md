# 每日灵感胶囊

基于 Next.js (App Router) + Tailwind CSS + Supabase 的灵感与心情记录页：上方随机名言，下方提交心情，留言列表实时更新。

## 环境要求

- Node.js 18+
- 一个 Supabase 项目

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 Supabase

1. 在 [Supabase](https://supabase.com) 创建项目，记下 **Project URL** 和 **anon public** key。
2. 复制 `.env.example` 为 `.env.local`，填入：

```env
NEXT_PUBLIC_SUPABASE_URL=你的项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的anon key
```

### 3. 创建数据库表

在 Supabase 控制台打开 **SQL Editor**，执行项目中的 `supabase/schema.sql`。

执行完成后，在 **Database → Replication** 里把 `public.mood_messages` 加入 Replication，以启用实时推送。

### 4. 启动开发服务器

```bash
npm run dev
```

浏览器访问 [http://localhost:3000](http://localhost:3000)。

## 项目结构

```
├── app/
│   ├── globals.css      # 全局样式（Tailwind）
│   ├── layout.tsx       # 根布局
│   └── page.tsx         # 首页（随机名言 + 主内容）
├── components/
│   └── InspirationCapsule.tsx  # 名言展示、心情输入、实时留言列表
├── lib/
│   ├── quotes.ts        # 随机名言数据
│   ├── supabase/
│   │   └── client.ts    # 浏览器端 Supabase 客户端
│   └── types/
│       └── database.ts  # 类型定义
├── supabase/
│   └── schema.sql      # 表结构及 RLS 策略
├── .env.example
└── .env.local          # 本地环境变量（勿提交）
```

## 功能说明

- **随机名言**：每次打开或刷新页面随机显示一句名言。
- **心情输入**：在输入框填写内容后点击「提交」，写入 Supabase 表 `mood_messages`。
- **实时留言墙**：通过 Supabase Realtime 订阅表变更，新留言会即时出现在列表中，无需刷新。

## 构建与部署

```bash
npm run build
npm run start
```

部署时在托管平台（如 Vercel）配置与 `.env.local` 相同的环境变量即可。
