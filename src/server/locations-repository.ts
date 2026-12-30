import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Location } from "@/types/domain";

const tableName = "locations";

type LocationRow = {
  id: string;
  name: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type UpdateLocationInput = Partial<Pick<Location, "name" | "active">>;

function toLocation(row: LocationRow): Location {
  return {
    id: row.id,
    name: row.name,
    active: row.active ?? true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function isLocationsTableMissingError(error: unknown) {
  if (!error || typeof error !== "object") {
    return false;
  }

  const code = "code" in error ? String(error.code ?? "") : "";
  return code === "PGRST205" || code === "42P01";
}

export async function listLocations() {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    if (isLocationsTableMissingError(error)) {
      return [];
    }
    throw error;
  }

  return (data as LocationRow[]).map(toLocation);
}

export async function listActiveLocations() {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .eq("active", true)
    .order("name", { ascending: true });

  if (error) {
    if (isLocationsTableMissingError(error)) {
      return [];
    }
    throw error;
  }

  return (data as LocationRow[]).map(toLocation);
}

export async function createLocation(name: string) {
  const now = new Date().toISOString();
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .insert({
      name,
      active: true,
      created_at: now,
      updated_at: now,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toLocation(data as LocationRow);
}

export async function updateLocation(id: string, input: UpdateLocationInput) {
  const updatePayload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.name !== undefined) updatePayload.name = input.name;
  if (input.active !== undefined) updatePayload.active = input.active;

  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .update(updatePayload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toLocation(data as LocationRow);
}

export async function deleteLocation(id: string) {
  const { error } = await createSupabaseAdminClient()
    .from(tableName)
    .delete()
    .eq("id", id);

  if (error) {
    throw error;
  }
}
