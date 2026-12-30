"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

import {
  createLocationAction,
  deleteLocationAction,
  updateLocationAction,
} from "./actions";

export type LocationListItem = {
  id: string;
  name: string;
  active: boolean;
};

type LocationsClientProps = {
  locations: LocationListItem[];
  feedback?: {
    tone: "success" | "error";
    text: string;
  };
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

function LocationRow({ location }: { location: LocationListItem }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (isEditing) {
    return (
      <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900/60 dark:bg-blue-950/20">
        <form
          action={async (formData) => {
            await updateLocationAction(formData);
            setIsEditing(false);
          }}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <input type="hidden" name="locationId" value={location.id} />
          <div className="flex-1">
            <label htmlFor={`edit-location-${location.id}`} className="sr-only">
              Nome do local
            </label>
            <input
              id={`edit-location-${location.id}`}
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={128}
              defaultValue={location.name}
              className={inputClassName}
            />
          </div>
          <label className="inline-flex shrink-0 items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              name="active"
              value="true"
              defaultChecked={location.active}
              className="size-4 accent-blue-600"
            />
            Ativo
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Cancelar
            </button>
            <SubmitButton
              idleLabel="Salvar"
              pendingLabel="Salvando..."
              className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
            />
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {location.name}
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
            location.active
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >
          {location.active ? "Ativo" : "Inativo"}
        </span>
      </div>

      {!isConfirmingDelete ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(true)}
            className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Excluir
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-xs text-red-600 dark:text-red-400">
            Confirmar exclusão?
          </span>
          <button
            type="button"
            onClick={() => setIsConfirmingDelete(false)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Cancelar
          </button>
          <form action={deleteLocationAction}>
            <input type="hidden" name="locationId" value={location.id} />
            <SubmitButton
              idleLabel="Excluir"
              pendingLabel="Excluindo..."
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
            />
          </form>
        </div>
      )}
    </div>
  );
}

export function LocationsClient({
  locations,
  feedback,
}: LocationsClientProps) {
  const activeCount = locations.filter((location) => location.active).length;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
            Administração
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Locais</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Cadastre os locais fixos que ficarão disponíveis para seleção ao
            registrar uma nova ocorrência.
          </p>
        </div>
        <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {activeCount} ativo{activeCount !== 1 ? "s" : ""} de{" "}
          {locations.length}
        </span>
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

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Adicionar novo local
        </h2>
        <form
          action={createLocationAction}
          className="mt-4 flex flex-col gap-3 sm:flex-row"
        >
          <div className="flex-1">
            <label htmlFor="new-location-name" className="sr-only">
              Nome do local
            </label>
            <input
              id="new-location-name"
              name="name"
              type="text"
              required
              minLength={2}
              maxLength={128}
              autoComplete="off"
              placeholder="Ex.: Sala 101, Auditório, Recepção..."
              className={inputClassName}
            />
          </div>
          <SubmitButton
            idleLabel="Adicionar local"
            pendingLabel="Adicionando..."
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
          />
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
          Locais cadastrados
        </h2>

        {locations.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Nenhum local cadastrado ainda.
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Adicione um local acima para que ele apareça como opção ao criar
              ocorrências.
            </p>
          </div>
        ) : (
          <div className="grid gap-3">
            {locations.map((location) => (
              <LocationRow key={location.id} location={location} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
