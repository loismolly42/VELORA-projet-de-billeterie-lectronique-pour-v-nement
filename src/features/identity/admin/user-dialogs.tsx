"use client";

import { useState, type FormEvent } from "react";
import { fill } from "@/features/event-management/components/ui";
import { AdminModal, field, ghostButton, medium, primaryButton } from "@/features/invitation-templates/admin/ui";
import type { AdminTexts } from "@/i18n/dictionaries/admin";
import { parseApiError } from "@/lib/api/errors";
import { createUser, fullName, hasRole, updateUser, type Account, type Role, type UserInput } from "./data";

type T = AdminTexts["accounts"];
type Common = { t: T; onClose: () => void; onSaved: (message: string) => unknown };

/** Création (sans `user`) ou modification d'un compte. */
export function UserForm({ t, user, self, roles, onClose, onSaved }: Common & { user?: Account; self: boolean; roles: Role[] }) {
  const f = t.form;
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const text = (name: string) => String(values.get(name) ?? "").trim();
    const password = String(values.get("password") ?? "");
    const role_ids = values.getAll("roles").map(Number);
    // Une case désactivée n'est pas envoyée : on garde le rôle administrateur de son propre compte.
    const admin = roles.find((role) => role.code === "ADMIN");
    if (self && admin && user && hasRole(user, "ADMIN")) role_ids.push(admin.id);
    if (!role_ids.length) return setErrors({ role_ids: f.errors.role_ids });
    if (password !== String(values.get("password_confirmation") ?? "")) return setErrors({ password: f.mismatch });

    const input: UserInput = {
      nom: text("nom"), prenom: text("prenom") || null, email: text("email"), telephone: text("telephone") || null, role_ids,
      ...(password && { password, password_confirmation: password }),
    };
    setBusy(true);
    setErrors({});
    try {
      await (user ? updateUser(user.id, input) : createUser(input));
      await onSaved(user ? f.updated : f.created);
    } catch (cause) {
      const { fieldErrors } = parseApiError(cause);
      const known = Object.keys(fieldErrors).map((key) => [key.split(".")[0], f.errors[key.split(".")[0] as keyof typeof f.errors] ?? f.errors.other]);
      setErrors(known.length ? Object.fromEntries(known) : { other: f.errors.other });
      setBusy(false);
    }
  }

  const input = (name: string, label: string, value: string, type = "text", required = false, max = 255) => (
    <label className="flex flex-col gap-1 font-label text-label-md">
      {label}
      <input name={name} type={type} defaultValue={value} required={required} maxLength={max} minLength={type === "password" ? 8 : undefined}
        autoComplete={type === "password" ? "new-password" : "off"} aria-invalid={errors[name] ? true : undefined} className={field} />
      {errors[name] && <span role="alert" className="text-label-sm text-error">{errors[name]}</span>}
    </label>
  );

  return (
    <AdminModal title={user ? fill(f.editTitle, { name: fullName(user) }) : f.addTitle} closeLabel={t.close} onClose={onClose}>
      <form onSubmit={save} className="mt-gutter-sm flex flex-col gap-gutter-sm">
        <div className="grid gap-gutter-sm sm:grid-cols-2">
          {input("prenom", f.firstName, user?.prenom ?? "")}
          {input("nom", f.lastName, user?.nom ?? "", "text", true)}
          {input("email", f.email, user?.email ?? "", "email", true)}
          {input("telephone", f.phone, user?.telephone ?? "", "tel", false, 20)}
          {input("password", user ? f.newPassword : f.password, "", "password", !user)}
          {input("password_confirmation", f.confirm, "", "password", !user)}
        </div>
        <fieldset className="flex flex-col gap-1">
          <legend className="font-label text-label-md">{f.roles}</legend>
          <div className="flex flex-wrap gap-gutter-md">
            {roles.map((role) => (
              <label key={role.id} className="flex items-center gap-gutter-xs font-body text-body-sm">
                <input type="checkbox" name="roles" value={role.id} defaultChecked={Boolean(user && hasRole(user, role.code))} disabled={self && role.code === "ADMIN"} className="h-4 w-4 accent-primary" />
                {t.roles[role.code as keyof T["roles"]] ?? role.nom}
              </label>
            ))}
          </div>
          {errors.role_ids && <span role="alert" className="font-label text-label-sm text-error">{errors.role_ids}</span>}
        </fieldset>
        {errors.other && <p role="alert" className="font-body text-body-sm text-error">{errors.other}</p>}
        <div className="flex justify-end gap-gutter-xs">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
          <button type="submit" disabled={busy} className={`${primaryButton} ${medium}`}>{busy ? f.saving : f.save}</button>
        </div>
      </form>
    </AdminModal>
  );
}

/** Suspension (connexion refusée, sessions fermées) ou réactivation. */
export function StatusDialog({ t, user, onClose, onSaved }: Common & { user: Account }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const active = user.statut === "ACTIF";
  const c = active ? t.suspend : t.activate;

  async function confirm() {
    setBusy(true);
    setFailed(false);
    try {
      await updateUser(user.id, { statut: active ? "SUSPENDU" : "ACTIF" });
      await onSaved(c.done);
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <AdminModal title={c.title} closeLabel={t.close} onClose={onClose}>
      <div className="mt-gutter-sm flex flex-col gap-gutter-sm">
        <p className="font-body text-body-sm">{fill(c.text, { name: fullName(user) })}</p>
        {failed && <p role="alert" className="font-body text-body-sm text-error">{t.error}</p>}
        <div className="flex justify-end gap-gutter-xs">
          <button type="button" onClick={onClose} className={`${ghostButton} ${medium}`}>{t.cancel}</button>
          <button type="button" disabled={busy} onClick={() => void confirm()} className={`${primaryButton} ${medium}`}>{c.confirm}</button>
        </div>
      </div>
    </AdminModal>
  );
}
