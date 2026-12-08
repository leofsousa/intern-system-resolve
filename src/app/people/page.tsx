import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdminOrRedirect } from "@/lib/auth";
import { listPeople } from "@/server/people-repository";

import {
  PeopleClient,
  type PeopleListItem,
} from "./people-client";

export const instant = false;

type PeoplePageProps = {
  searchParams: Promise<{ status?: string }>;
};

const statusMessages: Record<string, { tone: "success" | "error"; text: string }> = {
  created: { tone: "success", text: "Acesso criado com sucesso." },
  updated: { tone: "success", text: "Dados do usuário atualizados com sucesso." },
  deleted: { tone: "success", text: "Usuário excluído com sucesso." },
  email_exists: { tone: "error", text: "Já existe um usuário com este e-mail." },
  invalid_data: {
    tone: "error",
    text: "Revise os dados informados. A senha deve ter ao menos 8 caracteres.",
  },
  invalid_password: {
    tone: "error",
    text: "A senha informada foi rejeitada pelo Appwrite. Use ao menos 8 caracteres e evite senhas comuns.",
  },
  missing_scope: {
    tone: "error",
    text: "A API Key do Appwrite não tem permissão suficiente para gerenciar usuários ou tabela.",
  },
  last_admin: {
    tone: "error",
    text: "Não é possível remover, desativar ou excluir o último administrador ativo.",
  },
  cannot_delete_self: {
    tone: "error",
    text: "Não é possível excluir o usuário atualmente conectado.",
  },
  operation_failed: {
    tone: "error",
    text: "Não foi possível concluir a operação. Tente novamente.",
  },
};

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  await connection();

  const authContext = await requireAdminOrRedirect();

  const [{ status }, people] = await Promise.all([searchParams, listPeople()]);
  const feedback = status ? statusMessages[status] : undefined;
  const peopleForClient: PeopleListItem[] = people.map(
    ({ id, name, email, role, active }) => ({
      id,
      name,
      email,
      role,
      active,
    }),
  );

  return (
    <AppShell pageTitle="Colaboradores">
      <PeopleClient
        people={peopleForClient}
        feedback={feedback}
        currentPersonId={authContext?.person.id}
      />
    </AppShell>
  );
}
