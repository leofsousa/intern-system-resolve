import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { requireAuthOrRedirect } from "@/lib/auth";
import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import { listActiveLocations } from "@/server/locations-repository";

import { NewOccurrenceClient } from "./new-occurrence-client";

export const instant = false;

type NewOccurrencesPageProps = {
  searchParams: Promise<{ status?: string }>;
};

const statusMessages: Record<string, { tone: "success" | "error"; text: string }> = {
  created: { tone: "success", text: "Ocorrência criada com sucesso." },
  invalid_data: {
    tone: "error",
    text: "Revise os dados informados. Todos os campos obrigatórios devem ser preenchidos.",
  },
  operation_failed: {
    tone: "error",
    text: "Não foi possível salvar a ocorrência. Tente novamente.",
  },
};

export default async function NewOccurrencesPage({
  searchParams,
}: NewOccurrencesPageProps) {
  await connection();
  const authContext = await requireAuthOrRedirect();

  const isAdmin = authContext
    ? !isAdminRoleEnforced() || authContext.person.role === "admin"
    : !isAuthRequired();

  const [{ status }, locations] = await Promise.all([
    searchParams,
    listActiveLocations(),
  ]);
  const feedback = status ? statusMessages[status] : undefined;

  return (
    <AppShell pageTitle="Nova ocorrência">
      <div className="mx-auto w-full max-w-4xl">
        {feedback && (
          <div
            role="status"
            className={`mb-6 rounded-lg border p-3 text-sm ${
              feedback.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <NewOccurrenceClient
          locations={locations.map((location) => ({
            id: location.id,
            name: location.name,
          }))}
          isAdmin={isAdmin}
        />
      </div>
    </AppShell>
  );
}
