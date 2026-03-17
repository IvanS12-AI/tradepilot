This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Supabase Auth setup

Copy `.env.example` to `.env.local` and fill:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional: `FINNHUB_API_KEY` — for live market news on the dashboard (get a free key at [finnhub.io](https://finnhub.io)). If unset, the Market News widget shows sample headlines.

Optional: `NEWSAPI_KEY` — if set, the dashboard News Feed will use NewsAPI `top-headlines` (business).

Optional: `FMP_API_KEY` — for live Economic Calendar events from Financial Modeling Prep. If unset, the calendar shows sample events.

Optional: `OPENAI_API_KEY` — enables AI trade analysis on the Trade Replay page (`/trades/[id]`).

### Profiles table (run in Supabase SQL editor)

```sql
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
on public.profiles for select
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles for insert
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);
```

## Trades table (run in Supabase SQL editor)

```sql
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),

  pair text not null,
  side text not null check (side in ('long', 'short')),

  entry_price numeric,
  exit_price numeric,
  stop_loss numeric,
  take_profit numeric,
  position_size numeric,
  profit_loss numeric,
  rr numeric,
  strategy_id text,
  notes text
);

alter table public.trades enable row level security;

create policy "trades_select_own"
on public.trades for select
using (auth.uid() = user_id);

create policy "trades_insert_own"
on public.trades for insert
with check (auth.uid() = user_id);

create policy "trades_update_own"
on public.trades for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "trades_delete_own"
on public.trades for delete
using (auth.uid() = user_id);
```

### Note
If you prefer, you can also set a database default for `user_id`:

```sql
alter table public.trades alter column user_id set default auth.uid();
```

Optional columns for Trade Replay (duration, trade date):

```sql
alter table public.trades add column if not exists trade_date date;
alter table public.trades add column if not exists closed_at timestamptz;
```

## Psychology table (for Trade Replay)

```sql
create table if not exists public.psychology (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  trade_id uuid not null references public.trades (id) on delete cascade,
  created_at timestamptz not null default now(),

  emotion text,
  confidence text,
  mistake text,

  unique(trade_id)
);

alter table public.psychology enable row level security;

create policy "psychology_select_own" on public.psychology for select using (auth.uid() = user_id);
create policy "psychology_insert_own" on public.psychology for insert with check (auth.uid() = user_id);
create policy "psychology_update_own" on public.psychology for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "psychology_delete_own" on public.psychology for delete using (auth.uid() = user_id);
alter table public.psychology alter column user_id set default auth.uid();
```

## Trade screenshots table (for Trade Replay)

```sql
create table if not exists public.trade_screenshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  trade_id uuid not null references public.trades (id) on delete cascade,
  created_at timestamptz not null default now(),

  url text not null,
  caption text
);

alter table public.trade_screenshots enable row level security;

create policy "trade_screenshots_select_own" on public.trade_screenshots for select using (auth.uid() = user_id);
create policy "trade_screenshots_insert_own" on public.trade_screenshots for insert with check (auth.uid() = user_id);
create policy "trade_screenshots_update_own" on public.trade_screenshots for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "trade_screenshots_delete_own" on public.trade_screenshots for delete using (auth.uid() = user_id);
alter table public.trade_screenshots alter column user_id set default auth.uid();
```

### Storage bucket for screenshots

In Supabase Dashboard → Storage, create a bucket named **trade-screenshots**. Make it public so uploaded screenshot URLs can be displayed, or use RLS policies to allow `authenticated` users to read/upload under their own path.

## Strategies table (run in Supabase SQL editor)

```sql
create table if not exists public.strategies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),

  name text not null,
  description text,
  session text check (session in ('Asia', 'London', 'New York')),
  risk numeric,
  rules jsonb
);

alter table public.strategies enable row level security;

create policy "strategies_select_own"
on public.strategies for select
using (auth.uid() = user_id);

create policy "strategies_insert_own"
on public.strategies for insert
with check (auth.uid() = user_id);

create policy "strategies_update_own"
on public.strategies for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "strategies_delete_own"
on public.strategies for delete
using (auth.uid() = user_id);

alter table public.strategies alter column user_id set default auth.uid();
```

## Alerts table (run in Supabase SQL editor)

```sql
create table if not exists public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('overtrading', 'loss_streak', 'high_risk')),
  message text not null,
  created_at timestamptz not null default now(),
  read boolean not null default false
);

alter table public.alerts enable row level security;

create policy "alerts_select_own"
on public.alerts for select
using (auth.uid() = user_id);

create policy "alerts_insert_own"
on public.alerts for insert
with check (auth.uid() = user_id);

create policy "alerts_update_own"
on public.alerts for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "alerts_delete_own"
on public.alerts for delete
using (auth.uid() = user_id);

alter table public.alerts alter column user_id set default auth.uid();
```

Optional: add a `balance` column to `profiles` for high-risk calculation (otherwise a default balance is used):

```sql
alter table public.profiles add column if not exists balance numeric default 10000;
```

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
