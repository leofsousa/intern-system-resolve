import { connection } from "next/server";

import { PlaceholderPage } from "@/components/layout/placeholder-page";
import { requireAuthOrRedirect } from "@/lib/auth";

export const instant = false;

export default async function SettingsPage() {
  await connection();
  await requireAuthOrRedirect();

  return (
    <PlaceholderPage
      title="Configurações"
      description="Aqui ficarão as configurações da sua conta, como alteração de senha e preferências."
    />
  );
}
