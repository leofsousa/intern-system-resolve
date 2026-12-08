import Link from "next/link";
import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { requireAuthOrRedirect } from "@/lib/auth";

export const instant = false;

const summaryCards = [
  {
    label: "Minhas ocorrências",
    value: "0",
    detail: "Nenhuma ocorrência registrada",
    tone: "blue",
  },
  {
    label: "Em atendimento",
    value: "0",
    detail: "Nenhuma ocorrência em andamento",
    tone: "amber",
  },
  {
    label: "Resolvidas",
    value: "0",
    detail: "Aguardando os primeiros registros",
    tone: "emerald",
  },
];

export default async function Home() {
  await connection();
  await requireAuthOrRedirect();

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
                Este painel será o ponto de partida para registrar, acompanhar
                e colaborar na resolução das demandas do setor operacional.
              </p>
            </div>
            <Link
              href="/occurrences/new"
              className="rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-400"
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

        <section className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-blue-50 text-xl text-blue-600 dark:bg-blue-950/50 dark:text-blue-300">
            +
          </div>
          <h3 className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
            Nenhuma atividade por enquanto
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
            As ocorrências, indicadores e atividades recentes aparecerão aqui
            quando o fluxo de autenticação e persistência estiver conectado.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
