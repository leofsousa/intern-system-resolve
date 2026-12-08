import { connection } from "next/server";
import { redirect } from "next/navigation";

import { PasswordInput } from "@/components/auth/password-input";
import { getCurrentAuthContext, getSafeRedirectPath } from "@/lib/auth";
import { isAuthRequired } from "@/lib/auth-config";

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ error?: string; next?: string }>;
};

const errorMessages: Record<string, string> = {
  missing_credentials: "Informe seu e-mail e sua senha.",
  invalid_credentials: "E-mail ou senha inválidos.",
  login_failed:
    "Não foi possível concluir o login no servidor. Verifique a configuração do Appwrite.",
  account_inactive: "Seu acesso está bloqueado. Procure um administrador.",
  auth_config:
    "A autenticação do servidor não está configurada. Verifique a permissão sessions.write da API Key.",
  password_disabled: "O login por e-mail e senha está desabilitado no Appwrite.",
  invalid_oauth_state: "A tentativa de login expirou. Tente novamente.",
  oauth_failed: "O login com Google foi cancelado ou não autorizado.",
  oauth_start_failed: "Não foi possível iniciar o login com Google.",
  oauth_callback_failed: "Não foi possível concluir o login com Google.",
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  await connection();

  if (!isAuthRequired()) {
    redirect("/");
  }

  const { error, next } = await searchParams;
  const nextPath = getSafeRedirectPath(next);

  const authContext = await getCurrentAuthContext();
  if (authContext) {
    redirect(nextPath);
  }

  const errorMessage = error ? errorMessages[error] : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-8 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">
            IR
          </div>
          <div>
            <p className="font-bold tracking-tight">Intern Resolve</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Sistema interno de ocorrências
            </p>
          </div>
        </div>

        <div className="mt-10">
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Acesso seguro
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Entre para continuar
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Entre com seu e-mail e senha. O Google continua disponível como
            alternativa.
          </p>
        </div>

        {errorMessage && (
          <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            {errorMessage}
          </p>
        )}

        <form action="/api/auth/login" method="post" className="mt-8 space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              E-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Senha
            </label>
            <PasswordInput />
          </div>
          <button
            type="submit"
            className="flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          >
            Entrar
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-xs text-slate-400">ou</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <a
          href="/api/auth/google"
          className="flex w-full items-center justify-center rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Continuar com Google
        </a>
      </section>
    </main>
  );
}
