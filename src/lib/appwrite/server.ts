import { Client } from "node-appwrite";

function getServerEnv(
  name:
    | "NEXT_PUBLIC_APPWRITE_ENDPOINT"
    | "NEXT_PUBLIC_APPWRITE_PROJECT_ID"
    | "APPWRITE_API_KEY",
) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${name}`);
  }

  return value;
}

export function createAppwriteServerClient() {
  return new Client()
    .setEndpoint(getServerEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT"))
    .setProject(getServerEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID"))
    .setKey(getServerEnv("APPWRITE_API_KEY"));
}

export function createAppwritePublicServerClient() {
  return new Client()
    .setEndpoint(getServerEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT"))
    .setProject(getServerEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID"));
}

export function createAppwriteSessionClient(session: string) {
  return new Client()
    .setEndpoint(getServerEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT"))
    .setProject(getServerEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID"))
    .setSession(session);
}

export function getAppwriteProjectId() {
  return getServerEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID");
}
