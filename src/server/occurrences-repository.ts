import { ID, Models, Query, TablesDB } from "node-appwrite";

import { createAppwriteServerClient } from "@/lib/appwrite/server";
import type {
  Occurrence,
  OccurrencePriority,
  OccurrenceStatus,
} from "@/types/domain";

const databaseId = "intern-system";
const tableId = "occurrences";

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

function getTablesDb() {
  return new TablesDB(createAppwriteServerClient());
}

// As tabelas do Appwrite armazenam os atributos na raiz da linha,
// não sob um objeto `data` aninhado.
type OccurrenceRow = Models.Row & Omit<Occurrence, "id">;

function toOccurrence(row: OccurrenceRow): Occurrence {
  return {
    id: row.$id,
    title: row.title,
    category: row.category,
    description: row.description,
    equipmentId: row.equipmentId ?? null,
    location: row.location ?? null,
    sector: row.sector ?? "operational",
    createdById: row.createdById,
    assignedToId: row.assignedToId ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    resolvedAt: row.resolvedAt ?? null,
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
  const response = await getTablesDb().listRows({
    databaseId,
    tableId,
  });

  return response.rows.map((row) =>
    toOccurrence(row as unknown as OccurrenceRow),
  );
}

export async function listOccurrencesByMonth(year: number, month: number) {
  const { start, end } = monthRange(year, month);

  const response = await getTablesDb().listRows({
    databaseId,
    tableId,
    queries: [
      Query.greaterThanEqual("createdAt", start),
      Query.lessThan("createdAt", end),
      Query.orderDesc("createdAt"),
    ],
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
  const status: OccurrenceStatus = input.status ?? "open";
  const response = await getTablesDb().createRow({
    databaseId,
    tableId,
    rowId: ID.unique(),
    data: {
      title: input.title,
      category: input.category,
      description: input.description,
      equipmentId: input.equipmentId ?? null,
      location: input.location ?? null,
      sector: "operational",
      createdById: input.createdById,
      assignedToId: null,
      createdAt: now,
      updatedAt: now,
      resolvedAt: status === "resolved" ? now : null,
      priority: input.priority,
      status,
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
