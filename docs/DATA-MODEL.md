# Modelo inicial de dados

Este documento transforma a seção **1.2 — Estrutura das ocorrências** do
backlog em um modelo técnico inicial. O backlog continua sendo a fonte de
verdade para as regras de negócio.

## Ocorrência

Tabela no Supabase (PostgreSQL): `public.occurrences`

| Campo | Tipo | Obrigatório | Observação |
| --- | --- | --- | --- |
| `id` | uuid | Sim | ID único gerado pelo Postgres (`gen_random_uuid()`) |
| `title` | string | Sim | Título da ocorrência |
| `category` | enum | Sim | `people` ou `equipment` |
| `description` | string | Sim | Descrição do problema |
| `equipmentId` | string/null | Condicional | Obrigatório quando a categoria for equipamento |
| `location` | string/null | Não | Local selecionado a partir dos locais cadastrados pelo admin |
| `sector` | string | Sim | Inicialmente `operational` |
| `createdById` | string | Sim | ID do usuário autenticado |
| `assignedToId` | string/null | Não | ID do responsável pela resolução |
| `createdAt` | datetime | Sim | Data de criação |
| `updatedAt` | datetime | Sim | Data da última atualização |
| `resolvedAt` | datetime/null | Não | Data de resolução |
| `priority` | enum | Sim | `low`, `medium`, `high` ou `critical` |
| `status` | enum | Sim | `open`, `in_progress`, `resolved` ou `cancelled` |

Imagens e histórico serão armazenados em estruturas relacionadas, em vez de
serem gravados diretamente como campos complexos da ocorrência.

Os valores iniciais serão definidos pela camada de servidor no momento da
criação, conforme o backlog:

- `sector`: `operational`
- `status`: `open`
- `priority`: regra inicial ainda pendente de confirmação

## Entidades iniciais

As entidades abaixo serão detalhadas nas próximas subtarefas:

- `locations`: locais cadastrados pelo administrador para seleção nas ocorrências (`name`, `active`, `createdAt`, `updatedAt`).
- `event_batches`: controle de lotes de eventos futuros (`event_name`, `event_date`, `batches_link`, `location_id` → `public.locations`, `excel_file_path`, `excel_file_name`, `created_by_id`, `created_at`, `updated_at`).
- `user_profiles`: dados de negócio do usuário, incluindo tipo e status da conta.
- `invitations`: convites emitidos pelo gestor.
- `equipment`: equipamentos cadastrados pelo gestor.
- `occurrence_comments`: comentários das ocorrências.
- `occurrence_history`: linha do tempo das atividades.
- `audit_logs`: auditoria de ações administrativas e alterações importantes.

O acesso server-side à tabela está centralizado em
`src/server/occurrences-repository.ts`. A camada de autenticação deverá
fornecer o `createdById` e validar as permissões antes dessas funções serem
expostas para a interface.

## Decisões ainda pendentes

- Regra de visualização da ocorrência de pessoas pelo próprio criador.
- Prioridade inicial de uma nova ocorrência.
- Permissões detalhadas por tabela e relacionamento.
- Campos específicos de auditoria e histórico.
- Estratégia para armazenar os metadados das imagens.
