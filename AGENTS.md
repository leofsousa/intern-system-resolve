<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Backend e Banco de Dados

- Este projeto utiliza **Supabase** (Postgres, Auth, Storage e RLS) — **não** utiliza mais Appwrite.
- Clientes Supabase:
  - Browser: `src/lib/supabase/client.ts`
  - Servidor (sessão/cookies via `@supabase/ssr`): `src/lib/supabase/server.ts`
  - Admin (`SUPABASE_SERVICE_ROLE_KEY`, exclusivo do servidor): `src/lib/supabase/admin.ts`
- Nunca exponha `SUPABASE_SERVICE_ROLE_KEY` em componentes client ou variáveis `NEXT_PUBLIC_*`.
- Migrations SQL ficam em `supabase/migrations/`.
