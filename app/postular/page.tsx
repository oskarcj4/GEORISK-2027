import type { Metadata } from "next";
import Link from "next/link";
import ProposalForm from "./ProposalForm";
import { scenes } from "@/lib/scenes";

export const metadata: Metadata = {
  title: "Postularse como expositor | GEORISK 2027 Antigua",
};

export default function PostularPage() {
  const axes = scenes.slice(1, -1).map((s) => ({ id: s.id, title: s.title }));
  return (
    <div className="checkout postular">
      <header className="checkout__head">
        <Link href="/" className="checkout__back">
          Volver al inicio
        </Link>
        <h1>Postularse como expositor</h1>
        <p>Comparte tu investigación en GEORISK 2027. El comité científico revisa cada propuesta.</p>
      </header>
      <div className="checkout__grid">
        <ProposalForm axes={axes} />
        <aside className="summary">
          <div className="summary__card">
            <h2>Qué necesitas</h2>
            <ul className="postular__list">
              <li>Título del trabajo</li>
              <li>Resumen de 50 a 300 palabras</li>
              <li>Eje temático y formato (ponencia o póster)</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
