import { connection } from "next/server";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { requireAuthOrRedirect } from "@/lib/auth";

export const instant = false;

export default async function BatchesPage() {
  await connection();
  await requireAuthOrRedirect();

  return (
    <PlaceholderPage
      title="Controle de lotes"
      description="Aqui ficará o controle de lotes dos próximos eventos, com data, link dos lotes, estúdio (reutilizando os locais cadastrados) e anexo em Excel."
    />
  );
}
