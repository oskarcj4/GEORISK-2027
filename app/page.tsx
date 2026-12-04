import Story from "@/components/Story";
import Navbar from "@/components/Navbar";
import Pricing from "@/components/Pricing";
import SmoothScroll from "@/components/SmoothScroll";
import Splash from "@/components/Splash";
import { scenes } from "@/lib/scenes";

// Página estática: Next la genera en el servidor durante el build (SSG),
// así el HTML completo, con textos e imágenes, llega antes que el JavaScript.
export const dynamic = "force-static";

export default function Home() {
  return (
    <>
      <Splash />
      <SmoothScroll />
      <Navbar />
      <main>
        <Story />
        <Pricing />
        {/* Índice de temas para lectores de pantalla y buscadores */}
        <section className="sr-only" aria-label="Temas del congreso">
          <ul>
            {scenes.slice(1, -1).map((s) => (
              <li key={s.id}>
                {s.title}: {s.body}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer className="footer">
        <p>GEORISK 2027 · Instituto de Investigaciones de Ingeniería, Matemática y Ciencias Físicas (in3)</p>
      </footer>
    </>
  );
}
