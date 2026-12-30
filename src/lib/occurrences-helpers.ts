import type {
  Occurrence,
  OccurrenceCategory,
  OccurrencePriority,
  OccurrenceStatus,
} from "@/types/domain";

export type OccurrenceListItem = Pick<
  Occurrence,
  | "id"
  | "title"
  | "category"
  | "description"
  | "location"
  | "priority"
  | "status"
  | "createdAt"
  | "resolvedAt"
> & {
  createdByName?: string;
  createdByEmail?: string;
};

export const categoryLabels: Record<OccurrenceCategory, string> = {
  people: "Pessoas",
  equipment: "Equipamentos",
  horarios: "Horários",
};

export const categoryClasses: Record<OccurrenceCategory, string> = {
  people:
    "bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300",
  equipment:
    "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  horarios:
    "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300",
};

export const priorityLabels: Record<OccurrencePriority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
  critical: "Crítica",
};

export const priorityClasses: Record<OccurrencePriority, string> = {
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  medium: "bg-blue-50 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
  high: "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  critical: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
};

export const statusLabels: Record<OccurrenceStatus, string> = {
  open: "Em aberto",
  in_progress: "Em andamento",
  resolved: "Resolvido",
  cancelled: "Cancelado",
};

export const statusClasses: Record<OccurrenceStatus, string> = {
  open: "bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400",
  in_progress:
    "bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
  resolved:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
  cancelled:
    "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

export function getCurrentMonthValue() {
  return new Date().toISOString().slice(0, 7);
}

export function resolveSelectedMonth(month?: string) {
  if (month && /^\d{4}-\d{2}$/.test(month)) {
    const [, monthNumber] = month.split("-").map(Number);
    if (monthNumber >= 1 && monthNumber <= 12) {
      return month;
    }
  }

  return getCurrentMonthValue();
}

export function formatMonthLabel(month: string) {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString(
    "pt-BR",
    { month: "long", year: "numeric", timeZone: "UTC" },
  );
}

export function formatDate(value: string | null | undefined) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString("pt-BR");
}

export function toOccurrenceListItem(
  occurrence: Occurrence,
  author?: { name: string; email: string } | null,
): OccurrenceListItem {
  return {
    id: occurrence.id,
    title: occurrence.title,
    category: occurrence.category,
    description: occurrence.description,
    location: occurrence.location ?? null,
    priority: occurrence.priority,
    status: occurrence.status,
    createdAt: occurrence.createdAt,
    resolvedAt: occurrence.resolvedAt,
    ...(author
      ? { createdByName: author.name, createdByEmail: author.email }
      : {}),
  };
}

export const occurrenceStatusMessages: Record<
  string,
  { tone: "success" | "error"; text: string }
> = {
  created: { tone: "success", text: "Ocorrência criada com sucesso." },
  created_restricted: {
    tone: "success",
    text: "Ocorrência registrada com sucesso. Ocorrências da categoria Pessoas ficam visíveis apenas para administradores.",
  },
  updated: {
    tone: "success",
    text: "Status da ocorrência atualizado com sucesso.",
  },
  deleted: {
    tone: "success",
    text: "Ocorrência excluída com sucesso.",
  },
  invalid_data: {
    tone: "error",
    text: "Revise os dados informados. Todos os campos obrigatórios devem ser preenchidos.",
  },
  operation_failed: {
    tone: "error",
    text: "Não foi possível concluir a operação. Tente novamente.",
  },
};
