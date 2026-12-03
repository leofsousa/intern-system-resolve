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

## Appwrite

O Appwrite será utilizado como backend gerenciado do sistema:

- Auth para identidade e sessões OAuth.
- TablesDB para dados estruturados.
- Storage para imagens das ocorrências.
- SDK web em `src/lib/appwrite/client.ts`.
- SDK server-side em `src/lib/appwrite/server.ts`.

A API Key do Appwrite deve ser usada somente no servidor e nunca exposta em
componentes client ou variáveis `NEXT_PUBLIC_*`.
