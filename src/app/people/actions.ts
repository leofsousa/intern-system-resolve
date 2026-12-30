"use server";

import { AppwriteException } from "node-appwrite";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import {
  createPersonAccess,
  deletePersonAccess,
  getPersonById,
  listPeople,
  updatePerson,
} from "@/server/people-repository";
import type { UserRole } from "@/types/domain";

function redirectToPeople(status: string): never {
  redirect(`/people?${new URLSearchParams({ status }).toString()}`);
}

function getErrorStatus(error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error("Erro na ação de colaboradores:", error);
  }

  if (error instanceof AppwriteException) {
    if (error.code === 409) {
      return "email_exists";
    }

    if (
      error.type === "general_unauthorized_scope" ||
      error.type === "missing_scope"
    ) {
      return "missing_scope";
    }

    if (
      error.type === "user_password_mismatch" ||
      error.type === "password_recently_used" ||
      error.type === "password_personal_data" ||
      (error.code === 400 && error.message.toLowerCase().includes("password"))
    ) {
      return "invalid_password";
    }

    return "operation_failed";
  }

  return "operation_failed";
}

function readAccountFields(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2 || name.length > 128) {
    throw new Error("invalid_name");
  }

  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    throw new Error("invalid_email");
  }

  if (password && password.length < 8) {
    throw new Error("invalid_password");
  }

  return { name, email, password };
}

export async function createPersonAccessAction(formData: FormData) {
  await requireAdmin();

  let fields: ReturnType<typeof readAccountFields>;
  try {
    fields = readAccountFields(formData);
  } catch {
    redirectToPeople("invalid_data");
  }

  const role: UserRole = formData.get("admin") === "true" ? "admin" : "user";

  try {
    await createPersonAccess({ ...fields, role });
  } catch (error) {
    redirectToPeople(getErrorStatus(error));
  }

  revalidatePath("/people");
  redirectToPeople("created");
}

export async function updatePersonAccessAction(formData: FormData) {
  await requireAdmin();

  const personId = String(formData.get("personId") ?? "");
  if (!personId) {
    redirectToPeople("invalid_data");
  }

  let fields: ReturnType<typeof readAccountFields>;
  try {
    fields = readAccountFields(formData);
  } catch {
    redirectToPeople("invalid_data");
  }

  const role: UserRole = formData.get("admin") === "true" ? "admin" : "user";
  const active = formData.get("active") === "true";

  let currentPerson;
  try {
    currentPerson = await getPersonById(personId);
  } catch (error) {
    redirectToPeople(getErrorStatus(error));
  }

  const isRemovingActiveAdmin =
    currentPerson.active &&
    currentPerson.role === "admin" &&
    (!active || role !== "admin");

  if (isRemovingActiveAdmin) {
    const activeAdminCount = (await listPeople()).filter(
      (person) => person.active && person.role === "admin",
    ).length;

    if (activeAdminCount <= 1) {
      redirectToPeople("last_admin");
    }
  }

  try {
    await updatePerson(personId, {
      ...fields,
      role,
      active,
    });
  } catch (error) {
    redirectToPeople(getErrorStatus(error));
  }

  revalidatePath("/people");
  redirectToPeople("updated");
}

export async function deletePersonAccessAction(formData: FormData) {
  const authContext = await requireAdmin();

  const personId = String(formData.get("personId") ?? "");
  if (!personId) {
    redirectToPeople("invalid_data");
  }

  if (authContext && authContext.person.id === personId) {
    redirectToPeople("cannot_delete_self");
  }

  let currentPerson;
  try {
    currentPerson = await getPersonById(personId);
  } catch (error) {
    redirectToPeople(getErrorStatus(error));
  }

  if (currentPerson.active && currentPerson.role === "admin") {
    const activeAdminCount = (await listPeople()).filter(
      (person) => person.active && person.role === "admin",
    ).length;

    if (activeAdminCount <= 1) {
      redirectToPeople("last_admin");
    }
  }

  try {
    await deletePersonAccess(personId);
  } catch (error) {
    redirectToPeople(getErrorStatus(error));
  }

  revalidatePath("/people");
  redirectToPeople("deleted");
}