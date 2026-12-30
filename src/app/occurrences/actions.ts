"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin, requireAuth } from "@/lib/auth";
import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  createOccurrence,
  deleteOccurrence,
} from "@/server/occurrences-repository";
import {
  occurrenceCategories,
  occurrencePriorities,
  occurrenceStatuses,
  type OccurrenceCategory,
  type OccurrencePriority,
  type OccurrenceStatus,
  type Occurrence,
} from "@/types/domain";

const tableName = "occurrences";

export type OccurrenceRow = {
  id: string;
  title: string;
  category: OccurrenceCategory;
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
  resolved_by?: string;  // ID of the user who resolved the occurrence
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
    resolved_by: row.resolved_by ?? null,
  };
}

function buildOccurrencesRedirectUrl(
  basePath: "/occurrences" | "/occurrences/people",
  params: { status: string; month?: string },
) {
  const search = new URLSearchParams({ status: params.status });
  if (params.month && /^\d{4}-\d{2}$/.test(params.month)) {
    search.set("month", params.month);
  }
  return `${basePath}?${search.toString()}`;
}

function redirectToOccurrences(
  status: string,
  basePath: "/occurrences" | "/occurrences/people" = "/occurrences",
  month?: string,
): never {
  redirect(buildOccurrencesRedirectUrl(basePath, { status, month }));
}

function redirectToNewOccurrence(status: string): never {
  redirect(`/occurrences/new?${new URLSearchParams({ status }).toString()}`);
}

function readOccurrenceFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const priority = String(formData.get("priority") ?? "medium");
  const status = formData.get("alreadyResolved") === "true" ? "resolved" : "open";
  const equipmentId =
    String(formData.get("equipmentId") ?? "").trim() || null;
  const location = String(formData.get("location") ?? "").trim() || null;

  if (title.length < 2 || title.length > 128 || !description) {
    throw new Error("invalid_data");
  }

  if (location && location.length > 128) {
    throw new Error("invalid_data");
  }

  if (!occurrenceCategories.includes(category as OccurrenceCategory)) {
    throw new Error("invalid_data");
  }

  if (!occurrencePriorities.includes(priority as OccurrencePriority)) {
    throw new Error("invalid_data");
  }

  return {
    title,
    category: category as OccurrenceCategory,
    description,
    priority: priority as OccurrencePriority,
    status: status as OccurrenceStatus,
    equipmentId,
    location,
  };
}

export async function createOccurrenceAction(formData: FormData) {
  const authContext = await requireAuth();

  let fields: ReturnType<typeof readOccurrenceFields>;
  try {
    fields = readOccurrenceFields(formData);
  } catch {
    redirectToNewOccurrence("invalid_data");
  }

  const createdById = authContext?.person.id ?? "local-dev";
  const isAdmin = authContext
    ? !isAdminRoleEnforced() || authContext.person.role === "admin"
    : !isAuthRequired();

  try {
    await createOccurrence({ ...fields, createdById });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Erro ao criar ocorrência:", error);
    }
    redirectToNewOccurrence("operation_failed");
  }

  revalidatePath("/");
  revalidatePath("/occurrences");
  revalidatePath("/occurrences/people");

  if (fields.category === "people") {
    if (isAdmin) {
      redirectToOccurrences("created", "/occurrences/people");
    }
    redirectToOccurrences("created_restricted", "/occurrences");
  }

  redirectToOccurrences("created", "/occurrences");
}

export async function updateOccurrenceStatusAction(formData: FormData) {
  const authContext = await requireAdmin();
  if (!authContext) {
    throw new Error("UNAUTHORIZED");
  }

  const occurrenceId = String(formData.get("occurrenceId") ?? "").trim();
  const status = String(formData.get("status") ?? "");
  const returnPath =
    formData.get("returnPath") === "/occurrences/people"
      ? "/occurrences/people"
      : "/occurrences";
  const month = String(formData.get("month") ?? "").trim() || undefined;

  if (
    !occurrenceId ||
    !occurrenceStatuses.includes(status as OccurrenceStatus)
  ) {
    redirectToOccurrences("invalid_data", returnPath, month);
  }

  const nextStatus = status as OccurrenceStatus;

  try {
    await updateOccurrence(occurrenceId, {
      status: nextStatus,
      resolvedAt: nextStatus === "resolved" ? new Date().toISOString() : null,
      resolved_by: nextStatus === "resolved" ? authContext.person.id : undefined,
    });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Erro ao atualizar ocorrência:", error);
    }
    redirectToOccurrences("operation_failed", returnPath, month);
  }

  revalidatePath("/");
  revalidatePath("/occurrences");
  revalidatePath("/occurrences/people");
  redirectToOccurrences("updated", returnPath, month);
}

export async function setResolvedBy(occurrenceId: string, userId: string) {
  const now = new Date().toISOString();
  await updateOccurrence(occurrenceId, {
    status: "resolved",
    resolvedAt: now,
    resolved_by: userId,
  });
}

export async function deleteOccurrenceAction(formData: FormData) {
  await requireAdmin();

  const occurrenceId = String(formData.get("occurrenceId") ?? "").trim();
  const returnPath =
    formData.get("returnPath") === "/occurrences/people"
      ? "/occurrences/people"
      : "/occurrences";
  const month = String(formData.get("month") ?? "").trim() || undefined;

  if (!occurrenceId) {
    redirectToOccurrences("invalid_data", returnPath, month);
  }

  try {
    await deleteOccurrence(occurrenceId);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.error("Erro ao excluir ocorrência:", error);
    }
    redirectToOccurrences("operation_failed", returnPath, month);
  }

  revalidatePath("/");
  revalidatePath("/occurrences");
  revalidatePath("/occurrences/people");
  redirectToOccurrences("deleted", returnPath, month);
}

/* UpdateOccurrenceInput type extended */
export type UpdateOccurrenceInput = Partial<{
  title: string;
  description: string;
  location: string | null;
  assignedToId: string | null;
  priority: OccurrencePriority;
  status: OccurrenceStatus;
  resolvedAt: string | null;
  resolved_by?: string | null;
}>;

/* UpdateOccurrence function updated to accept resolved_by */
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
  if (input.resolved_by !== undefined) updatePayload.resolved_by = input.resolved_by;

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