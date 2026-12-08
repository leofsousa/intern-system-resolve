import { AppShell } from "@/components/layout/app-shell";

export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <AppShell pageTitle={title}>
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center">
        <section className="w-full rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="text-sm font-medium text-blue-600">Em construção</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
