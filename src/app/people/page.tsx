import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/lib/auth";
import { listPeople } from "@/server/people-repository";

import { changePersonRole } from "./actions";

export const instant = false;

export default async function PeoplePage() {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      redirect("/login");
    }
    redirect("/");
  }

  const people = await listPeople();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-5xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Administração
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Colaboradores
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Defina quem possui acesso administrativo ao sistema.
          </p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {people.length === 0 ? (
            <div className="p-8 text-center">
              <h2 className="text-base font-semibold">Nenhum colaborador</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Os usuários aparecerão aqui após o primeiro login.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {people.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-medium">{person.name}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {person.email}
                    </p>
                  </div>

                  <form
                    action={changePersonRole}
                    className="flex items-center gap-3"
                  >
                    <input type="hidden" name="personId" value={person.id} />
                    <label
                      htmlFor={`role-${person.id}`}
                      className="text-sm text-slate-500 dark:text-slate-400"
                    >
                      Cargo
                    </label>
                    <select
                      id={`role-${person.id}`}
                      name="role"
                      defaultValue={person.role}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                    >
                      <option value="user">Usuário</option>
                      <option value="admin">Administrador</option>
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                    >
                      Salvar
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
