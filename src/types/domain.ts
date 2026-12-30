export const occurrenceCategories = ["people", "equipment", "horarios"] as const;
export type OccurrenceCategory = (typeof occurrenceCategories)[number];

export const occurrencePriorities = ["low", "medium", "high", "critical"] as const;
export type OccurrencePriority = (typeof occurrencePriorities)[number];

export const occurrenceStatuses = ["open", "in_progress", "resolved", "cancelled"] as const;
export type OccurrenceStatus = (typeof occurrenceStatuses)[number];

export interface Occurrence {
  id: string;
  title: string;
  category: OccurrenceCategory;
  description: string;
  equipmentId: string | null;
  location: string | null;
  sector: string;
  createdById: string;
  assignedToId: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  priority: OccurrencePriority;
  status: OccurrenceStatus;
  resolved_by?: string;  // ID of the user who resolved the occurrence
}