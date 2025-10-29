# Expense Books (Mock)

Next.js + Tailwind + Recharts mock for a single-screen expense app with collaborative **Books** (spaces), date-range filters, and an admin settings page that writes to `localStorage`. Data and defaults live in `lib/data.js`.

## Quick start

```bash
pnpm i   # or npm i / yarn
pnpm dev # or npm run dev
```

Then open http://localhost:3000

- Home: the app mock (`/`)
- Admin: tweak site title, brand color, default currency (`/admin`)

## Where to edit mock data

- **Editable defaults**: `lib/data.js`  
  ```js
  export const settings = {
    siteTitle: "Expense Books",
    brandColor: "#2563eb",
    background: "#f8fafc",
    defaultCurrency: "PHP",
    defaultTimezone: "Asia/Manila",
  };
  export const categories = [ /* ... */ ];
  export const seed = {
    users: [ /* ... */ ],
    books: [ /* ... */ ],
    transactions: [ /* ... */ ]
  };
  ```
- Runtime edits are stored in `localStorage` keys prefixed with `ebm:`.

## Tech
- Next.js 14 (app dir), React 18
- Tailwind CSS 3
- Recharts
- No backend yet (mock only).

---

# Cursor Guide (Tasks & Scaffolding Notes)

Use these instructions in Cursor to take this mock to production with **Next.js + Supabase**.

## Naming
- Collaborative containers are called **Books** (friendly, scalable).
- Book types: `personal | trip | project | business`.

## Core Features (MVP → V1)
- **Auth & Profiles**: Supabase Auth (email/password or OAuth). Profiles table with avatar, name, email, created_at.
- **Books (spaces)**: create/switch/archive. Book settings: name, type, currency (default PHP), timezone.
- **Members & Roles**: Owner, Admin, Editor, Viewer. Invite via email or link with expiry.
- **Transactions**: income/expense, category, note, amount, date, createdBy/createdAt.
- **Advanced Filters**: date range (default = current month). (Already in mock.)
- **Splits & Settlement** (V1): equal/percentage/custom; running balances per member; record payments; “Settle up” hints.
- **Budgets** (V1): per category & overall; monthly and one-off; progress and alerts.
- **Receipts** (V1): file uploads, preview, OCR later.
- **Activity Log**: who did what, when.
- **Admin**: site title, brand color, default currency, etc. (In mock via `/admin`).

## Supabase Schema (SQL sketch)
```sql
-- users managed by auth.users
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text,
  email text unique,
  avatar_url text,
  created_at timestamp with time zone default now()
);

create type book_type as enum ('personal','trip','project','business');
create type member_role as enum ('owner','admin','editor','viewer');
create type member_status as enum ('active','invited');

create table public.books (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type book_type not null default 'personal',
  currency text not null default 'PHP',
  timezone text not null default 'Asia/Manila',
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default now(),
  archived_at timestamp with time zone
);

create table public.book_members (
  book_id uuid references public.books on delete cascade,
  user_id uuid references auth.users on delete cascade,
  role member_role not null default 'editor',
  status member_status not null default 'active',
  created_at timestamp with time zone default now(),
  primary key (book_id, user_id)
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books on delete cascade,
  name text not null,
  kind text not null check (kind in ('income','expense')),
  color text,
  archived_at timestamp with time zone
);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books on delete cascade,
  category_id uuid references public.categories,
  amount numeric not null check (amount > 0),
  currency text not null,
  fx_rate numeric,
  type text not null check (type in ('income','expense')),
  date date not null,
  note text,
  created_by uuid references auth.users not null,
  created_at timestamp with time zone default now()
);

create table public.transaction_splits (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid references public.transactions on delete cascade,
  user_id uuid references auth.users on delete cascade,
  share_amount numeric not null
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books on delete cascade,
  from_user_id uuid references auth.users,
  to_user_id uuid references auth.users,
  amount numeric not null,
  date date not null,
  note text
);

create table public.receipts (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid references public.transactions on delete cascade,
  url text,
  mime text,
  created_at timestamp with time zone default now()
);

create table public.invites (
  id uuid primary key default gen_random_uuid(),
  book_id uuid references public.books on delete cascade,
  email text not null,
  role member_role not null default 'editor',
  token text unique not null,
  expires_at timestamp with time zone not null,
  accepted_by uuid references auth.users
);
```

## RLS (Row-Level Security) sketch
- `books`: `select` if user is in `book_members`; `insert` any auth user; `update/delete` owner/admin of that book.
- `book_members`: user can `select` rows where `user_id = auth.uid()` or same `book_id`; only owner/admin can `insert/update/delete` within their book.
- `transactions/categories/receipts`: `select/insert/update/delete` allowed for members of the same book; restrict `update/delete` to creator or admin.
- `invites`: owner/admin of the book can manage; token-based accept flow for invitees.

## API routes (Next.js)
- `/api/books`, `/api/members`, `/api/transactions`, `/api/categories`, `/api/invites`, `/api/settle`.
- Use Supabase client with RLS enabled from the browser for simple ops; move sensitive actions to server routes.

## UI wiring plan
1. Replace local state with SWR hooks backed by Supabase tables (`useBooks`, `useTransactions(bookId, range)`).
2. Auth guard: if not signed in, show sign in. After sign in, bootstrap profile row.
3. Book switcher queries `books` for current user via `book_members` join.
4. Add `Members` view with role badges + invite form.
5. Add `Settle up` panel (per-member balances) and `Payments` form.
6. Add `Budgets` tab and chart overlays.
7. Add `Receipts` upload (Supabase Storage).

## Dev Notes
- All runtime edits in this mock are client-side only (localStorage).
- The brand color and site title are changeable via `/admin` and applied via CSS variables.

---

## License
MIT (mock code).
