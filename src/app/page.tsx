import Link from "next/link";
import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { requireAuthOrRedirect } from "@/lib/auth";
import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import {
  categoryClasses,
  categoryLabels,
  formatDate,
  priorityClasses,
  priorityLabels,
  statusClasses,
  statusLabels,
} from "@/lib/occurrences-helpers";
import { listOccurrences } from "@/server/occurrences-repository";

export const instant = false;

export default async function Home() {
  await connection();
  const authContext = await requireAuthOrRedirect();

  const isAdmin = authContext
    ? !isAdminRoleEnforced() || authContext.person.role === "admin"
    : !isAuthRequired();

  const allOccurrences = await listOccurrences();

  // Ocorrências da categoria "people" são visíveis apenas a administradores.
  const visibleOccurrences = isAdmin
    ? allOccurrences
    : allOccurrences.filter((occurrence) => occurrence.category !== "people");

  const openCount = visibleOccurrences.filter(
    (occurrence) => occurrence.status === "open",
  ).length;
  const inProgressCount = visibleOccurrences.filter(
    (occurrence) => occurrence.status === "in_progress",
  ).length;
  const resolvedCount = visibleOccurrences.filter(
    (occurrence) => occurrence.status === "resolved",
  ).length;
  const myCount = authContext
    ? visibleOccurrences.filter(
        (occurrence) => occurrence.createdById === authContext.person.id,
      ).length
    : visibleOccurrences.length;

  const summaryCards = [
    {
      label: isAdmin ? "Total de ocorrências" : "Minhas ocorrências",
      value: String(isAdmin ? visibleOccurrences.length : myCount),
      detail: isAdmin
        ? openCount === 0
          ? "Nenhuma ocorrência em aberto"
          : `${openCount} ${openCount === 1 ? "ocorrência em aberto" : "ocorrências em aberto"}`
        : visibleOccurrences.length === 0
          ? "Nenhuma ocorrência registrada"
          : `${visibleOccurrences.length} ${visibleOccurrences.length === 1 ? "registro visível" : "registros visíveis"} no sistema`,
      tone: "blue",
    },
    {
      label: "Em atendimento",
      value: String(inProgressCount),
      detail:
        inProgressCount === 0
          ? "Nenhuma ocorrência em andamento"
          : `${inProgressCount} ${inProgressCount === 1 ? "ocorrência em andamento" : "ocorrências em andamento"}`,
      tone: "amber",
    },
    {
      label: "Resolvidas",
      value: String(resolvedCount),
      detail:
        resolvedCount === 0
          ? "Aguardando os primeiros registros resolvidos"
          : `${resolvedCount} ${resolvedCount === 1 ? "ocorrência concluída" : "ocorrências concluídas"}`,
      tone: "emerald",
    },
  ];

  const recentOccurrences = [...visibleOccurrences]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  return (
    <AppShell pageTitle="Visão geral">
      <div className="mx-auto w-full max-w-7xl">
        <section className="mb-8 rounded-2xl bg-slate-900 p-6 text-white shadow-sm dark:bg-slate-800 md:p-8">
          <p className="mb-3 text-sm font-medium text-blue-300">
            Sistema interno de TI
          </p>
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h2 className="max-w-2xl text-2xl font-semibold tracking-tight md:text-3xl">
                Organize ocorrências e acompanhe cada resolução.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                Acompanhe o resumo das demandas do setor operacional e acesse
                rapidamente os registros mais recentes.
              </p>
            </div>
            <Link
              href="/occurrences/new"
              className="w-fit rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
            >
              Nova ocorrência
            </Link>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {summaryCards.map((card) => (
            <article
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <span
                  className={`size-2 rounded-full ${
                    card.tone === "blue"
                      ? "bg-blue-500"
                      : card.tone === "amber"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                  }`}
                />
              </div>
              <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {card.value}
              </p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {card.detail}
              </p>
            </article>
          ))}
        </section>

        {recentOccurrences.length === 0 ? (
          <section className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
              +
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
              Nenhuma atividade por enquanto
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
              Registre uma nova ocorrência para começar a acompanhar os
              indicadores e atividades recentes por aqui.
            </p>
          </section>
        ) : (
          <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-base font-semibold text-slate-950 dark:text-white">
                  Atividades recentes
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Últimas {recentOccurrences.length} ocorrências registradas.
                </p>
              </div>
              <Link
                href="/occurrences"
                className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
              >
                Ver todas →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentOccurrences.map((occurrence) => {
                const href =
                  occurrence.category === "people"
                    ? `/occurrences/people?month=${occurrence.createdAt.slice(0, 7)}`
                    : `/occurrences?month=${occurrence.createdAt.slice(0, 7)}`;

                return (
                  <Link
                    key={occurrence.id}
                    href={href}
                    className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${categoryClasses[occurrence.category]}`}
                        >
                          {categoryLabels[occurrence.category]}
                        </span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">
                          {formatDate(occurrence.createdAt)}
                        </span>
                        {occurrence.location && (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {occurrence.location}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {occurrence.title}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${priorityClasses[occurrence.priority]}`}
                      >
                        {priorityLabels[occurrence.priority]}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${statusClasses[occurrence.status]}`}
                      >
                        {statusLabels[occurrence.status]}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
