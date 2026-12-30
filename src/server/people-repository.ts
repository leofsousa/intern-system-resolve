import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { Person, UserRole } from "@/types/domain";

const tableName = "people";

type PersonRow = {
  id: string;
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  created_at: string;
  updated_at: string;
};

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

function toPerson(row: PersonRow): Person {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    email: row.email,
    role: row.role,
    active: row.active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPersonById(id: string) {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    throw error;
  }

  return toPerson(data as PersonRow);
}

export async function getPersonByUserId(userId: string) {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? toPerson(data as PersonRow) : null;
}

export async function listPeople() {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  return (data as PersonRow[]).map(toPerson);
}

export async function createPerson(input: Omit<Person, "id">) {
  const { data, error } = await createSupabaseAdminClient()
    .from(tableName)
    .insert({
      user_id: input.userId,
      name: input.name,
      email: input.email,
      role: input.role,
      active: input.active,
      created_at: input.createdAt,
      updated_at: input.updatedAt,
    })
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toPerson(data as PersonRow);
}

export async function createPersonAccess(input: CreatePersonAccessInput) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { name: input.name },
  });

  if (error || !data.user) {
    throw error ?? new Error("FAILED_TO_CREATE_AUTH_USER");
  }

  try {
    const now = new Date().toISOString();

    return await createPerson({
      userId: data.user.id,
      name: input.name,
      email: input.email,
      role: input.role,
      active: true,
      createdAt: now,
      updatedAt: now,
    });
  } catch (persistError) {
    // Não deixar um usuário do Supabase Auth órfão sem o perfil em `people`.
    await supabase.auth.admin.deleteUser(data.user.id).catch(() => {});
    throw persistError;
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

  const initialAdminEmail = (
    process.env.INITIAL_ADMIN_EMAIL ??
    process.env.APPWRITE_INITIAL_ADMIN_EMAIL
  )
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
  const supabase = createSupabaseAdminClient();

  const authUpdate: {
    email?: string;
    password?: string;
    user_metadata?: { name: string };
    ban_duration?: string;
  } = {};

  if (input.name !== undefined && input.name !== currentPerson.name) {
    authUpdate.user_metadata = { name: input.name };
  }

  if (input.email !== undefined && input.email !== currentPerson.email) {
    authUpdate.email = input.email;
  }

  if (input.password) {
    authUpdate.password = input.password;
  }

  if (input.active !== undefined && input.active !== currentPerson.active) {
    authUpdate.ban_duration = input.active ? "none" : "876000h";
  }

  if (Object.keys(authUpdate).length > 0) {
    const { error: authError } = await supabase.auth.admin.updateUserById(
      currentPerson.userId,
      authUpdate,
    );
    if (authError) {
      throw authError;
    }
  }

  const profileFields: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.name !== undefined) profileFields.name = input.name;
  if (input.email !== undefined) profileFields.email = input.email;
  if (input.role !== undefined) profileFields.role = input.role;
  if (input.active !== undefined) profileFields.active = input.active;

  const { data, error } = await supabase
    .from(tableName)
    .update(profileFields)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return toPerson(data as PersonRow);
}

export async function updatePersonRole(id: string, role: UserRole) {
  return updatePerson(id, { role });
}

export async function deletePersonAccess(id: string) {
  const currentPerson = await getPersonById(id);
  const supabase = createSupabaseAdminClient();

  const { error: authError } = await supabase.auth.admin.deleteUser(
    currentPerson.userId,
  );
  if (authError && authError.status !== 404) {
    throw authError;
  }

  const { error } = await supabase.from(tableName).delete().eq("id", id);
  if (error) {
    throw error;
  }
}
