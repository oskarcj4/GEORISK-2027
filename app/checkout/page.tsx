import type { Metadata } from "next";
import CheckoutForm from "./CheckoutForm";
import { tickets } from "@/lib/tickets";

export const metadata: Metadata = {
  title: "Registro | GEORISK 2027 Antigua",
};

type Props = { searchParams: Promise<{ tipo?: string }> };

// Se renderiza en el servidor en cada visita para respetar ?tipo=estudiante, etc.
export default async function CheckoutPage({ searchParams }: Props) {
  const { tipo } = await searchParams;
  const initial = tickets.some((t) => t.id === tipo) ? (tipo as (typeof tickets)[number]["id"]) : "profesional";

  return (
    <div className="checkout checkout--reg">
      <CheckoutForm tickets={tickets} initial={initial} />
    </div>
  );
}
