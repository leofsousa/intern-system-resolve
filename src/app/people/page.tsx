import { connection } from "next/server";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth";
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
  updated: { tone: "success", text: "Cargo do usuário atualizado." },
  email_exists: { tone: "error", text: "Já existe um usuário com este e-mail." },
  invalid_data: {
    tone: "error",
    text: "Revise os dados informados. A senha deve ter ao menos 8 caracteres.",
  },
  last_admin: {
    tone: "error",
    text: "Não é possível remover ou desativar o último administrador ativo.",
  },
  operation_failed: {
    tone: "error",
    text: "Não foi possível concluir a operação. Tente novamente.",
  },
};

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  await connection();

  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      redirect("/login");
    }
    redirect("/");
  }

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
    <AppShell>
      <PeopleClient people={peopleForClient} feedback={feedback} />
    </AppShell>
  );
}
