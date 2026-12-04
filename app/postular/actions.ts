"use server";

import { randomBytes } from "node:crypto";
import { scenes } from "@/lib/scenes";

export type ProposalState = {
  status: "idle" | "error" | "ok";
  errors?: Partial<Record<"name" | "email" | "institution" | "axis" | "format" | "title" | "abstract", string>>;
  reference?: string;
  title?: string;
  email?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const axes = scenes.slice(1, -1).map((s) => s.id);

/** Recibe la postulación de un expositor. Valida en el servidor: nunca confíes solo en el navegador. */
export async function propose(_prev: ProposalState, form: FormData): Promise<ProposalState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const institution = String(form.get("institution") ?? "").trim();
  const axis = String(form.get("axis") ?? "");
  const format = String(form.get("format") ?? "");
  const title = String(form.get("title") ?? "").trim();
  const abstract = String(form.get("abstract") ?? "").trim();
  const words = abstract.split(/\s+/).filter(Boolean).length;

  const errors: ProposalState["errors"] = {};
  if (name.length < 3) errors.name = "Escribe tu nombre completo.";
  if (!EMAIL.test(email)) errors.email = "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (!institution) errors.institution = "Indica tu institución o escribe “Independiente”.";
  if (!axes.includes(axis)) errors.axis = "Elige el eje temático de tu trabajo.";
  if (!["ponencia", "poster"].includes(format)) errors.format = "Elige si es ponencia o póster.";
  if (title.length < 8) errors.title = "Escribe el título de tu trabajo.";
  if (words < 50 || words > 300) errors.abstract = `El resumen debe tener entre 50 y 300 palabras (ahora tiene ${words}).`;
  if (Object.keys(errors).length) return { status: "error", errors };

  // TODO: guardar la postulación en tu base de datos y avisar al comité científico.
  return { status: "ok", reference: `GR27-P-${randomBytes(3).toString("hex").toUpperCase()}`, title, email };
}
