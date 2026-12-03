"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";

type FormErrors = Partial<
  Record<"title" | "category" | "description" | "equipment", string>
>;

export default function NewOccurrencePage() {
  const [category, setCategory] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
    setFiles(Array.from(event.target.files ?? []));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const nextErrors: FormErrors = {};
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const equipment = String(formData.get("equipment") ?? "").trim();

    if (!title) nextErrors.title = "Informe um título.";
    if (!category) nextErrors.category = "Selecione uma categoria.";
    if (!description) nextErrors.description = "Descreva a ocorrência.";
    if (category === "equipment" && !equipment) {
      nextErrors.equipment = "Selecione o equipamento relacionado.";
    }

    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/"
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
          <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
            Persistência após autenticação
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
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
                className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-950 dark:focus:ring-blue-950 ${
                  errors.title
                    ? "border-red-400"
                    : "border-slate-300 dark:border-slate-700"
                }`}
              />
              {errors.title && (
                <p className="mt-1.5 text-xs text-red-600">{errors.title}</p>
              )}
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
                  value={category}
                  onChange={(event) => {
                    setCategory(event.target.value);
                    setErrors((current) => ({ ...current, category: undefined }));
                  }}
                  className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-950 dark:focus:ring-blue-950 ${
                    errors.category
                      ? "border-red-400"
                      : "border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <option value="">Selecione uma categoria</option>
                  <option value="people">Pessoas</option>
                  <option value="equipment">Equipamentos</option>
                </select>
                {errors.category && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.category}</p>
                )}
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950"
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="critical">Crítica</option>
                </select>
              </div>
            </div>

            {category === "equipment" && (
              <div>
                <label
                  htmlFor="equipment"
                  className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Equipamento relacionado
                </label>
                <select
                  id="equipment"
                  name="equipment"
                  defaultValue=""
                  className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-950 dark:focus:ring-blue-950 ${
                    errors.equipment
                      ? "border-red-400"
                      : "border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <option value="">Nenhum equipamento cadastrado</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  A lista será carregada após o cadastro de equipamentos.
                </p>
                {errors.equipment && (
                  <p className="mt-1.5 text-xs text-red-600">{errors.equipment}</p>
                )}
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
                placeholder="Descreva o problema, o contexto e qualquer informação importante..."
                className={`w-full resize-y rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:bg-slate-950 dark:focus:ring-blue-950 ${
                  errors.description
                    ? "border-red-400"
                    : "border-slate-300 dark:border-slate-700"
                }`}
              />
              {errors.description && (
                <p className="mt-1.5 text-xs text-red-600">{errors.description}</p>
              )}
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
                onChange={handleFilesChange}
                className="block w-full rounded-lg border border-slate-300 bg-white text-sm text-slate-500 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:file:bg-slate-800 dark:file:text-slate-200"
              />
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                PNG, JPG ou WEBP. O upload será conectado ao Storage do Appwrite.
              </p>
              {files.length > 0 && (
                <p className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {files.length} arquivo(s) selecionado(s)
                </p>
              )}
            </div>
          </div>

          {submitted && (
            <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
              Formulário validado. O envio será conectado ao usuário autenticado
              na próxima etapa.
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row dark:border-slate-800">
            <Link
              href="/"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            >
              Validar ocorrência
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
