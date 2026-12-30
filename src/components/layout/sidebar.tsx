"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { UserRole } from "@/types/domain";

const navigationItems = [
  { href: "/", label: "Visão geral", icon: "⌂", adminOnly: false },
  { href: "/occurrences", label: "Ocorrências", icon: "▣", adminOnly: false },
  { href: "/batches", label: "Controle de lotes", icon: "▦", adminOnly: false },
  { href: "/equipment", label: "Equipamentos", icon: "▤", adminOnly: true },
  { href: "/locations", label: "Locais", icon: "⌖", adminOnly: true },
  { href: "/people", label: "Colaboradores", icon: "♙", adminOnly: true },
  { href: "/reports", label: "Relatórios", icon: "◫", adminOnly: true },
  { href: "/settings", label: "Configurações", icon: "⚙", adminOnly: false },
];

export function Sidebar({ role = "user" }: { role?: UserRole }) {
  const pathname = usePathname();
  const isAdmin = role === "admin";
  const visibleItems = isAdmin
    ? navigationItems
    : navigationItems.filter((item) => !item.adminOnly);

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:min-h-screen md:w-64 md:border-r md:border-b-0">
      <div className="flex items-center gap-3 px-6 py-5">
        <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
          IR
        </div>
        <div>
          <p className="text-sm font-bold tracking-tight text-slate-950 dark:text-white">
            Intern Resolve
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Controle de ocorrências</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:py-4">
        <p className="hidden px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 md:block">
          Menu principal
        </p>
        {visibleItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-fit items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              }`}
            >
              <span className="flex size-5 items-center justify-center text-base">
                {item.icon}
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-slate-100 p-4 dark:border-slate-800 md:block">
        <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Perfil de acesso
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
            {isAdmin
              ? "Administrador: acesso completo ao menu e gestão."
              : "Usuário: acesso à visão geral, ocorrências e configurações."}
          </p>
        </div>
      </div>
    </aside>
  );
}
