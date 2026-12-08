"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";

import type { Person } from "@/types/domain";

import {
  createPersonAccessAction,
  deletePersonAccessAction,
  updatePersonAccessAction,
} from "./actions";

export type PeopleListItem = Pick<
  Person,
  "id" | "name" | "email" | "role" | "active"
>;

type Feedback = {
  tone: "success" | "error";
  text: string;
};

type PeopleClientProps = {
  people: PeopleListItem[];
  feedback?: Feedback;
  currentPersonId?: string;
};

const inputClassName =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-950 dark:focus:ring-blue-950";

function SubmitButton({
  idleLabel,
  pendingLabel,
  className,
}: {
  idleLabel: string;
  pendingLabel: string;
  className: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${className} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      {pending ? pendingLabel : idleLabel}
    </button>
  );
}

function ModalDialog({
  titleId,
  eyebrow,
  title,
  description,
  closeLabel,
  onClose,
  children,
}: {
  titleId: string;
  eyebrow: string;
  title: string;
  description: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-5 py-8"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              {eyebrow}
            </p>
            <h2 id={titleId} className="mt-1 text-xl font-semibold">
              {title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              {description}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-lg p-2 text-xl leading-none text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ×
          </button>
        </div>

        {children}
      </section>
    </div>
  );
}

function AdminSwitchButton({
  isAdmin,
  personName,
}: {
  isAdmin: boolean;
  personName: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-pressed={isAdmin}
      aria-label={`${isAdmin ? "Remover" : "Conceder"} cargo de administrador para ${personName}`}
      className="group inline-flex items-center gap-3 rounded-full p-1 outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 dark:focus-visible:ring-offset-slate-900"
    >
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          isAdmin ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-700"
        }`}
      >
        <span
          className={`absolute top-1 left-0 size-4 rounded-full bg-white shadow-sm transition-transform ${
            isAdmin ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </span>
      <span
        className={`w-14 text-left text-sm font-medium ${
          isAdmin
            ? "text-blue-700 dark:text-blue-300"
            : "text-slate-500 dark:text-slate-400"
        }`}
      >
        {isAdmin ? "Admin" : "Usuário"}
      </span>
    </button>
  );
}

function AdminSwitch({ person }: { person: PeopleListItem }) {
  const isAdmin = person.role === "admin";

  return (
    <form action={updatePersonAccessAction}>
      <input type="hidden" name="personId" value={person.id} />
      <input type="hidden" name="name" value={person.name} />
      <input type="hidden" name="email" value={person.email} />
      <input type="hidden" name="active" value={String(person.active)} />
      <input type="hidden" name="admin" value={String(!isAdmin)} />
      <AdminSwitchButton isAdmin={isAdmin} personName={person.name} />
    </form>
  );
}

export function PeopleClient({
  people,
  feedback,
  currentPersonId,
}: PeopleClientProps) {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PeopleListItem | null>(
    null,
  );
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const isAnyModalOpen = isCreateOpen || editingPerson !== null;

  function closeCreateModal() {
    setIsCreateOpen(false);
  }

  function openEditModal(person: PeopleListItem) {
    setIsConfirmingDelete(false);
    setEditingPerson(person);
  }

  function closeEditModal() {
    setEditingPerson(null);
    setIsConfirmingDelete(false);
  }

  async function submitModalAction(
    action: (formData: FormData) => Promise<void>,
    formData: FormData,
    closeModal: () => void,
  ) {
    try {
      await action(formData);
    } finally {
      closeModal();
    }
  }

  useEffect(() => {
    if (!isAnyModalOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsCreateOpen(false);
        setEditingPerson(null);
        setIsConfirmingDelete(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isAnyModalOpen]);

  const isEditingCurrentUser =
    editingPerson !== null && editingPerson.id === currentPersonId;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Administração
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">
            Colaboradores
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Gerencie os acessos e defina quais colaboradores podem administrar o sistema. Clique em um usuário para editar informações ou remover o acesso.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950"
        >
          <span aria-hidden="true" className="text-lg leading-none">+</span>
          Novo usuário
        </button>
      </div>

      {feedback && (
        <p
          role="status"
          className={`mb-6 rounded-lg border p-3 text-sm ${
            feedback.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold">Usuários cadastrados</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {people.length} {people.length === 1 ? "usuário" : "usuários"}.
            </p>
          </div>
          <span className="hidden text-xs font-medium uppercase tracking-wide text-slate-400 sm:block dark:text-slate-500">
            Cargo
          </span>
        </div>

        {people.length === 0 ? (
          <div className="p-10 text-center">
            <h3 className="text-base font-semibold">Nenhum usuário cadastrado</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Use o botão acima para criar o primeiro acesso.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {people.map((person) => (
              <div
                key={person.id}
                onClick={() => openEditModal(person)}
                className="group flex cursor-pointer flex-col gap-4 px-6 py-5 transition-colors hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between dark:hover:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      openEditModal(person);
                    }}
                    aria-label={`Editar informações de ${person.name}`}
                    className="block max-w-full truncate text-left font-medium text-slate-900 transition-colors group-hover:text-blue-600 focus-visible:outline-none focus-visible:underline dark:text-slate-100 dark:group-hover:text-blue-400"
                  >
                    {person.name}
                  </button>
                  <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                    {person.email}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      person.active
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {person.active ? "Ativo" : "Bloqueado"}
                  </span>
                  <div onClick={(event) => event.stopPropagation()}>
                    <AdminSwitch person={person} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {isCreateOpen && (
        <ModalDialog
          titleId="create-user-title"
          eyebrow="Novo acesso"
          title="Cadastrar usuário"
          description="A senha será armazenada pelo Appwrite Auth e não será exibida na lista."
          closeLabel="Fechar cadastro de usuário"
          onClose={closeCreateModal}
        >
          <form
            action={(formData) =>
              submitModalAction(
                createPersonAccessAction,
                formData,
                closeCreateModal,
              )
            }
            className="mt-6 space-y-5"
          >
            <div>
              <label htmlFor="new-name" className="mb-2 block text-sm font-medium">
                Nome completo
              </label>
              <input
                id="new-name"
                name="name"
                required
                minLength={2}
                maxLength={128}
                autoComplete="name"
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="new-email" className="mb-2 block text-sm font-medium">
                E-mail
              </label>
              <input
                id="new-email"
                name="email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                className={inputClassName}
              />
            </div>
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-medium">
                Senha inicial
              </label>
              <input
                id="new-password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className={inputClassName}
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Mínimo de 8 caracteres.
              </p>
            </div>
            <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
              <input
                name="admin"
                type="checkbox"
                value="true"
                className="size-4 accent-blue-600"
              />
              <span>
                <span className="block font-medium">Administrador</span>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Pode gerenciar os acessos dos colaboradores.
                </span>
              </span>
            </label>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
              <button
                type="button"
                onClick={closeCreateModal}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <SubmitButton
                idleLabel="Criar usuário"
                pendingLabel="Criando..."
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              />
            </div>
          </form>
        </ModalDialog>
      )}

      {editingPerson && (
        <ModalDialog
          key={editingPerson.id}
          titleId="edit-user-title"
          eyebrow="Gerenciar acesso"
          title="Editar usuário"
          description="Atualize os dados do colaborador, defina uma nova senha ou remova o usuário."
          closeLabel="Fechar edição de usuário"
          onClose={closeEditModal}
        >
          <form
            action={(formData) =>
              submitModalAction(
                updatePersonAccessAction,
                formData,
                closeEditModal,
              )
            }
            className="mt-6 space-y-5"
          >
            <input type="hidden" name="personId" value={editingPerson.id} />

            <div>
              <label htmlFor="edit-name" className="mb-2 block text-sm font-medium">
                Nome completo
              </label>
              <input
                id="edit-name"
                name="name"
                required
                minLength={2}
                maxLength={128}
                defaultValue={editingPerson.name}
                autoComplete="name"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="edit-email" className="mb-2 block text-sm font-medium">
                E-mail
              </label>
              <input
                id="edit-email"
                name="email"
                type="email"
                required
                maxLength={254}
                defaultValue={editingPerson.email}
                autoComplete="email"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="edit-password" className="mb-2 block text-sm font-medium">
                Nova senha (opcional)
              </label>
              <input
                id="edit-password"
                name="password"
                type="password"
                minLength={8}
                autoComplete="new-password"
                placeholder="Deixe em branco para manter a senha atual"
                className={inputClassName}
              />
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Preencha apenas se desejar alterar a senha (mínimo de 8 caracteres).
              </p>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
                <input
                  name="admin"
                  type="checkbox"
                  value="true"
                  defaultChecked={editingPerson.role === "admin"}
                  className="size-4 accent-blue-600"
                />
                <span>
                  <span className="block font-medium">Administrador</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Pode gerenciar os acessos dos colaboradores.
                  </span>
                </span>
              </label>

              <label className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-3 text-sm dark:border-slate-700">
                <input
                  name="active"
                  type="checkbox"
                  value="true"
                  defaultChecked={editingPerson.active}
                  className="size-4 accent-blue-600"
                />
                <span>
                  <span className="block font-medium">Usuário ativo</span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Usuários bloqueados não conseguem acessar o sistema.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-slate-800">
              <button
                type="button"
                onClick={closeEditModal}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancelar
              </button>
              <SubmitButton
                idleLabel="Salvar alterações"
                pendingLabel="Salvando..."
                className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
              />
            </div>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
            {isEditingCurrentUser ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Você está conectado com este usuário e não pode excluí-lo por aqui.
              </p>
            ) : !isConfirmingDelete ? (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-red-600 dark:text-red-400">
                    Excluir usuário
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Remove permanentemente o acesso e o cadastro do colaborador.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  className="shrink-0 rounded-lg border border-red-200 px-3.5 py-2 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
                >
                  Excluir
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900/60 dark:bg-red-950/30">
                <p className="text-sm font-medium text-red-800 dark:text-red-200">
                  Tem certeza que deseja excluir {editingPerson.name}?
                </p>
                <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">
                  Esta ação remove o usuário do Appwrite Auth e não pode ser desfeita.
                </p>
                <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDelete(false)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Cancelar
                  </button>
                  <form
                    action={(formData) =>
                      submitModalAction(
                        deletePersonAccessAction,
                        formData,
                        closeEditModal,
                      )
                    }
                  >
                    <input type="hidden" name="personId" value={editingPerson.id} />
                    <SubmitButton
                      idleLabel="Confirmar exclusão"
                      pendingLabel="Excluindo..."
                      className="w-full rounded-lg bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-500 sm:w-auto"
                    />
                  </form>
                </div>
              </div>
            )}
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
