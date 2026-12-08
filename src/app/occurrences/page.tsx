import { connection } from "next/server";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { requireAuthOrRedirect } from "@/lib/auth";

export const instant = false;

export default async function OccurrencesPage() {
  await connection();
  await requireAuthOrRedirect();

  return (
    <PlaceholderPage
      title="Ocorrências"
      description="Aqui ficará a listagem e o acompanhamento das ocorrências do sistema."
    />
  );
}
