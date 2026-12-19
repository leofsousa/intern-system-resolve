"use client";

import Link from "next/link";
import { ChangeEvent, useState } from "react";

import { occurrenceCategories, occurrencePriorities } from "@/types/domain";

import { createOccurrenceAction } from "../actions";

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950";

export function NewOccurrenceClient() {
  const [category, setCategory] = useState("");

  function handleCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    setCategory(event.target.value);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/occurrences"
              className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              ← Voltar para a visão geral
            </Link>
            <p className="mt-6 text-sm font-medium text-blue-600 dark:text-blue-400">
              Nova ocorrência
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              Registrar uma ocorrência
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
              Informe os detalhes da demanda para que ela possa ser
              acompanhada e resolvida pelo setor responsável.
            </p>
          </div>
          <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
            Salvamento no banco de dados
          </span>
        </div>

        <form
          action={createOccurrenceAction}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-8"
        >
          <div className="grid gap-6">
            <div>
              <label
                htmlFor="title"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Título
              </label>
              <input
                id="title"
                name="title"
                type="text"
                placeholder="Ex.: Computador não inicia"
                required
                minLength={2}
                maxLength={128}
                autoComplete="off"
                className={inputClassName}
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label
                  htmlFor="category"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Categoria
                </label>
                <select
                  id="category"
                  name="category"
                  required
                  value={category}
                  onChange={handleCategoryChange}
                  className={inputClassName}
                >
                  <option value="">Selecione uma categoria</option>
                  {occurrenceCategories.map((value) => (
                    <option key={value} value={value}>
                      {value === "people" ? "Pessoas" : "Equipamentos"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="priority"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Prioridade
                </label>
                <select
                  id="priority"
                  name="priority"
                  defaultValue="medium"
                  className={inputClassName}
                >
                  {occurrencePriorities.map((value) => (
                    <option key={value} value={value}>
                      {value === "low"
                        ? "Baixa"
                        : value === "medium"
                          ? "Média"
                          : value === "high"
                            ? "Alta"
                            : "Crítica"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {category === "equipment" && (
              <div>
                <label
                  htmlFor="equipmentId"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Equipamento relacionado
                </label>
                <select
                  id="equipmentId"
                  name="equipmentId"
                  required
                  className={inputClassName}
                >
                  <option value="">Nenhum equipamento cadastrado</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  A lista será carregada após o cadastro de equipamentos.
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                rows={6}
                required
                placeholder="Descreva o problema, o contexto e qualquer informação importante..."
                className={inputClassName}
              />
            </div>

            <div>
              <label
                htmlFor="attachments"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Imagens anexadas
              </label>
              <input
                id="attachments"
                name="attachments"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-500 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:file:bg-slate-800 dark:file:text-slate-200"
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                PNG, JPG ou WEBP. O upload será conectado ao Storage do Appwrite.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row dark:border-slate-800">
            <Link
              href="/occurrences"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Criar ocorrência
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
