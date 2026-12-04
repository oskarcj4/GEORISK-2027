import type { CSSProperties } from "react";
import Link from "next/link";
import { formatQ, tickets } from "@/lib/tickets";


/** Cuotas de inscripción. Cada tarjeta lleva al checkout con su tipo preseleccionado. */
export default function Pricing() {
  return (
    <section id="precios" className="pricing" aria-labelledby="precios-titulo">
      <div className="pricing__head">
        <p className="pricing__eyebrow">Inscripción</p>
        <h2 id="precios-titulo">Precios</h2>
        <p>Todas las cuotas incluyen las conferencias magistrales y constancia de participación.</p>
      </div>
      <ul className="pricing__grid">
        {tickets.map((t) => (
          <li
            key={t.id}
            className={`price${t.id === "profesional" ? " price--featured" : ""}`}
            style={{ "--accent": t.accent } as CSSProperties}
          >
            {t.id === "profesional" && <span className="price__badge">Más completo</span>}
            <h3 className="price__name">{t.name}</h3>
            <p className="price__amount">
              {formatQ(t.price)}
              <span> por persona</span>
            </p>
            <p className="price__detail">{t.detail}</p>
            <Link
              href={`/checkout?tipo=${t.id}`}
              className={`btn ${t.id === "profesional" ? "btn--primary" : "btn--tinted"} price__cta`}
              aria-label={`Registrarse como ${t.name}, ${formatQ(t.price)}`}
            >
              Elegir
            </Link>
          </li>
        ))}
      </ul>
      <aside className="pricing__call">
        <div>
          <h3>¿Quieres presentar tu investigación?</h3>
          <p>Postula una ponencia o póster en cualquiera de los siete ejes temáticos.</p>
        </div>
        <Link href="/postular" className="btn btn--tinted">
          Postularse como expositor
        </Link>
      </aside>
    </section>
  );
}
