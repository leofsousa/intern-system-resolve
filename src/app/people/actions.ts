"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "@/lib/auth";
import { updatePersonRole } from "@/server/people-repository";
import { userRoles, type UserRole } from "@/types/domain";

export async function changePersonRole(formData: FormData) {
  await requireAdmin();

  const personId = String(formData.get("personId") ?? "");
  const role = String(formData.get("role") ?? "") as UserRole;

  if (!personId || !userRoles.includes(role)) {
    throw new Error("Dados de cargo inválidos.");
  }

  await updatePersonRole(personId, role);
  revalidatePath("/people");
}
