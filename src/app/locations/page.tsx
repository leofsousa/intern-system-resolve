import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdminOrRedirect } from "@/lib/auth";
import { listLocations } from "@/server/locations-repository";

import { LocationsClient } from "./locations-client";

export const instant = false;

type LocationsPageProps = {
  searchParams: Promise<{ status?: string }>;
};

const statusMessages: Record<string, { tone: "success" | "error"; text: string }> = {
  created: { tone: "success", text: "Local adicionado com sucesso." },
  updated: { tone: "success", text: "Local atualizado com sucesso." },
  deleted: { tone: "success", text: "Local excluído com sucesso." },
  name_exists: { tone: "error", text: "Já existe um local com este nome." },
  invalid_data: {
    tone: "error",
    text: "Informe um nome de local válido (entre 2 e 128 caracteres).",
  },
  table_missing: {
    tone: "error",
    text: "A tabela 'locations' ainda não foi criada no Appwrite. Crie-a com os atributos: name (string), active (boolean), createdAt (string), updatedAt (string).",
  },
  operation_failed: {
    tone: "error",
    text: "Não foi possível concluir a operação. Tente novamente.",
  },
};

export default async function LocationsPage({
  searchParams,
}: LocationsPageProps) {
  await connection();
  await requireAdminOrRedirect();

  const [{ status }, locations] = await Promise.all([
    searchParams,
    listLocations(),
  ]);
  const feedback = status ? statusMessages[status] : undefined;

  return (
    <AppShell pageTitle="Locais">
      <LocationsClient
        locations={locations.map(({ id, name, active }) => ({
          id,
          name,
          active,
        }))}
        feedback={feedback}
      />
    </AppShell>
  );
}
