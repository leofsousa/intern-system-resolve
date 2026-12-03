import { Client } from "appwrite";

function getPublicEnv(name: "NEXT_PUBLIC_APPWRITE_ENDPOINT" | "NEXT_PUBLIC_APPWRITE_PROJECT_ID") {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Variável de ambiente ausente: ${name}`);
  }

  return value;
}

export function createAppwriteClient() {
  return new Client()
    .setEndpoint(getPublicEnv("NEXT_PUBLIC_APPWRITE_ENDPOINT"))
    .setProject(getPublicEnv("NEXT_PUBLIC_APPWRITE_PROJECT_ID"));
}
