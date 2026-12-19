import { connection } from "next/server";

import { requireAuthOrRedirect } from "@/lib/auth";
import { listOccurrencesByMonth } from "@/server/occurrences-repository";
import type { OccurrencePriority, OccurrenceStatus } from "@/types/domain";

export const instant = false;

type OccurrencesPageProps = {
  searchParams: Promise<{ month?: string; status?: string }>;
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

const priorityLabels: Record<OccurrencePriority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

const priorityClasses: Record<OccurrencePriority, string> = {
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  medium: "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
  high: "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  critical: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
};

const statusLabels: Record<OccurrenceStatus, string> = {
  open: "Em aberto",
  in_progress: "Em andamento",
  resolved: "Resolvido",
  cancelled: "Cancelado",
};

const statusClasses: Record<OccurrenceStatus, string> = {
  open: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
  in_progress: "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  resolved: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
  cancelled: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString(
    "pt-BR",
    { month: "long", year: "numeric" },
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("pt-BR");
}

function isHighPriorityOpen(occurrence: {
  priority: OccurrencePriority;
  status: OccurrenceStatus;
}): boolean {
  return (
    (occurrence.priority === "high" || occurrence.priority === "critical") &&
    occurrence.status === "open"
  );
}

export default async function OccurrencesPage({
  searchParams,
}: OccurrencesPageProps) {
  await connection();
  await requireAuthOrRedirect();

  const { month, status } = await searchParams;
  const feedback = status ? statusMessages[status] : undefined;

  let occurrences: Array<{
    id: string;
    title: string;
    category: string;
    description: string;
    priority: OccurrencePriority;
    status: OccurrenceStatus;
    createdAt: string;
  }> = [];
  let monthLabel = "";

  const validMonth = month && /^\d{4}-\d{2}$/.test(month);

  if (validMonth) {
    const [year, monthNumber] = month.split("-").map(Number);
    monthLabel = formatMonthLabel(month);

    occurrences = (await listOccurrencesByMonth(year, monthNumber)).map(
      (occurrence) => ({
        id: occurrence.id,
        title: occurrence.title,
        category: occurrence.category,
        description: occurrence.description,
        priority: occurrence.priority,
        status: occurrence.status,
        createdAt: occurrence.createdAt,
      }),
    );
  }

  const highPriorityOpen = occurrences.filter(isHighPriorityOpen);
  const otherOccurrences = occurrences.filter(
    (occurrence) => !isHighPriorityOpen(occurrence),
  );

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              Operações
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Ocorrências
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Acompanhe as demandas de TI registradas no sistema.
            </p>
          </div>
          <a
            href="/occurrences/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <span aria-hidden="true" className="text-lg leading-none">+</span>
            Nova ocorrência
          </a>
        </div>

        {feedback && (
          <p
            role="status"
            className={`mb-6 rounded-lg border p-3 text-sm ${
              feedback.tone === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
            }`}
          >
            {feedback.text}
          </p>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Período
              </p>
              <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {monthLabel || "Selecione um mês para carregar"}
              </p>
            </div>

            <form method="get" className="flex flex-col sm:flex-row gap-3">
              <label htmlFor="month-input" className="sr-only">
                Mês de referência
              </label>
              <input
                id="month-input"
                type="month"
                name="month"
                defaultValue={month ?? ""}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950"
              />
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Carregar
              </button>
              {validMonth && (
                <a
                  href="/occurrences"
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Limpar
                </a>
              )}
            </form>
          </div>

          {!validMonth && (
            <div className="mt-6 p-10 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Nenhum mês selecionado
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Escolha um mês acima para carregar as ocorrências do período.
              </p>
            </div>
          )}

          {validMonth && occurrences.length === 0 && (
            <div className="mt-6 p-10 text-center rounded-xl border border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Sem ocorrências em {monthLabel}
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Não há registros neste mês. Comece criando uma nova ocorrência.
              </p>
            </div>
          )}

          {validMonth && highPriorityOpen.length > 0 && (
            <section className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/60 dark:bg-red-950/30">
              <div className="flex items-center gap-2 mb-4">
                <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-900/40 dark:text-red-400">
                  Atenção
                </span>
                <h2 className="text-sm font-semibold text-red-800 dark:text-red-200">
                  Prioridade alta em aberto
                </h2>
              </div>
              <p className="mb-4 text-xs text-red-700/80 dark:text-red-300/80">
                {highPriorityOpen.length} ocorrência{highPriorityOpen.length !== 1 ? "s" : ""} com prioridade alta ou crítica
                e status em aberto neste mês.
              </p>
              <div className="grid gap-4">
                {highPriorityOpen.map((occurrence) => (
                  <OccurrenceCard key={occurrence.id} occurrence={occurrence} />
                ))}
              </div>
            </section>
          )}

          {validMonth && otherOccurrences.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                Todas as ocorrências de {monthLabel}
              </h2>
              <div className="grid gap-4">
                {otherOccurrences.map((occurrence) => (
                  <OccurrenceCard key={occurrence.id} occurrence={occurrence} />
                ))}
              </div>
            </section>
          )}

          {validMonth && otherOccurrences.length === 0 && highPriorityOpen.length === 0 && (
            <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
              Nenhuma ocorrência encontrada para este mês.
            </p>
          )}
        </section>      </div>
    </main>
  );
}

function OccurrenceCard({
  occurrence,
}: {
  occurrence: {
    id: string;
    title: string;
    category: string;
    description: string;
    priority: OccurrencePriority;
    status: OccurrenceStatus;
    createdAt: string;
  };
}) {
  const categoryLabel =
    occurrence.category === "people"
      ? "Pessoas"
      : occurrence.category === "equipment"
        ? "Equipamentos"
        : occurrence.category;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {occurrence.title}
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
            {occurrence.description}
          </p>
        </div>
        <div className="flex items-end gap-2 sm:flex-col sm:items-start">
          <span className={`rounded-md px-2.5 py-0.5 text-[10px] font-semibold uppercase ${priorityClasses[occurrence.priority]}`}>
            {priorityLabels[occurrence.priority]}
          </span>
          <span className={`rounded-md px-2.5 py-0.5 text-[10px] font-semibold uppercase ${statusClasses[occurrence.status]}`}>
            {statusLabels[occurrence.status]}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {categoryLabel}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {formatDate(occurrence.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
