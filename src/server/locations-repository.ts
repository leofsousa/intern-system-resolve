import { AppwriteException, ID, Models, Query, TablesDB } from "node-appwrite";

import { createAppwriteServerClient } from "@/lib/appwrite/server";
import type { Location } from "@/types/domain";

const databaseId = "intern-system";
const tableId = "locations";

type LocationRow = Models.Row & Omit<Location, "id">;

export type UpdateLocationInput = Partial<Pick<Location, "name" | "active">>;

function getTablesDb() {
  return new TablesDB(createAppwriteServerClient());
}

function toLocation(row: LocationRow): Location {
  return {
    id: row.$id,
    name: row.name,
    active: row.active ?? true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function isLocationsTableMissingError(error: unknown) {
  return (
    error instanceof AppwriteException &&
    error.code === 404 &&
    (error.type === "table_not_found" || error.type === "collection_not_found")
  );
}

export async function listLocations() {
  try {
    const response = await getTablesDb().listRows({
      databaseId,
      tableId,
      queries: [Query.orderAsc("name")],
    });

    return response.rows.map((row) =>
      toLocation(row as unknown as LocationRow),
    );
  } catch (error) {
    if (isLocationsTableMissingError(error)) {
      return [];
    }
    throw error;
  }
}

export async function listActiveLocations() {
  try {
    const response = await getTablesDb().listRows({
      databaseId,
      tableId,
      queries: [Query.equal("active", [true]), Query.orderAsc("name")],
    });

    return response.rows.map((row) =>
      toLocation(row as unknown as LocationRow),
    );
  } catch (error) {
    if (isLocationsTableMissingError(error)) {
      return [];
    }
    throw error;
  }
}

export async function createLocation(name: string) {
  const now = new Date().toISOString();
  const response = await getTablesDb().createRow({
    databaseId,
    tableId,
    rowId: ID.unique(),
    data: {
      name,
      active: true,
      createdAt: now,
      updatedAt: now,
    },
  });

  return toLocation(response as unknown as LocationRow);
}

export async function updateLocation(id: string, input: UpdateLocationInput) {
  const response = await getTablesDb().updateRow({
    databaseId,
    tableId,
    rowId: id,
    data: {
      ...input,
      updatedAt: new Date().toISOString(),
    },
  });

  return toLocation(response as unknown as LocationRow);
}

export async function deleteLocation(id: string) {
  await getTablesDb().deleteRow({
    databaseId,
    tableId,
    rowId: id,
  });
}
