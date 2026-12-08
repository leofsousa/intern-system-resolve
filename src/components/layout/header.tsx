import type { Person, UserRole } from "@/types/domain";

import { ThemeToggle } from "./theme-toggle";

type HeaderUser = Pick<Person, "name" | "email" | "role"> | null;

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "U";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header({
  user = null,
  effectiveRole,
  pageTitle = "Visão geral",
}: {
  user?: HeaderUser;
  effectiveRole?: UserRole;
  pageTitle?: string;
}) {
  const isRealAdmin = user?.role === "admin";
  const isEffectiveAdmin = (effectiveRole ?? user?.role) === "admin";
  const roleLabel = isRealAdmin
    ? "Administrador"
    : isEffectiveAdmin
      ? "Admin (temporário)"
      : "Usuário";

  return (
    <header className="flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900 md:px-8">
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Área de trabalho
        </p>
        <h1 className="truncate text-lg font-semibold text-slate-950 dark:text-white">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {user ? (
          <span
            className={`hidden rounded-full px-3 py-1.5 text-xs font-medium sm:inline-flex ${
              isEffectiveAdmin
                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {roleLabel}
          </span>
        ) : (
          <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 sm:inline-flex">
            Ambiente de desenvolvimento
          </span>
        )}
        <ThemeToggle />
        {user ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div
                title={`${user.name} (${user.email})`}
                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white dark:bg-blue-600"
              >
                {getInitials(user.name)}
              </div>
              <div className="hidden min-w-0 md:block">
                <p className="max-w-40 truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                  {user.name}
                </p>
                <p className="max-w-40 truncate text-xs text-slate-500 dark:text-slate-400">
                  {user.email}
                </p>
              </div>
            </div>
            <form action="/api/auth/logout" method="post">
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Sair
              </button>
            </form>
          </div>
        ) : (
          <div className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
            ?
          </div>
        )}
      </div>
    </header>
  );
}
