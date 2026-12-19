"use server";

import { redirect } from "next/navigation";

import { getCurrentAuthContext, requireAuth } from "@/lib/auth";
import { createOccurrence } from "@/server/occurrences-repository";
import type { OccurrenceCategory, OccurrencePriority } from "@/types/domain";

function redirectToOccurrences(status: string): never {
  redirect(`/occurrences?${new URLSearchParams({ status }).toString()}`);
}

function redirectToNewOccurrence(status: string): never {
  redirect(`/occurrences/new?${new URLSearchParams({ status }).toString()}`);
}

function readOccurrenceFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const priority = String(formData.get("priority") ?? "medium");
  const equipmentId =
    String(formData.get("equipmentId") ?? "").trim() || null;

  if (!title || !category || !description) {
    throw new Error("invalid_data");
  }

  if (category !== "people" && category !== "equipment") {
    throw new Error("invalid_data");
  }

  if (priority !== "low" && priority !== "medium" && priority !== "high" && priority !== "critical") {
    throw new Error("invalid_data");
  }

  return {
    title,
    category: category as OccurrenceCategory,
    description,
    priority: priority as OccurrencePriority,
    equipmentId,
  };
}

export async function createOccurrenceAction(formData: FormData) {
  await requireAuth();

  let fields: ReturnType<typeof readOccurrenceFields>;
  try {
    fields = readOccurrenceFields(formData);
  } catch {
    redirectToNewOccurrence("invalid_data");
  }

  const authContext = await getCurrentAuthContext();
  const createdById = authContext?.person.id ?? "local-dev";

  try {
    await createOccurrence({ ...fields, createdById });
  } catch {
    redirectToNewOccurrence("operation_failed");
  }

  redirectToOccurrences("created");
}
