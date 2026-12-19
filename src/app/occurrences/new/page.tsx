import { connection } from "next/server";

import { requireAuthOrRedirect } from "@/lib/auth";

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
  await requireAuthOrRedirect();

  const { status } = await searchParams;
  const feedback = status ? statusMessages[status] : undefined;

  return (
    <div className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:px-8">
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

        <NewOccurrenceClient />
      </div>
    </div>
  );
}
