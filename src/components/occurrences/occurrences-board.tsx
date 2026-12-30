"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useFormStatus } from "react-dom";

import {
  deleteOccurrenceAction,
  updateOccurrenceStatusAction,
} from "@/app/occurrences/actions";
import {
  categoryClasses,
  categoryLabels,
  formatDate,
  getCurrentMonthValue,
  priorityClasses,
  priorityLabels,
  statusClasses,
  statusLabels,
  type OccurrenceListItem,
} from "@/lib/occurrences-helpers";
import { occurrenceStatuses } from "@/types/domain";

type GeneralCategoryFilter = "all" | "equipment" | "horarios";

type OccurrencesBoardProps = {
  mode: "general" | "people";
  occurrences: OccurrenceListItem[];
  selectedMonth: string;
  monthLabel: string;
  isAdmin: boolean;
  peopleOccurrencesCount?: number;
  feedback?: {
    tone: "success" | "error";
    text: string;
  };
};

function isHighPriorityOpen(occurrence: OccurrenceListItem) {
  return (
    (occurrence.priority === "high" || occurrence.priority === "critical") &&
    occurrence.status === "open"
  );
}

function StatusSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Atualizando..." : "Atualizar status"}
    </button>
  );
}

function DeleteSubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {pending ? "Excluindo..." : "Confirmar exclusão"}
    </button>
  );
}

function OccurrenceCard({
  occurrence,
  onSelect,
}: {
  occurrence: OccurrenceListItem;
  onSelect: (occurrence: OccurrenceListItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(occurrence)}
      className="group w-full rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-colors hover:border-blue-300 hover:bg-slate-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-800 dark:hover:bg-slate-800/60"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
          <h3 className="mt-2 truncate text-sm font-semibold text-slate-900 transition-colors group-hover:text-blue-600 dark:text-slate-100 dark:group-hover:text-blue-400">
            {occurrence.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {occurrence.description}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold uppercase ${priorityClasses[occurrence.priority]}`}
          >
            {priorityLabels[occurrence.priority]}
          </span>
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold uppercase ${statusClasses[occurrence.status]}`}
          >
            {statusLabels[occurrence.status]}
          </span>
        </div>
      </div>
    </button>
  );
}

export function OccurrencesBoard({
  mode,
  occurrences,
  selectedMonth,
  monthLabel,
  isAdmin,
  peopleOccurrencesCount,
  feedback,
}: OccurrencesBoardProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<GeneralCategoryFilter>("all");
  const [selectedOccurrence, setSelectedOccurrence] =
    useState<OccurrenceListItem | null>(null);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const isPeopleMode = mode === "people";
  const currentMonth = getCurrentMonthValue();
  const returnPath = isPeopleMode ? "/occurrences/people" : "/occurrences";

  function openOccurrenceModal(occurrence: OccurrenceListItem) {
    setIsConfirmingDelete(false);
    setSelectedOccurrence(occurrence);
  }

  function closeOccurrenceModal() {
    setSelectedOccurrence(null);
    setIsConfirmingDelete(false);
  }

  useEffect(() => {
    if (!selectedOccurrence) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedOccurrence(null);
        setIsConfirmingDelete(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedOccurrence]);

  const filteredOccurrences =
    isPeopleMode || categoryFilter === "all"
      ? occurrences
      : occurrences.filter(
          (occurrence) => occurrence.category === categoryFilter,
        );

  const highPriorityOpen = filteredOccurrences.filter(isHighPriorityOpen);
  const otherOccurrences = filteredOccurrences.filter(
    (occurrence) => !isHighPriorityOpen(occurrence),
  );

  const equipmentCount = occurrences.filter(
    (occurrence) => occurrence.category === "equipment",
  ).length;
  const schedulesCount = occurrences.filter(
    (occurrence) => occurrence.category === "horarios",
  ).length;

  async function handleStatusSubmit(formData: FormData) {
    try {
      await updateOccurrenceStatusAction(formData);
    } finally {
      closeOccurrenceModal();
    }
  }

  async function handleDeleteSubmit(formData: FormData) {
    try {
      await deleteOccurrenceAction(formData);
    } finally {
      closeOccurrenceModal();
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          {isPeopleMode ? (
            <Link
              href={`/occurrences?month=${selectedMonth}`}
              className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              ← Voltar para ocorrências gerais
            </Link>
          ) : (
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              Operações
            </p>
          )}
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            {isPeopleMode ? "Ocorrências de Pessoas" : "Ocorrências"}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            {isPeopleMode
              ? "Área restrita a administradores para acompanhar ocorrências da categoria Pessoas."
              : "Acompanhe as demandas de Equipamentos e Horários registradas no sistema."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isPeopleMode && isAdmin && (
            <Link
              href={`/occurrences/people?month=${selectedMonth}`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-purple-200 bg-purple-50 px-4 py-2.5 text-sm font-semibold text-purple-700 transition-colors hover:bg-purple-100 dark:border-purple-900/60 dark:bg-purple-950/40 dark:text-purple-300 dark:hover:bg-purple-950/70"
            >
              <span>Pessoas (Admin)</span>
              <span className="rounded-full bg-purple-600 px-2 py-0.5 text-xs text-white">
                {peopleOccurrencesCount ?? 0}
              </span>
            </Link>
          )}
          <Link
            href="/occurrences/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              +
            </span>
            Nova ocorrência
          </Link>
        </div>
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
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Período
            </p>
            <p className="mt-1 text-base font-semibold capitalize text-slate-900 dark:text-slate-100">
              {monthLabel}
            </p>
          </div>

          <form method="get" className="flex flex-wrap items-center gap-3">
            <label htmlFor="month-input" className="sr-only">
              Mês de referência
            </label>
            <input
              id="month-input"
              type="month"
              name="month"
              defaultValue={selectedMonth}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Carregar
            </button>
            {selectedMonth !== currentMonth && (
              <Link
                href={returnPath}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Mês atual
              </Link>
            )}
          </form>
        </div>

        {!isPeopleMode && (
          <div
            role="tablist"
            aria-label="Filtrar por categoria"
            className="mt-6 flex flex-wrap gap-2 border-b border-slate-100 pb-4 dark:border-slate-800"
          >
            {(
              [
                { key: "all", label: "Todas", count: occurrences.length },
                {
                  key: "equipment",
                  label: "Equipamentos",
                  count: equipmentCount,
                },
                { key: "horarios", label: "Horários", count: schedulesCount },
              ] as const
            ).map((tab) => {
              const active = categoryFilter === tab.key;

              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.key)}
                  className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {filteredOccurrences.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Sem ocorrências em {monthLabel}
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {isPeopleMode
                ? "Não há ocorrências da categoria Pessoas registradas neste mês."
                : "Não há registros para os filtros selecionados neste mês."}
            </p>
          </div>
        ) : (
          <>
            {highPriorityOpen.length > 0 && (
              <section className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900/60 dark:bg-red-950/30">
                <div className="mb-3 flex items-center gap-2">
                  <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-600 dark:bg-red-900/40 dark:text-red-400">
                    Atenção
                  </span>
                  <h2 className="text-sm font-semibold text-red-800 dark:text-red-200">
                    Prioridade alta em aberto
                  </h2>
                </div>
                <p className="mb-4 text-xs text-red-700/80 dark:text-red-300/80">
                  {highPriorityOpen.length} ocorrência
                  {highPriorityOpen.length !== 1 ? "s" : ""} com prioridade alta
                  ou crítica e status em aberto.
                </p>
                <div className="grid gap-4">
                  {highPriorityOpen.map((occurrence) => (
                    <OccurrenceCard
                      key={occurrence.id}
                      occurrence={occurrence}
                      onSelect={openOccurrenceModal}
                    />
                  ))}
                </div>
              </section>
            )}

            {otherOccurrences.length > 0 && (
              <section className="mt-6">
                <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                  {highPriorityOpen.length > 0
                    ? `Demais ocorrências de ${monthLabel}`
                    : `Ocorrências de ${monthLabel}`}
                </h2>
                <div className="grid gap-4">
                  {otherOccurrences.map((occurrence) => (
                    <OccurrenceCard
                      key={occurrence.id}
                      occurrence={occurrence}
                      onSelect={openOccurrenceModal}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </section>

      {selectedOccurrence && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-5 py-8"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeOccurrenceModal();
            }
          }}
        >
          <section
            key={selectedOccurrence.id}
            role="dialog"
            aria-modal="true"
            aria-labelledby="occurrence-detail-title"
            className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${categoryClasses[selectedOccurrence.category]}`}
                  >
                    {categoryLabels[selectedOccurrence.category]}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${priorityClasses[selectedOccurrence.priority]}`}
                  >
                    {priorityLabels[selectedOccurrence.priority]}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold uppercase ${statusClasses[selectedOccurrence.status]}`}
                  >
                    {statusLabels[selectedOccurrence.status]}
                  </span>
                </div>
                <h2
                  id="occurrence-detail-title"
                  className="mt-3 text-xl font-semibold text-slate-950 dark:text-white"
                >
                  {selectedOccurrence.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeOccurrenceModal}
                aria-label="Fechar detalhes da ocorrência"
                className="rounded-lg p-2 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                ×
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Descrição
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700 dark:text-slate-200">
                  {selectedOccurrence.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs text-slate-500 dark:text-slate-400">
                <div className="col-span-2">
                  <span className="block font-medium text-slate-700 dark:text-slate-300">
                    Local
                  </span>
                  <span className="mt-1 block text-slate-900 dark:text-slate-100">
                    {selectedOccurrence.location ?? "Não informado"}
                  </span>
                </div>
                <div>
                  <span className="block font-medium text-slate-700 dark:text-slate-300">
                    Registrada em
                  </span>
                  <span className="mt-1 block">
                    {formatDate(selectedOccurrence.createdAt)}
                  </span>
                </div>
                <div>
                  <span className="block font-medium text-slate-700 dark:text-slate-300">
                    Resolvida em
                  </span>
                  <span className="mt-1 block">
                    {formatDate(selectedOccurrence.resolvedAt)}
                  </span>
                </div>
                {isAdmin && (
                  <div className="col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-800/40">
                    <span className="block font-medium text-slate-700 dark:text-slate-300">
                      Criado por
                    </span>
                    <span className="mt-1 block text-slate-900 dark:text-slate-100">
                      {selectedOccurrence.createdByName ?? "Usuário não identificado"}
                      {selectedOccurrence.createdByEmail
                        ? ` (${selectedOccurrence.createdByEmail})`
                        : ""}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {isAdmin && (
              <>
                <form
                  action={handleStatusSubmit}
                  className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800"
                >
                  <input
                    type="hidden"
                    name="occurrenceId"
                    value={selectedOccurrence.id}
                  />
                  <input type="hidden" name="returnPath" value={returnPath} />
                  <input type="hidden" name="month" value={selectedMonth} />
                  <label
                    htmlFor="detail-status"
                    className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Alterar status
                  </label>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                      id="detail-status"
                      name="status"
                      defaultValue={selectedOccurrence.status}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950"
                    >
                      {occurrenceStatuses.map((value) => (
                        <option key={value} value={value}>
                          {statusLabels[value]}
                        </option>
                      ))}
                    </select>
                    <StatusSubmitButton />
                  </div>
                </form>

                <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                  {!isConfirmingDelete ? (
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                          Excluir ocorrência
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Remove permanentemente este registro do sistema.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsConfirmingDelete(true)}
                        className="shrink-0 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                      >
                        Excluir
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/30">
                      <p className="text-sm font-medium text-red-800 dark:text-red-200">
                        Tem certeza que deseja excluir esta ocorrência?
                      </p>
                      <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
                        Esta ação não pode ser desfeita.
                      </p>
                      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() => setIsConfirmingDelete(false)}
                          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Cancelar
                        </button>
                        <form action={handleDeleteSubmit}>
                          <input
                            type="hidden"
                            name="occurrenceId"
                            value={selectedOccurrence.id}
                          />
                          <input
                            type="hidden"
                            name="returnPath"
                            value={returnPath}
                          />
                          <input
                            type="hidden"
                            name="month"
                            value={selectedMonth}
                          />
                          <DeleteSubmitButton />
                        </form>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
