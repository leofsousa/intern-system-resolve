import { connection } from "next/server";

import { AppShell } from "@/components/layout/app-shell";
import { OccurrencesBoard } from "@/components/occurrences/occurrences-board";
import { requireAdminOrRedirect } from "@/lib/auth";
import {
  formatMonthLabel,
  occurrenceStatusMessages,
  resolveSelectedMonth,
  toOccurrenceListItem,
} from "@/lib/occurrences-helpers";
import { listOccurrencesByMonth } from "@/server/occurrences-repository";

export const instant = false;

type PeopleOccurrencesPageProps = {
  searchParams: Promise<{ month?: string; status?: string }>;
};

export default async function PeopleOccurrencesPage({
  searchParams,
}: PeopleOccurrencesPageProps) {
  await connection();
  await requireAdminOrRedirect();

  const { month, status } = await searchParams;
  const selectedMonth = resolveSelectedMonth(month);
  const [year, monthNumber] = selectedMonth.split("-").map(Number);

  const peopleOccurrences = (await listOccurrencesByMonth(year, monthNumber))
    .filter((occurrence) => occurrence.category === "people")
    .map(toOccurrenceListItem);

  const feedback = status ? occurrenceStatusMessages[status] : undefined;

  return (
    <AppShell pageTitle="Ocorrências · Pessoas">
      <OccurrencesBoard
        mode="people"
        occurrences={peopleOccurrences}
        selectedMonth={selectedMonth}
        monthLabel={formatMonthLabel(selectedMonth)}
        isAdmin={true}
        feedback={feedback}
      />
    </AppShell>
  );
}
