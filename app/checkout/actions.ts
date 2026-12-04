"use server";

import { randomBytes } from "node:crypto";
import { paymentMethods, tickets } from "@/lib/tickets";

export type RegisterState = {
  status: "idle" | "error" | "ok";
  errors?: Partial<Record<"name" | "email" | "institution" | "ticket" | "payment", string>>;
  reference?: string;
  ticketName?: string;
  total?: number;
  payment?: string;
  email?: string;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registra a la persona. Corre solo en el servidor: los precios se toman de
 * aquí y no del navegador, para que nadie pueda alterar el total.
 */
export async function register(_prev: RegisterState, form: FormData): Promise<RegisterState> {
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const institution = String(form.get("institution") ?? "").trim();
  const ticket = tickets.find((t) => t.id === form.get("ticket"));
  const payment = paymentMethods.find((p) => p.id === form.get("payment"));

  const errors: RegisterState["errors"] = {};
  if (name.length < 3) errors.name = "Escribe tu nombre completo.";
  if (!EMAIL.test(email)) errors.email = "Escribe un correo válido, por ejemplo nombre@dominio.com.";
  if (!institution) errors.institution = "Indica tu institución o escribe “Independiente”.";
  if (!ticket) errors.ticket = "Elige un tipo de entrada.";
  if (!payment) errors.payment = "Elige cómo vas a pagar.";
  if (Object.keys(errors).length) return { status: "error", errors };

  const reference = `GR27-${randomBytes(3).toString("hex").toUpperCase()}`;

  // TODO: guardar el registro en tu base de datos y, si el pago es con
  // tarjeta, crear la sesión en tu pasarela (Stripe, Recurrente, etc.)
  // y enviar el enlace por correo. Nunca recibas datos de tarjeta aquí.

  return {
    status: "ok",
    reference,
    ticketName: ticket!.name,
    total: ticket!.price,
    payment: payment!.name,
    email,
  };
}
