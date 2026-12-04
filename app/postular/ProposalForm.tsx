"use client";

import { useActionState } from "react";
import Link from "next/link";
import { propose, type ProposalState } from "./actions";

type Axis = { id: string; title: string };
type Field = keyof NonNullable<ProposalState["errors"]>;

export default function ProposalForm({ axes }: { axes: Axis[] }) {
  const [state, action, pending] = useActionState<ProposalState, FormData>(propose, { status: "idle" });
  const err = (f: Field) => state.errors?.[f];
  const describe = (f: Field) => (err(f) ? `${f}-error` : undefined);
  const msg = (f: Field) =>
    err(f) ? (
      <small id={`${f}-error`} className="field__error">
        {err(f)}
      </small>
    ) : null;

  if (state.status === "ok") {
    return (
      <div className="panel done" role="status">
        <h2>Postulación recibida</h2>
        <p>
          Recibimos “{state.title}”. El comité científico te escribirá a <strong>{state.email}</strong> con el resultado.
        </p>
        <dl className="done__facts">
          <div>
            <dt>Referencia</dt>
            <dd>{state.reference}</dd>
          </div>
        </dl>
        <div className="actions">
          <Link href="/" className="btn btn--tinted">
            Volver al inicio
          </Link>
          <Link href="/checkout" className="btn btn--primary">
            Registrarse
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form action={action} className="panel" noValidate>
      <fieldset>
        <legend>Tus datos</legend>
        <label className="field">
          <span>Nombre completo</span>
          <input name="name" autoComplete="name" aria-invalid={!!err("name")} aria-describedby={describe("name")} />
          {msg("name")}
        </label>
        <label className="field">
          <span>Correo electrónico</span>
          <input name="email" type="email" autoComplete="email" aria-invalid={!!err("email")} aria-describedby={describe("email")} />
          {msg("email")}
        </label>
        <label className="field">
          <span>Institución</span>
          <input name="institution" autoComplete="organization" aria-invalid={!!err("institution")} aria-describedby={describe("institution")} />
          {msg("institution")}
        </label>
      </fieldset>

      <fieldset>
        <legend>Tu trabajo</legend>
        <label className="field">
          <span>Eje temático</span>
          <select name="axis" defaultValue="" aria-invalid={!!err("axis")} aria-describedby={describe("axis")}>
            <option value="" disabled>
              Elige un eje
            </option>
            {axes.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title}
              </option>
            ))}
          </select>
          {msg("axis")}
        </label>
        <div className="field" role="radiogroup" aria-labelledby="format-label" aria-describedby={describe("format")}>
          <span id="format-label">Formato</span>
          <div className="segmented">
            <label>
              <input type="radio" name="format" value="ponencia" defaultChecked />
              <span>Ponencia oral</span>
            </label>
            <label>
              <input type="radio" name="format" value="poster" />
              <span>Póster</span>
            </label>
          </div>
          {msg("format")}
        </div>
        <label className="field">
          <span>Título</span>
          <input name="title" aria-invalid={!!err("title")} aria-describedby={describe("title")} />
          {msg("title")}
        </label>
        <label className="field">
          <span>Resumen (50 a 300 palabras)</span>
          <textarea name="abstract" rows={7} aria-invalid={!!err("abstract")} aria-describedby={describe("abstract")} />
          {msg("abstract")}
        </label>
      </fieldset>

      <div className="actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? "Enviando…" : "Enviar postulación"}
        </button>
      </div>
    </form>
  );
}
