import { connection } from "next/server";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { requireAdminOrRedirect } from "@/lib/auth";

export const instant = false;

export default async function ReportsPage() {
  await connection();
  await requireAdminOrRedirect();

  return (
    <PlaceholderPage
      title="Relatórios"
      description="Aqui ficarão os indicadores e as exportações gerenciais."
    />
  );
}
