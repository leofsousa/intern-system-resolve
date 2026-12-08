import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { getCurrentAuthContext } from "@/lib/auth";
import { isAdminRoleEnforced, isAuthRequired } from "@/lib/auth-config";
import type { UserRole } from "@/types/domain";

import { Header } from "./header";
import { Sidebar } from "./sidebar";

export async function AppShell({
  children,
  pageTitle = "Visão geral",
}: {
  children: ReactNode;
  pageTitle?: string;
}) {
  const authContext = await getCurrentAuthContext();
  if (isAuthRequired() && !authContext) {
    redirect("/login");
  }

  const role: UserRole =
    !isAuthRequired() || !isAdminRoleEnforced()
      ? "admin"
      : (authContext?.person.role ?? "user");

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50 md:flex-row">
      <Sidebar role={role} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          user={authContext?.person ?? null}
          effectiveRole={role}
          pageTitle={pageTitle}
        />
        <main className="flex-1 p-5 md:p-8">{children}</main>
      </div>
    </div>
  );
}
