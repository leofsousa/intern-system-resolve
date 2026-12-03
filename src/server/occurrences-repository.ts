import { ID, Models, TablesDB } from "node-appwrite";

import { createAppwriteServerClient } from "@/lib/appwrite/server";
import type {
  Occurrence,
  OccurrencePriority,
  OccurrenceStatus,
} from "@/types/domain";

const databaseId = "intern-system";
const tableId = "occurrences";

type OccurrenceRow = Models.Row & {
  data: Occurrence;
};

export type CreateOccurrenceInput = {
  title: string;
  category: Occurrence["category"];
  description: string;
  equipmentId?: string | null;
  createdById: string;
  priority: OccurrencePriority;
};

export type UpdateOccurrenceInput = Partial<{
  title: string;
  description: string;
  assignedToId: string | null;
  priority: OccurrencePriority;
  status: OccurrenceStatus;
  resolvedAt: string | null;
}>;

function getTablesDb() {
  return new TablesDB(createAppwriteServerClient());
}

function toOccurrence(row: OccurrenceRow): Occurrence {
  return {
    ...row.data,
    id: row.$id,
  };
}

export async function listOccurrences() {
  const response = await getTablesDb().listRows({
    databaseId,
    tableId,
  });

  return response.rows.map((row) =>
    toOccurrence(row as unknown as OccurrenceRow),
  );
}

export async function getOccurrence(id: string) {
  const response = await getTablesDb().getRow({
    databaseId,
    tableId,
    rowId: id,
  });

  return toOccurrence(response as unknown as OccurrenceRow);
}

export async function createOccurrence(input: CreateOccurrenceInput) {
  const now = new Date().toISOString();
  const response = await getTablesDb().createRow({
    databaseId,
    tableId,
    rowId: ID.unique(),
    data: {
      title: input.title,
      category: input.category,
      description: input.description,
      equipmentId: input.equipmentId ?? null,
      sector: "operational",
      createdById: input.createdById,
      assignedToId: null,
      createdAt: now,
      updatedAt: now,
      resolvedAt: null,
      priority: input.priority,
      status: "open",
    },
  });

  return toOccurrence(response as unknown as OccurrenceRow);
}

export async function updateOccurrence(
  id: string,
  input: UpdateOccurrenceInput,
) {
  const response = await getTablesDb().updateRow({
    databaseId,
    tableId,
    rowId: id,
    data: {
      ...input,
      updatedAt: new Date().toISOString(),
    },
  });

  return toOccurrence(response as unknown as OccurrenceRow);
}

export async function deleteOccurrence(id: string) {
  await getTablesDb().deleteRow({
    databaseId,
    tableId,
    rowId: id,
  });
}
