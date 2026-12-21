import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { OccurrencesBoard } from "@/components/occurrences/occurrences-board";
import { requireAuthOrRedirect } from "@/lib/auth";
import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import {
  formatMonthLabel,
  occurrenceStatusMessages,
  resolveSelectedMonth,
  toOccurrenceListItem,
} from "@/lib/occurrences-helpers";
import { listOccurrencesByMonth } from "@/server/occurrences-repository";
import { listPeople } from "@/server/people-repository";

export const instant = false;

type OccurrencesPageProps = {
  searchParams: Promise<{ month?: string; status?: string }>;
};

export default async function OccurrencesPage({
  searchParams,
}: OccurrencesPageProps) {
  await connection();
  const authContext = await requireAuthOrRedirect();

  const isAdmin = authContext
    ? !isAdminRoleEnforced() || authContext.person.role === "admin"
    : !isAuthRequired();

  const { month, status } = await searchParams;
  const selectedMonth = resolveSelectedMonth(month);
  const [year, monthNumber] = selectedMonth.split("-").map(Number);

  const [monthOccurrences, people] = await Promise.all([
    listOccurrencesByMonth(year, monthNumber),
    isAdmin ? listPeople() : Promise.resolve([]),
  ]);

  const authorsById = new Map(
    people.map((person) => [
      person.id,
      { name: person.name, email: person.email },
    ]),
  );

  // Ocorrências da categoria "people" nunca são enviadas na listagem geral.
  const generalOccurrences = monthOccurrences
    .filter((occurrence) => occurrence.category !== "people")
    .map((occurrence) =>
      toOccurrenceListItem(
        occurrence,
        isAdmin ? authorsById.get(occurrence.createdById) ?? null : null,
      ),
    );

  const peopleOccurrencesCount = isAdmin
    ? monthOccurrences.filter(
        (occurrence) => occurrence.category === "people",
      ).length
    : undefined;

  const feedback = status ? occurrenceStatusMessages[status] : undefined;

  return (
    <AppShell pageTitle="Ocorrências">
      <OccurrencesBoard
        mode="general"
        occurrences={generalOccurrences}
        selectedMonth={selectedMonth}
        monthLabel={formatMonthLabel(selectedMonth)}
        isAdmin={isAdmin}
        peopleOccurrencesCount={peopleOccurrencesCount}
        feedback={feedback}
      />
    </AppShell>
  );
}
