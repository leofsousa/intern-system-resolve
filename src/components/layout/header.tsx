import { ThemeToggle } from "./theme-toggle";

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900 md:px-8">
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
          Área de trabalho
        </p>
        <h1 className="text-lg font-semibold text-slate-950 dark:text-white">Visão geral</h1>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 sm:inline-flex">
          Ambiente de desenvolvimento
        </span>
        <ThemeToggle />
        <div className="flex size-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
          ?
        </div>
      </div>
    </header>
  );
}
