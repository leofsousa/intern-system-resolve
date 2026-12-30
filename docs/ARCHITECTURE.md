# Arquitetura inicial

## Objetivo

Este documento registra as convenções iniciais do projeto e será atualizado
conforme as decisões técnicas forem aprovadas.

## Estrutura de pastas

```text
src/
├── app/         # Rotas, layouts e páginas do App Router
├── components/  # Componentes reutilizáveis de interface
├── lib/         # Utilitários e integrações compartilhadas
├── server/      # Código exclusivo do servidor
└── types/       # Tipos TypeScript compartilhados
```

## Convenções

- Código novo deve ser escrito em TypeScript.
- Regras de negócio não devem ficar diretamente nos componentes visuais.
- Operações sensíveis e validações de autorização devem ser executadas no servidor.
- Variáveis de ambiente devem ser documentadas em `.env.example`.
- Cada implementação deve ser acompanhada de validação por lint e build.

## Decisões pendentes

- Banco de dados e ORM.
- Estratégia de autenticação e sessões.
- Serviço de armazenamento de imagens.
- Serviço de envio de convites por e-mail.

O modelo inicial de dados está documentado em
[`docs/DATA-MODEL.md`](./DATA-MODEL.md), com base na seção 1.2 do backlog.

## Supabase

O Supabase será utilizado como backend gerenciado do sistema:

- Auth para identidade e sessões (e-mail/senha e OAuth Google) via `@supabase/ssr`.
- PostgreSQL para dados estruturados (`supabase/migrations/`).
- Storage para imagens das ocorrências.
- SDK browser em `src/lib/supabase/client.ts`.
- SDK server-side (sessão) em `src/lib/supabase/server.ts`.
- SDK admin server-side em `src/lib/supabase/admin.ts`.

A `SUPABASE_SERVICE_ROLE_KEY` deve ser usada somente no servidor e nunca exposta em
componentes client ou variáveis `NEXT_PUBLIC_*`.
