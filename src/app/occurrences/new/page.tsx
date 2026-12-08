import { connection } from "next/server";

import { requireAuthOrRedirect } from "@/lib/auth";

import { NewOccurrenceClient } from "./new-occurrence-client";

export const instant = false;

export default async function NewOccurrencePage() {
  await connection();
  await requireAuthOrRedirect();

  return <NewOccurrenceClient />;
}
