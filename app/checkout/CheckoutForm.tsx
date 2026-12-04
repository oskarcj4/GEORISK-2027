"use client";

import { useActionState, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { LazyMotion, MotionConfig, domAnimation, m, useReducedMotion } from "framer-motion";
import Quetzal from "@/components/Quetzal";
import { event } from "@/lib/event";
import { register, type RegisterState } from "./actions";
import { formatQ, paymentMethods, type PaymentMethodId, type Ticket } from "@/lib/tickets";

type Props = { tickets: Ticket[]; initial: Ticket["id"] };
type Field = "name" | "email" | "institution";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Registro en dos pantallas:
 *  1. "Regístrate": datos y forma de pago en un solo formulario, con la
 *     entrada elegida y el total a la vista.
 *  2. "Entradas" (al hacer scroll): las tarjetas de precio, en otro ambiente.
 *     Elegir una actualiza el formulario y vuelve a él.
 */
export default function CheckoutForm({ tickets, initial }: Props) {
  // useReducedMotion vale null en el servidor: hasta montar se trata como
  // "sin preferencia" para que el HTML del servidor y el del cliente coincidan.
  const prefersReduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && Boolean(prefersReduce);
  const [ticket, setTicket] = useState<Ticket["id"]>(initial);
  const [payment, setPayment] = useState<PaymentMethodId>("tarjeta");
  const [data, setData] = useState<Record<Field, string>>({ name: "", email: "", institution: "" });
  const [localErrors, setLocalErrors] = useState<Partial<Record<Field, string>>>({});
  const [perched, setPerched] = useState(false);
  const [flash, setFlash] = useState(0);
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(register, { status: "idle" });
  const formRef = useRef<HTMLElement>(null);

  const selected = tickets.find((t) => t.id === ticket)!;
  const errors = { ...state.errors, ...localErrors };
  const done = state.status === "ok";

  // Si el servidor rechaza algún dato, lleva el foco al primer campo con error.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = (["name", "email", "institution"] as const).find((f) => state.errors?.[f]);
    if (first) document.getElementById(`f-${first}`)?.focus();
  }, [state]);

  const validate = (e: FormEvent<HTMLFormElement>) => {
    const err: typeof localErrors = {};
    if (data.name.trim().length < 3) err.name = "Escribe tu nombre completo.";
    if (!EMAIL.test(data.email.trim())) err.email = "Escribe un correo válido, por ejemplo nombre@dominio.com.";
    if (!data.institution.trim()) err.institution = "Indica tu institución o escribe “Independiente”.";
    setLocalErrors(err);
    const first = (Object.keys(err) as Field[])[0];
    if (first) {
      e.preventDefault();
      document.getElementById(`f-${first}`)?.focus();
    }
  };

  const choose = (id: Ticket["id"]) => {
    setTicket(id);
    setFlash((n) => n + 1);
    formRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  };

  const field = (id: Field, label: string, type = "text", autoComplete?: string) => (
    <label className="field">
      <span>{label}</span>
      <input
        id={`f-${id}`}
        name={id}
        type={type}
        value={data[id]}
        autoComplete={autoComplete}
        aria-invalid={Boolean(errors[id])}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        onChange={(e) => {
          setData((d) => ({ ...d, [id]: e.target.value }));
          setLocalErrors((le) => ({ ...le, [id]: undefined }));
        }}
      />
      {errors[id] && (
        <small id={`${id}-error`} className="field__error">
          {errors[id]}
        </small>
      )}
    </label>
  );

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
      {/* ---------- 1 · Regístrate ---------- */}
      <section ref={formRef} id="registro" className="reg" aria-labelledby="reg-title">
        {/* El valle de Antigua al amanecer, como en el inicio del recorrido */}
        <svg className="checkout__land" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
          <defs>
            <linearGradient id="ck-far" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#9FB7E4" />
              <stop offset="1" stopColor="#C9D5F2" />
            </linearGradient>
            <linearGradient id="ck-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5E7FC4" />
              <stop offset="1" stopColor="#8EA6DA" />
            </linearGradient>
            <linearGradient id="ck-near" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1F4A8C" />
              <stop offset="1" stopColor="#123C7A" />
            </linearGradient>
          </defs>
          {/* Volcán de Agua y Acatenango con Fuego, a lo lejos */}
          <path d="M0 420V300C160 290 260 250 380 170 430 138 470 132 500 140 560 160 640 240 760 280 860 312 980 300 1060 250L1140 190C1170 170 1200 168 1230 186 1320 240 1420 290 1600 300V420Z" fill="url(#ck-far)" />
          <path className="checkout__smoke" d="M1186 172c-8-16 4-30 18-28 4-14 24-18 32-6 14-6 28 6 22 20" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="8" strokeLinecap="round" />
          <path d="M0 420V340C200 320 360 330 520 350S860 380 1040 350 1400 320 1600 340V420Z" fill="url(#ck-mid)" />
          <path d="M0 420V384C240 372 480 392 720 386S1200 366 1600 382V420Z" fill="url(#ck-near)" />
        </svg>
        <header className="checkout__head">
          <Link href="/" className="checkout__back">
            Volver al recorrido
          </Link>
          <h1 id="reg-title">{done ? "¡Listo!" : "Regístrate"}</h1>
          <p>
            GEORISK 2027 · {event.dates} · {event.hours} · {event.place}
          </p>
        </header>

        <div className="reg__wrap">
          <m.div
            className="reg__bird"
            initial={reduce ? false : { x: "-60vw", y: "-24vh", rotate: -14 }}
            animate={
              done && !reduce
                ? { x: [0, 90, -20, 0], y: [0, -120, -60, 0], rotate: [0, -12, 8, 0] }
                : { x: 0, y: 0, rotate: 0 }
            }
            transition={{ duration: done ? 1.6 : 1.3, ease: [0.2, 0.8, 0.2, 1] }}
            onAnimationStart={() => !reduce && setPerched(false)}
            onAnimationComplete={() => setPerched(true)}
            aria-hidden
          >
            <Quetzal mode={perched || reduce ? "perched" : "flying"} id="qc" />
          </m.div>

          {done ? (
            <div className="panel done" role="status">
              <h2>Tu lugar está reservado</h2>
              <p>
                Referencia <strong>{state.reference}</strong>. Enviamos los detalles a {state.email}.
              </p>
              <dl className="done__facts">
                <div>
                  <dt>Entrada</dt>
                  <dd>{state.ticketName}</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{formatQ(state.total ?? 0)}</dd>
                </div>
                <div>
                  <dt>Pago</dt>
                  <dd>{state.payment}</dd>
                </div>
              </dl>
              <Link href="/" className="btn btn--ghost">
                Volver al recorrido
              </Link>
            </div>
          ) : (
            <form className="panel reg__form" action={formAction} onSubmit={validate} noValidate>
              <input type="hidden" name="ticket" value={ticket} />
              <input type="hidden" name="payment" value={payment} />

              <div className="reg__cols">
                <fieldset>
                  <legend>Tus datos</legend>
                  {field("name", "Nombre completo", "text", "name")}
                  {field("email", "Correo electrónico", "email", "email")}
                  {field("institution", "Institución u organización", "text", "organization")}
                </fieldset>

                <fieldset>
                  <legend>¿Cómo quieres pagar?</legend>
                  <div className="options">
                    {paymentMethods.map((p) => (
                      <label key={p.id} className="option" data-checked={p.id === payment || undefined}>
                        <input
                          type="radio"
                          name="payment-choice"
                          checked={p.id === payment}
                          onChange={() => setPayment(p.id)}
                        />
                        <span className="option__name">{p.name}</span>
                        <span className="option__detail">{p.detail}</span>
                      </label>
                    ))}
                  </div>
                  {errors.payment && <p className="field__error">{errors.payment}</p>}
                </fieldset>
              </div>

              {/* la entrada elegida y el total, siempre a la vista */}
              <div className="reg__bar" style={{ "--accent": selected.accent } as CSSProperties}>
                <m.div
                  key={flash}
                  className="reg__ticket"
                  initial={flash && !reduce ? { scale: 0.94, opacity: 0.4 } : false}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                >
                  <span className="reg__label">Tu entrada</span>
                  <strong>{selected.name}</strong>
                  <a href="#entradas" className="reg__change">
                    Cambiar entrada
                  </a>
                </m.div>
                <div className="reg__total">
                  <span className="reg__label">Total</span>
                  <strong>{formatQ(selected.price)}</strong>
                </div>
                <button type="submit" className="btn btn--primary btn--lg" disabled={pending}>
                  {pending ? "Reservando…" : `Reservar mi lugar por ${formatQ(selected.price)}`}
                </button>
              </div>
              {errors.ticket && <p className="field__error">{errors.ticket}</p>}
            </form>
          )}
        </div>

        {!done && (
          <a href="#entradas" className="reg__cue">
            <span>Ver entradas y precios</span>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </section>

      {/* ---------- 2 · Entradas ---------- */}
      {!done && (
        <section id="entradas" className="tiers" aria-labelledby="tiers-title">
          <div className="tiers__head">
            <p className="tiers__eyebrow">Entradas</p>
            <h2 id="tiers-title">Elige cómo vives GEORISK</h2>
            <p>Tres días de conferencias en Antigua Guatemala. Paga como prefieras al reservar.</p>
          </div>
          <ul className="tiers__grid">
            {tickets.map((t, k) => {
              const on = t.id === ticket;
              return (
                <li
                  key={t.id}
                  className={`tier${on ? " is-on" : ""}${t.id === "profesional" ? " tier--featured" : ""}`}
                  style={{ "--accent": t.accent, "--i": k } as CSSProperties}
                >
                  {t.id === "profesional" && <span className="tier__badge">Más completa</span>}
                  <h3 className="tier__name">{t.name}</h3>
                  <p className="tier__price">{formatQ(t.price)}</p>
                  <ul className="tier__list">
                    {t.includes.map((x) => (
                      <li key={x}>
                        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
                          <path d="M5 10.5l3.2 3L15 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {x}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className={`btn ${on ? "btn--tinted" : "btn--primary"} tier__cta`}
                    aria-pressed={on}
                    onClick={() => choose(t.id)}
                  >
                    {on ? "Entrada elegida" : `Elegir ${t.short}`}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      </MotionConfig>
    </LazyMotion>
  );
}
