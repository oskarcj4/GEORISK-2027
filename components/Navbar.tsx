import Image from "next/image";
import Link from "next/link";

/**
 * Barra fija de vidrio: es la capa funcional, así que es lo único con desenfoque
 * (el contenido usa superficies opacas). Una sola acción prominente (Registrarse)
 * y una secundaria teñida (Postularse), como pide la jerarquía de botones.
 */
export default function Navbar() {
  return (
    <header className="navbar">
      <nav className="navbar__inner" aria-label="Principal">
        <Link className="navbar__brand" href="/" aria-label="GEORISK 2027, inicio">
          <Image src="/img/in3.png" alt="" width={34} height={24} priority style={{ height: "auto" }} />
          <span>GEORISK 2027</span>
        </Link>
        <ul className="navbar__links">
          <li>
            <a href="#recorrido">Ejes temáticos</a>
          </li>
          <li>
            <a href="#precios">Precios</a>
          </li>
        </ul>
        <div className="navbar__actions">
          <Link href="/postular" className="btn btn--tinted btn--sm navbar__secondary">
            Postularse
          </Link>
          <Link href="/checkout" className="btn btn--primary btn--sm">
            Registrarse
          </Link>
        </div>
      </nav>
    </header>
  );
}
