import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  Occurrence,
  OccurrencePriority,
  OccurrenceStatus,
} from "@/types/domain";

const tableName = "occurrences";

export type CreateOccurrenceInput = {
  title: string;
  category: Occurrence["category"];
  description: string;
  equipmentId?: string | null;
  location?: string | null;
  createdById: string;
  priority: OccurrencePriority;
  status?: OccurrenceStatus;
};

export type UpdateOccurrenceInput = Partial<{
  title: string;
  description: string;
  location: string | null;
  assignedToId: string | null;
  priority: OccurrencePriority;
  status: OccurrenceStatus;
  resolvedAt: string | null;
}>;

type OccurrenceRow = {
  id: string;
  title: string;
  category: Occurrence["category"];
  description: string;
  equipment_id: string | null;
  location: string | null;
  sector: string;
  created_by_id: string;
  assigned_to_id: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  priority: OccurrencePriority;
  status: OccurrenceStatus;
};

function toOccurrence(row: OccurrenceRow): Occurrence {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    equipmentId: row.equipment_id ?? null,
    location: row.location ?? null,
    sector: row.sector ?? "operational",
    createdById: row.created_by_id,
    assignedToId: row.assigned_to_id ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    resolvedAt: row.resolved_at ?? null,
    priority: row.priority,
    status: row.status,
  };
}

function monthRange(year: number, month: number) {
  return {
    start: new Date(Date.UTC(year, month - 1, 1)).toISOString(),
    end: new Date(Date.UTC(year, month, 1)).toISOString(),
  };
}

export async function listOccurrences() {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data as OccurrenceRow[]).map(toOccurrence);
}

export async function listOccurrencesByMonth(year: number, month: number) {
  const { start, end } = monthRange(year, month);

  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .gte("created_at", start)
    .lt("created_at", end)
    .order("created_at", { ascending: false });

  if (error) {
    throw error;
  }

  return (data as OccurrenceRow[]).map(toOccurrence);
}

export async function getOccurrence(id: string) {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return toOccurrence(data as OccurrenceRow);
}

export async function createOccurrence(input: CreateOccurrenceInput) {
  const now = new Date().toISOString();
  const status: OccurrenceStatus = input.status ?? "open";

  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .insert({
      title: input.title,
      category: input.category,
      description: input.description,
      equipment_id: input.equipmentId ?? null,
      location: input.location ?? null,
      sector: "operational",
      created_by_id: input.createdById,
      assigned_to_id: null,
      created_at: now,
      updated_at: now,
      resolved_at: status === "resolved" ? now : null,
      priority: input.priority,
      status,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toOccurrence(data as OccurrenceRow);
}

export async function updateOccurrence(
  id: string,
  input: UpdateOccurrenceInput,
) {
  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.title !== undefined) updatePayload.title = input.title;
  if (input.description !== undefined)
    updatePayload.description = input.description;
  if (input.location !== undefined) updatePayload.location = input.location;
  if (input.assignedToId !== undefined)
    updatePayload.assigned_to_id = input.assignedToId;
  if (input.priority !== undefined) updatePayload.priority = input.priority;
  if (input.status !== undefined) updatePayload.status = input.status;
  if (input.resolvedAt !== undefined)
    updatePayload.resolved_at = input.resolvedAt;

  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toOccurrence(data as OccurrenceRow);
}

export async function deleteOccurrence(id: string) {
  const { error } = await createSupabaseAdminClient()
    .from(tableName)
    .delete()
    .eq("id", id);

  if (error) {
    throw error;
  }
}
