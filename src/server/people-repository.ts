import { ID, Models, Query, TablesDB } from "node-appwrite";

import { createAppwriteServerClient } from "@/lib/appwrite/server";
import type { Person, UserRole } from "@/types/domain";

const databaseId = "intern-system";
const tableId = "people";

type PersonRow = Models.Row & {
  data: Omit<Person, "id">;
};

function getTablesDb() {
  return new TablesDB(createAppwriteServerClient());
}

function toPerson(row: PersonRow): Person {
  return {
    ...row.data,
    id: row.$id,
  };
}

export async function getPersonByUserId(userId: string) {
  const response = await getTablesDb().listRows({
    databaseId,
    tableId,
    queries: [Query.equal("userId", [userId]), Query.limit(1)],
  });

  const row = response.rows[0];
  return row ? toPerson(row as unknown as PersonRow) : null;
}

export async function listPeople() {
  const response = await getTablesDb().listRows({
    databaseId,
    tableId,
    queries: [Query.orderAsc("name")],
  });

  return response.rows.map((row) => toPerson(row as unknown as PersonRow));
}

export async function createPerson(input: Omit<Person, "id">) {
  const response = await getTablesDb().createRow({
    databaseId,
    tableId,
    rowId: ID.unique(),
    data: input,
  });

  return toPerson(response as unknown as PersonRow);
}

export async function ensurePersonForUser(input: {
  userId: string;
  name: string;
  email: string;
}) {
  const existingPerson = await getPersonByUserId(input.userId);
  if (existingPerson) {
    return existingPerson;
  }

  const initialAdminEmail = process.env.APPWRITE_INITIAL_ADMIN_EMAIL
    ?.trim()
    .toLowerCase();
  const now = new Date().toISOString();

  return createPerson({
    ...input,
    role:
      initialAdminEmail && input.email.toLowerCase() === initialAdminEmail
        ? "admin"
        : "user",
    active: true,
    createdAt: now,
    updatedAt: now,
  });
}

export async function updatePersonRole(id: string, role: UserRole) {
  const response = await getTablesDb().updateRow({
    databaseId,
    tableId,
    rowId: id,
    data: {
      role,
      updatedAt: new Date().toISOString(),
    },
  });

  return toPerson(response as unknown as PersonRow);
}
