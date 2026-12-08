import { AppwriteException, ID, Models, Query, TablesDB, Users } from "node-appwrite";

import { createAppwriteServerClient } from "@/lib/appwrite/server";
import type { Person, UserRole } from "@/types/domain";

const databaseId = "intern-system";
const tableId = "people";

type PersonRow = Models.Row & Omit<Person, "id">;

export type CreatePersonAccessInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
};

export type UpdatePersonInput = Partial<
  Pick<Person, "name" | "email" | "role" | "active">
> & {
  password?: string;
};

function getTablesDb() {
  return new TablesDB(createAppwriteServerClient());
}

function getUsers() {
  return new Users(createAppwriteServerClient());
}

function toPerson(row: PersonRow): Person {
  return {
    id: row.$id,
    userId: row.userId,
    name: row.name,
    email: row.email,
    role: row.role,
    active: row.active,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function getPersonById(id: string) {
  const response = await getTablesDb().getRow({
    databaseId,
    tableId,
    rowId: id,
  });

  return toPerson(response as unknown as PersonRow);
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

export async function createPersonAccess(input: CreatePersonAccessInput) {
  const user = await getUsers().create({
    userId: ID.unique(),
    email: input.email,
    password: input.password,
    name: input.name,
  });

  try {
    const now = new Date().toISOString();

    return await createPerson({
      userId: user.$id,
      name: input.name,
      email: input.email,
      role: input.role,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
  } catch (error) {
    // Do not leave an Appwrite Auth user without its application profile.
    try {
      await getUsers().delete({ userId: user.$id });
    } catch {
      // Keep the original persistence error as the useful failure for the action.
    }
    throw error;
  }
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

export async function updatePerson(id: string, input: UpdatePersonInput) {
  const currentPerson = await getPersonById(id);
  const users = getUsers();

  if (input.name !== undefined && input.name !== currentPerson.name) {
    await users.updateName({ userId: currentPerson.userId, name: input.name });
  }

  if (input.email !== undefined && input.email !== currentPerson.email) {
    await users.updateEmail({
      userId: currentPerson.userId,
      email: input.email,
    });
  }

  if (input.password) {
    await users.updatePassword({
      userId: currentPerson.userId,
      password: input.password,
    });
  }

  if (input.active !== undefined && input.active !== currentPerson.active) {
    await users.updateStatus({
      userId: currentPerson.userId,
      status: input.active,
    });
  }

  const profileFields: Partial<
    Pick<Person, "name" | "email" | "role" | "active">
  > = {};
  if (input.name !== undefined) profileFields.name = input.name;
  if (input.email !== undefined) profileFields.email = input.email;
  if (input.role !== undefined) profileFields.role = input.role;
  if (input.active !== undefined) profileFields.active = input.active;

  const response = await getTablesDb().updateRow({
    databaseId,
    tableId,
    rowId: id,
    data: {
      ...profileFields,
      updatedAt: new Date().toISOString(),
    },
  });

  return toPerson(response as unknown as PersonRow);
}

export async function updatePersonRole(id: string, role: UserRole) {
  return updatePerson(id, { role });
}

export async function deletePersonAccess(id: string) {
  const currentPerson = await getPersonById(id);

  // Remove the Appwrite Auth account first so the user cannot sign in again
  // and recreate a profile row via ensurePersonForUser.
  try {
    await getUsers().delete({ userId: currentPerson.userId });
  } catch (error) {
    if (!(error instanceof AppwriteException && error.code === 404)) {
      throw error;
    }
  }

  await getTablesDb().deleteRow({
    databaseId,
    tableId,
    rowId: id,
  });
}
