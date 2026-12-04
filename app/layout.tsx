import type { Metadata, Viewport } from "next";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/800.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "GEORISK 2027 Antigua | Congreso Internacional de Amenazas Naturales",
  description:
    "I Congreso Internacional de Amenazas Naturales y Evaluación de Riesgos. Octubre de 2027, Campus Antigua, Guatemala.",
  openGraph: {
    title: "GEORISK 2027 Antigua",
    description: "Congreso Internacional de Amenazas Naturales y Evaluación de Riesgos.",
    images: ["/img/campus-antigua.webp"],
    locale: "es_GT",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#DCE9FB",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
