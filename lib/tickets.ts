// ⚠️ PRECIOS DE EJEMPLO: reemplázalos por los oficiales antes de publicar.
export type Ticket = {
  id: "estudiante" | "publico" | "profesional";
  name: string;
  /** Nombre corto para la portada. */
  short: string;
  /** Color de acento de la tarjeta. */
  accent: string;
  price: number; // en quetzales
  detail: string;
  /** Lo que incluye, en viñetas para la tarjeta de precios. */
  includes: string[];
};

export const tickets: Ticket[] = [
  {
    id: "estudiante",
    name: "Estudiante",
    short: "Estudiante",
    accent: "#2E9E78",
    price: 250,
    detail: "Con carné vigente. Todas las conferencias y constancia de participación.",
    includes: ["Todas las conferencias", "Constancia de participación", "Con carné vigente"],
  },
  {
    id: "publico",
    name: "Público general",
    short: "Público general",
    accent: "#E8740C",
    price: 400,
    detail: "Todas las conferencias y constancia de participación.",
    includes: ["Todas las conferencias", "Constancia de participación"],
  },
  {
    id: "profesional",
    name: "Profesional e investigador",
    short: "Profesional",
    accent: "#123C7A",
    price: 650,
    detail: "Conferencias, talleres especializados y constancia con horas acreditables.",
    includes: ["Todas las conferencias", "Talleres especializados", "Constancia con horas acreditables"],
  },
];

export const paymentMethods = [
  { id: "tarjeta", name: "Tarjeta de crédito o débito", detail: "Te enviamos un enlace de pago seguro a tu correo." },
  { id: "transferencia", name: "Transferencia bancaria", detail: "Recibes los datos de la cuenta y subes tu comprobante." },
  { id: "campus", name: "Pago en el campus", detail: "Pagas en caja del Campus Antigua antes del congreso." },
] as const;

export type PaymentMethodId = (typeof paymentMethods)[number]["id"];

export const formatQ = (n: number) =>
  new Intl.NumberFormat("es-GT", { style: "currency", currency: "GTQ", maximumFractionDigits: 0 }).format(n);
