"use client";

import { useEffect, useState } from "react";

import type { Person } from "@/types/domain";

import {
  createPersonAccessAction,
  updatePersonAccessAction,
} from "./actions";

export type PeopleListItem = Pick<
  Person,
  "id" | "name" | "email" | "role" | "active"
>;

type Feedback = {
  tone: "success" | "error";
  text: string;
};

type PeopleClientProps = {
  people: PeopleListItem[];
  feedback?: Feedback;
};

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950";

function AdminSwitch({ person }: { person: PeopleListItem }) {
  const isAdmin = person.role === "admin";

  return (
    <form action={updatePersonAccessAction}>
      <input type="hidden" name="personId" value={person.id} />
      <input type="hidden" name="name" value={person.name} />
      <input type="hidden" name="email" value={person.email} />
      <input type="hidden" name="active" value={String(person.active)} />
      <button
        type="submit"
        name="admin"
        value={String(!isAdmin)}
        aria-pressed={isAdmin}
        aria-label={`${isAdmin ? "Remover" : "Conceder"} cargo de administrador para ${person.name}`}
        className="group inline-flex items-center gap-3 rounded-full p-1 outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
      >
        <span
          className={`relative h-6 w-11 rounded-full transition-colors ${
            isAdmin ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`absolute top-1 size-4 rounded-full bg-white shadow-sm transition-transform ${
              isAdmin ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </span>
        <span
          className={`text-sm font-medium ${
            isAdmin
              ? "text-blue-700 dark:text-blue-300"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {isAdmin ? "Admin" : "Usuário"}
        </span>
      </button>
    </form>
  );
}

export function PeopleClient({ people, feedback }: PeopleClientProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    if (!isCreateOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsCreateOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isCreateOpen]);

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Administração
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Colaboradores
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Gerencie os acessos e defina quais colaboradores podem administrar o sistema.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          Novo usuário
        </button>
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

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold">Usuários cadastrados</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {people.length} {people.length === 1 ? "usuário" : "usuários"}.
            </p>
          </div>
          <span className="hidden text-xs font-medium uppercase tracking-wide text-slate-400 sm:block dark:text-slate-500">
            Cargo
          </span>
        </div>

        {people.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-base font-semibold">Nenhum usuário cadastrado</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Use o botão acima para criar o primeiro acesso.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {people.map((person) => (
              <div
                key={person.id}
                className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{person.name}</p>
                  <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                    {person.email}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      person.active
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {person.active ? "Ativo" : "Bloqueado"}
                  </span>
                  <AdminSwitch person={person} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-5 py-8"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsCreateOpen(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-user-title"
            className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                  Novo acesso
                </p>
                <h2 id="create-user-title" className="mt-1 text-xl font-semibold">
                  Cadastrar usuário
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  A senha será armazenada pelo Appwrite Auth e não será exibida na lista.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                aria-label="Fechar cadastro de usuário"
                className="rounded-lg p-2 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                ×
              </button>
            </div>

            <form action={createPersonAccessAction} className="mt-6 space-y-5">
              <div>
                <label htmlFor="new-name" className="mb-2 block text-sm font-medium">
                  Nome completo
                </label>
                <input
                  id="new-name"
                  name="name"
                  required
                  maxLength={128}
                  autoComplete="name"
                  className={inputClassName}
                />
              </div>
              <div>
                <label htmlFor="new-email" className="mb-2 block text-sm font-medium">
                  E-mail
                </label>
                <input
                  id="new-email"
                  name="email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  className={inputClassName}
                />
              </div>
              <div>
                <label htmlFor="new-password" className="mb-2 block text-sm font-medium">
                  Senha inicial
                </label>
                <input
                  id="new-password"
                  name="password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className={inputClassName}
                />
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Mínimo de 8 caracteres.
                </p>
              </div>
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
                <input
                  name="admin"
                  type="checkbox"
                  value="true"
                  className="size-4 accent-blue-600"
                />
                <span>
                  <span className="block font-medium">Administrador</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Pode gerenciar os acessos dos colaboradores.
                  </span>
                </span>
              </label>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Criar usuário
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
