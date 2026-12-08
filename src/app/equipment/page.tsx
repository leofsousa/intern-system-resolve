import { connection } from "next/server";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { requireAdminOrRedirect } from "@/lib/auth";

export const instant = false;

export default async function EquipmentPage() {
  await connection();
  await requireAdminOrRedirect();

  return (
    <PlaceholderPage
      title="Equipamentos"
      description="Aqui ficará o cadastro e o histórico dos equipamentos da operação."
    />
  );
}
