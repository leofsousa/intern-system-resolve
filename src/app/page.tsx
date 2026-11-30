export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 font-sans dark:bg-zinc-950">
      <section className="w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <p className="mb-3 text-sm font-medium text-blue-600 dark:text-blue-400">
          Sistema interno · Fundação do projeto
        </p>
        <h1 className="mb-4 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-white">
          Intern System Resolve
        </h1>
        <p className="mb-8 leading-7 text-zinc-600 dark:text-zinc-300">
          O projeto Next.js está pronto para evoluir a partir do backlog da empresa.
        </p>
        <div className="rounded-xl bg-zinc-100 p-4 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          Cole suas referências no arquivo <code className="font-semibold">BACKLOG.md</code>.
        </div>
      </section>
    </main>
  );
}
