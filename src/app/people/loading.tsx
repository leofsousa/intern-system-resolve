export default function PeopleLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl animate-pulse space-y-8">
      <div className="space-y-3">
        <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-9 w-64 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 max-w-2xl rounded bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="h-56 rounded-2xl bg-slate-200 dark:bg-slate-800" />
      <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}
