"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import {
  createLocation,
  deleteLocation,
  isLocationsTableMissingError,
  listLocations,
  updateLocation,
} from "@/server/locations-repository";

function redirectToLocations(status: string): never {
  redirect(`/locations?${new URLSearchParams({ status }).toString()}`);
}

function getErrorStatus(error: unknown) {
  if (process.env.NODE_ENV !== "production") {
    console.error("Erro na ação de locais:", error);
  }

  if (isLocationsTableMissingError(error)) {
    return "table_missing";
  }

  return "operation_failed";
}

function readLocationName(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 128) {
    throw new Error("invalid_data");
  }
  return name;
}

export async function createLocationAction(formData: FormData) {
  await requireAdmin();

  let name: string;
  try {
    name = readLocationName(formData);
  } catch {
    redirectToLocations("invalid_data");
  }

  let duplicate = false;
  try {
    const existing = await listLocations();
    duplicate = existing.some(
      (location) => location.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (!duplicate) {
      await createLocation(name);
    }
  } catch (error) {
    redirectToLocations(getErrorStatus(error));
  }

  if (duplicate) {
    redirectToLocations("name_exists");
  }

  revalidatePath("/locations");
  revalidatePath("/occurrences/new");
  redirectToLocations("created");
}

export async function updateLocationAction(formData: FormData) {
  await requireAdmin();

  const locationId = String(formData.get("locationId") ?? "").trim();
  if (!locationId) {
    redirectToLocations("invalid_data");
  }

  let name: string;
  try {
    name = readLocationName(formData);
  } catch {
    redirectToLocations("invalid_data");
  }

  const active = formData.get("active") === "true";

  let duplicate = false;
  try {
    const existing = await listLocations();
    duplicate = existing.some(
      (location) =>
        location.id !== locationId &&
        location.name.trim().toLowerCase() === name.toLowerCase(),
    );
    if (!duplicate) {
      await updateLocation(locationId, { name, active });
    }
  } catch (error) {
    redirectToLocations(getErrorStatus(error));
  }

  if (duplicate) {
    redirectToLocations("name_exists");
  }

  revalidatePath("/locations");
  revalidatePath("/occurrences/new");
  redirectToLocations("updated");
}

export async function deleteLocationAction(formData: FormData) {
  await requireAdmin();

  const locationId = String(formData.get("locationId") ?? "").trim();
  if (!locationId) {
    redirectToLocations("invalid_data");
  }

  try {
    await deleteLocation(locationId);
  } catch (error) {
    redirectToLocations(getErrorStatus(error));
  }

  revalidatePath("/locations");
  revalidatePath("/occurrences/new");
  redirectToLocations("deleted");
}
