"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Pantalla de carga. Se pinta desde el servidor (aparece al instante) y se
 * levanta como un telón cuando la página está lista: fuentes, imágenes y la
 * primera escena. Mientras está arriba, las animaciones de entrada de la
 * portada esperan en pausa (ver `.splash` en globals.css) para que el usuario
 * las vea completas.
 *
 * Sin JavaScript, el CSS la oculta sola a los pocos segundos.
 */
export default function Splash() {
  const [progress, setProgress] = useState(0.15);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // en desarrollo, ?t=… (capturas de prueba) salta la pantalla de carga
    if (
      process.env.NODE_ENV !== "production" &&
      new URLSearchParams(location.search).has("t")
    ) {
      setDone(true);
      setGone(true);
      return;
    }
    const seen = sessionStorage.getItem("gr27-splash") === "1";
    const minTime = seen ? 250 : 1100; // la primera visita ve la animación completa
    const t0 = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(1);
      const wait = Math.max(0, minTime - (performance.now() - t0));
      window.setTimeout(() => {
        sessionStorage.setItem("gr27-splash", "1");
        setDone(true);
      }, wait + 220);
    };

    const loaded = new Promise<void>((r) =>
      document.readyState === "complete"
        ? r()
        : window.addEventListener("load", () => r(), { once: true }),
    ).then(() => setProgress((p) => Math.max(p, 0.7)));
    const fonts = document.fonts.ready.then(() =>
      setProgress((p) => Math.max(p, 0.45)),
    );

    Promise.all([loaded, fonts]).then(finish);
    const cap = window.setTimeout(finish, 4500); // nunca bloquea más de 4.5 s
    return () => window.clearTimeout(cap);
  }, []);

  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setGone(true), 1000);
    return () => window.clearTimeout(t);
  }, [done]);

  if (gone) return null;

  return (
    <>
      {/* sin JavaScript no hay pantalla de carga y la portada anima normal */}
      <noscript>
        <style>{`.splash{display:none!important}.hero__title,.hero__facts li,.hero__prices li,.hero__actions,.hero__cue,.bird__enter,.world.is-first .layer{animation-play-state:running!important}`}</style>
      </noscript>
      <div
        className={`splash${done ? " is-done" : ""}`}
        role="status"
        aria-live="polite"
        aria-label={done ? undefined : "Cargando GEORISK 2027"}
      >
        <div className="splash__inner">
          <svg className="splash__art" viewBox="0 0 240 140" aria-hidden>
            <circle className="splash__sun" cx="196" cy="34" r="18" />
            <g className="splash__smoke">
              <circle cx="120" cy="40" r="9" />
              <circle cx="128" cy="26" r="12" />
              <circle cx="140" cy="12" r="15" />
            </g>
            <path
              className="splash__volcano"
              pathLength={1}
              d="M8 128 C44 112 78 78 104 52 Q120 42 136 52 C162 78 196 112 232 128"
            />
            <path className="splash__ground" pathLength={1} d="M8 128 H232" />
          </svg>
          <Image
            className="splash__logo"
            src="/img/georisk-wordmark.png"
            alt=""
            width={1576}
            height={392}
            priority
            sizes="240px"
          />
          <div className="splash__bar" aria-hidden>
            <span style={{ transform: `scaleX(${progress})` }} />
          </div>
        </div>
      </div>
    </>
  );
}
