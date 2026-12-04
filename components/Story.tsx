"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Quetzal from "./Quetzal";
import Worlds from "./Worlds";
import { scenes, type QuetzalPose, type Reveal } from "@/lib/scenes";
import { event } from "@/lib/event";
import { formatQ, tickets } from "@/lib/tickets";
import { drawQuetzal, easePose, turnAngle, type FlightPose } from "@/lib/quetzal-flight";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Alto de scroll por escena. Más alto = animación más lenta y legible. */
const SEGMENT_VH = 130;
const SEGMENTS = scenes.length - 1;
const restingYaw = ({ sx }: QuetzalPose) => sx === 1 ? Math.PI - 0.28 : 0.28;

/** Zigzag de la falla: la escena del sismo se abre como una grieta. */
const zig = [0, 3, -2, 4, -3, 2, 0];
const faultPoly = (half: number) => {
  const right = zig.map((z, k) => `${50 + z + half}% ${(k / (zig.length - 1)) * 100}%`);
  const left = zig.map((z, k) => `${50 + z - half}% ${(k / (zig.length - 1)) * 100}%`).reverse();
  return `polygon(${[...right, ...left].join(",")})`;
};

/** Forma inicial y final del clip-path de cada transición. */
const reveals: Record<Exclude<Reveal, "none" | "dawn">, [string, string]> = {
  sunburst: ["circle(0% at 74% 37%)", "circle(150% at 74% 37%)"],
  curtain: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"],
  fault: [faultPoly(0), faultPoly(80)],
  eruption: ["circle(0% at 50% 48%)", "circle(150% at 50% 48%)"],
  tide: ["polygon(130% 0%, 160% 0%, 160% 100%, 150% 100%)", "polygon(-40% 0%, 160% 0%, 160% 100%, -20% 100%)"],
  blaze: ["inset(100% 0% 0% 0%)", "inset(0% 0% 0% 0%)"],
  scan: ["inset(0% 100% 0% 0%)", "inset(0% 0% 0% 0%)"],
};

type Pt = readonly [number, number];

// Puntos de paso de cada vuelo entre escenas (fracción de la pantalla).
// En escritorio el texto vive a la izquierda: las rutas se quedan en x ≥ 0.55.
const legs: Record<number, { via: Pt[]; dur?: number; bump?: number }> = {
  1: { via: [[0.7, 0.44], [0.68, 0.2], [0.86, 0.12], [0.94, 0.24]], dur: 0.78, bump: 0.15 }, // rodea el sol
  2: { via: [[0.66, 0.36], [0.62, 0.52], [0.76, 0.62], [0.92, 0.5]], dur: 0.76 }, // bajo las nubes, junto al rayo
  3: { via: [[0.66, 0.34], [0.72, 0.1], [0.92, 0.14]] }, // remonta sobre el corte
  5: { via: [[0.92, 0.46], [0.72, 0.54], [0.62, 0.34]], dur: 0.76, bump: 0.18 }, // roza la cresta de la ola
  6: { via: [[0.66, 0.42], [0.7, 0.16], [0.88, 0.14]] }, // sube sobre el humo
  7: { via: [[0.76, 0.4], [0.92, 0.32], [0.9, 0.12], [0.78, 0.14]], dur: 0.8 }, // orbita el satélite
  8: { via: [[0.9, 0.5], [0.7, 0.62]], dur: 0.7, bump: 0.1 }, // baja a la foto
};

export default function Story() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current!;
      const stage = stageRef.current!;
      const q = gsap.utils.selector(stage);
      const W = () => window.innerWidth;
      const H = () => window.innerHeight;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const worlds = q(".world") as HTMLElement[];
      const bird = q(".bird")[0] as HTMLElement;
      const flip = q(".bird__flip")[0] as HTMLElement;
      const canvas = q(".bird__canvas")[0] as HTMLCanvasElement;
      const context = canvas.getContext("2d");
      const firstPose = scenes[0].quetzal;
      const flight: FlightPose = { yaw: restingYaw(firstPose), pitch: 0, bank: 0 };
      let inView = true;
      let lastBirdTime = -1;

      // Posición final del quetzal: se posa sobre la foto del campus.
      // Se mide una vez por cada refresh (resize), no en cada cuadro.
      let perched: QuetzalPose | null = null;
      const perch = (): QuetzalPose => {
        if (perched) return perched;
        const el = q("[data-perch]")[0] as HTMLElement;
        const r = el.getBoundingClientRect();
        const s = stage.getBoundingClientRect();
        return (perched = {
          x: (r.left - s.left + r.width * 0.78) / W(),
          y: (r.top - s.top - bird.offsetHeight * 0.18) / H(),
          r: 0,
          s: 0.8,
          sx: -1,
        });
      };
      const clearPerch = () => { perched = null; };
      ScrollTrigger.addEventListener("refreshInit", clearPerch);
      const poseOf = (i: number) => (i === scenes.length - 1 ? perch() : scenes[i].quetzal);
      // En pantallas angostas el texto ocupa la parte de arriba: el quetzal
      // vuela más abajo y más cerca del centro para no taparlo.
      const narrow = () => W() < 700;
      const fitX = (x: number) => (narrow() ? Math.min(0.86, Math.max(0.14, 0.5 + (x - 0.62) * 1.3)) : x);
      const fitY = (y: number) => (narrow() && y < 0.56 ? 0.56 + y * 0.3 : y);
      const px = (pt: Pt, raw = false) => [(raw ? pt[0] : fitX(pt[0])) * W(), (raw ? pt[1] : fitY(pt[1])) * H()] as const;

      const setX = gsap.quickSetter(bird, "x", "px");
      const setY = gsap.quickSetter(bird, "y", "px");
      const setR = gsap.quickSetter(bird, "rotation", "deg");
      const setS = gsap.quickSetter(bird, "scale");
      let facing: number = scenes[0].quetzal.sx;
      const face = (sx: number) => {
        if (sx === facing) return;
        facing = sx;
        flip.style.transform = `scaleX(${sx})`;
      };
      gsap.set(bird, { xPercent: -50, yPercent: -50 });
      const p0 = px([scenes[0].quetzal.x, scenes[0].quetzal.y]);
      setX(p0[0]);
      setY(p0[1]);
      setR(scenes[0].quetzal.r);
      setS(scenes[0].quetzal.s * (narrow() ? 0.85 : 1));
      flip.style.transform = `scaleX(${facing})`;

      const tl = gsap.timeline({
        defaults: { ease: "none", immediateRender: false },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: reduce ? true : 0.8,
          invalidateOnRefresh: true,
        },
      });

      function paintBird() {
        const time = tl.time();
        if (!context || !inView || document.hidden || time === lastBirdTime) return;
        lastBirdTime = time;
        const fold = easePose((time - 7.55) / 0.33);
        drawQuetzal(context, flight, reduce ? 0.18 : time, fold);
        bird.classList.add("has-3d-quetzal");
      }

      // Ayudantes: todos los tweens son fromTo con valores explícitos, así el
      // scroll hacia atrás devuelve exactamente cada estado anterior.
      const show = (t: gsap.TweenTarget, at: number, dur = 0.2, to = 1) =>
        tl.fromTo(t, { autoAlpha: 0 }, { autoAlpha: to, duration: dur }, at);
      const hide = (t: gsap.TweenTarget, at: number, dur = 0.15, from = 1) =>
        tl.fromTo(t, { autoAlpha: from }, { autoAlpha: 0, duration: dur }, at);
      const draw = (t: gsap.TweenTarget, at: number, dur: number, ease = "power1.inOut") =>
        tl.fromTo(t, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease }, at);
      const textIn = (i: number, at: number) => {
        const block = q(`[data-scene="${i}"]`)[0];
        show(block, at, 0.1);
        tl.fromTo(
          block.querySelectorAll(".line > *"),
          { yPercent: 110, rotation: 2.5, transformOrigin: "0% 100%" },
          { yPercent: 0, rotation: 0, duration: 0.34, stagger: 0.06, ease: "expo.out" },
          at,
        );
      };
      const textOut = (i: number, at: number) => hide(q(`[data-scene="${i}"]`)[0], at, 0.1);
      // Vuelo por ruta: curva Catmull-Rom que pasa por puntos de paso
      // (rodea el sol, pasa bajo las nubes, sale del cráter…). La velocidad es
      // constante a lo largo de la curva; el ave mira hacia donde va, se ladea
      // según la pendiente y se acerca o aleja (bump) a mitad del trayecto.
      const route = (
        from: () => QuetzalPose,
        via: Pt[],
        to: () => QuetzalPose,
        at: number,
        dur = 0.72,
        bump = 0.12,
      ) => {
        let key = "";
        let pts: (readonly [number, number])[] = [];
        let lens: number[] = [];
        const build = () => {
          const a = from();
          const b = to();
          const k = `${W()}x${H()}:${a.x},${a.y}:${b.x},${b.y}`;
          if (k === key) return;
          key = k;
          const raw = (v: QuetzalPose) => v === perched;
          pts = [px([a.x, a.y], raw(a)), ...via.map((v) => px(v)), px([b.x, b.y], raw(b))];
          // longitud acumulada, para recorrer la curva a velocidad constante
          lens = [0];
          let prev = pts[0];
          for (let k2 = 1; k2 <= 64; k2++) {
            const c = at2(k2 / 64);
            lens.push(lens[k2 - 1] + Math.hypot(c[0] - prev[0], c[1] - prev[1]));
            prev = c;
          }
        };
        const cr = (p0: number, p1: number, p2: number, p3: number, t: number) =>
          0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
        const at2 = (u: number) => {
          const n = pts.length - 1;
          const f = Math.min(n - 1e-6, Math.max(0, u * n));
          const i = Math.floor(f);
          const t = f - i;
          const P = (j: number) => pts[Math.min(n, Math.max(0, j))];
          const [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
          return [cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t)] as const;
        };
        // progreso por distancia → parámetro de la curva
        const uOf = (p: number) => {
          const L = lens[lens.length - 1] * p;
          let k2 = 1;
          while (k2 < lens.length - 1 && lens[k2] < L) k2++;
          const seg = lens[k2] - lens[k2 - 1] || 1;
          return (k2 - 1 + (L - lens[k2 - 1]) / seg) / 64;
        };
        const proxy = { p: 0 };
        tl.fromTo(
          proxy,
          { p: 0 },
          {
            p: 1,
            duration: dur,
            ease: "sine.inOut",
            onUpdate: () => {
              build();
              const a = from();
              const b = to();
              const p = proxy.p;
              const u = uOf(p);
              const [x, y] = at2(u);
              const [x2, y2] = at2(Math.min(1, u + 0.01));
              const [x1, y1] = at2(Math.max(0, u - 0.01));
              const dx = x2 - x1;
              const dy = y2 - y1;
              const arc = Math.sin(Math.PI * p);
              let rotation = a.r + (b.r - a.r) * p;
              if (context) {
                const key = Math.atan2(0.34 + 0.18 * arc, -dx / (Math.hypot(dx, dy) || 1));
                const enter = turnAngle(restingYaw(a), key, easePose(p / 0.24));
                flight.yaw = turnAngle(enter, restingYaw(b), easePose((p - 0.75) / 0.25));
                flight.pitch = gsap.utils.clamp(-0.34, 0.34, Math.atan2(dy, Math.abs(dx) + 1e-3) * 0.38) * arc;
                flight.bank = Math.sin(flight.yaw * 2) * 0.32 * arc;
              } else {
                if (p < 0.04) face(a.sx);
                else if (p > 0.9) face(b.sx);
                else if (Math.abs(dx) > 2) face(dx > 0 ? 1 : -1);
                const pitch = Math.atan2(dy, Math.abs(dx) + 1e-3) * 0.55 * 180 / Math.PI;
                rotation += gsap.utils.clamp(-30, 30, pitch * facing) * arc;
              }
              setX(x);
              setY(y);
              setR(rotation);
              setS((a.s + (b.s - a.s) * p) * (1 + bump * arc) * (narrow() ? 0.85 : 1));
            },
          },
          at,
        );
      };

      // ---- Transición entre mundos: cada escena entra con su propia forma ----
      textOut(0, 0.02);
      if (!reduce) {
        tl.fromTo(".is-first .campus-artwork", { scale: 1 }, { scale: 1.05, svgOrigin: "800 450", duration: 0.66 }, 0);
        tl.fromTo(".w-antigua--warm .campus-artwork", { scale: 1.05 }, { scale: 1, svgOrigin: "800 450", duration: 0.95 }, 7);
      }
      for (let i = 1; i < scenes.length; i++) {
        const t0 = i - 1;
        const prev = worlds[i - 1];
        const next = worlds[i];
        const kind = scenes[i].reveal;

        tl.fromTo(next, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001 }, t0);
        if (kind === "dawn") {
          tl.fromTo(next, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }, t0);
        } else if (kind !== "none") {
          const [a, b] = reveals[kind];
          tl.fromTo(next, { clipPath: a }, { clipPath: b, duration: 0.5, ease: "power2.inOut" }, t0);
        }
        // el mundo que se va retrocede un poco: da profundidad al corte
        tl.fromTo(prev, { scale: 1, yPercent: 0 }, { scale: 1.06, yPercent: -2, duration: 0.5, ease: "power1.in" }, t0);
        tl.fromTo(prev, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.001 }, t0 + 0.5);
        // paralaje de entrada: las capas cercanas viajan más que las lejanas
        next.querySelectorAll<SVGElement>(".layer").forEach((layer) => {
          const d = Number(layer.dataset.depth ?? 0.5);
          tl.fromTo(layer, { y: 90 * d }, { y: 0, duration: 0.8, ease: "expo.out" }, t0 + 0.05);
        });

        // el paso sismo → volcán tiene vuelo propio (se mete en la falla y sale del cráter)
        const leg = legs[i];
        if (leg) route(() => poseOf(i - 1), leg.via, () => poseOf(i), t0 + 0.08, leg.dur, leg.bump);
        textIn(i, t0 + 0.42);
        if (i < scenes.length - 1) textOut(i, t0 + 0.97);
      }

      // ---- Deriva de cámara: mientras se lee cada escena las capas siguen
      // subiendo un poco (las cercanas más), así el paisaje nunca se congela.
      // Empieza justo cuando termina el paralaje de entrada y sigue durante la salida.
      worlds.forEach((w, i) => {
        if (i === worlds.length - 1) return;
        const start = i === 0 ? 0 : i - 0.15;
        w.querySelectorAll<SVGElement>(".layer").forEach((layer) => {
          const d = Number(layer.dataset.depth ?? 0.5);
          tl.fromTo(layer, { y: 0 }, { y: -36 * d, duration: i + 0.5 - start, ease: "none" }, start);
        });
      });

      // ---- 1. Cambio climático: el sol sube y crece, el termómetro se llena ----
      tl.fromTo(".cl-sun-group", { y: 140, scale: 0.7, svgOrigin: "1180 330" }, { y: 0, scale: 1, duration: 0.6, ease: "power2.out" }, 0.1);
      if (!reduce) {
        tl.fromTo(".cl-solar-detail", { rotation: -18 }, { rotation: 9, svgOrigin: "1180 330", duration: 0.73, ease: "sine.inOut" }, 0.15);
      }
      tl.fromTo(".cl-mercury", { scaleY: 0.12, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.6, ease: "power1.inOut" }, 0.35);

      // ---- 2. Tormenta: las nubes se cierran, cae el rayo, el río crece ----
      q(".st-cloud").forEach((c, k) => {
        tl.fromTo(c, { x: (k % 2 ? 1 : -1) * 260 }, { x: 0, duration: 0.6, ease: "power2.out" }, 1.05);
      });
      tl.fromTo(".st-river", { y: 60 }, { y: -26, duration: 0.7, ease: "power1.inOut" }, 1.25);
      draw(".st-bolt", 1.55, 0.05, "none");
      show(".flash", 1.56, 0.02, 0.8);
      hide(".flash", 1.58, 0.08, 0.8);
      hide(".st-bolt", 1.66, 0.1);
      show(".flash", 1.74, 0.02, 0.6);
      hide(".flash", 1.76, 0.1, 0.6);

      // ---- 3. Sismo: el sismograma se dibuja, la falla se abre y un bloque cae ----
      draw(".qk-seismo", 2.1, 0.6);
      draw(".qk-fault", 2.35, 0.25);
      tl.fromTo(".qk-block--r", { y: 0, x: 0 }, { y: 22, x: -8, duration: 0.2, ease: "power3.out" }, 2.55);

      // el quetzal se lanza al hipocentro y sale por el cráter del volcán
      const dive: QuetzalPose = { x: 0.47, y: 0.84, r: 40, s: 0.2, sx: -1 };
      const crater: QuetzalPose = { x: 0.5, y: 0.48, r: -30, s: 0.2, sx: 1 };
      route(() => scenes[3].quetzal, [[0.66, 0.46]], () => dive, 2.7, 0.26, -0.2);
      hide(bird, 2.94, 0.03);
      show(bird, 3.3, 0.03);
      route(() => crater, [[0.56, 0.3], [0.64, 0.16], [0.76, 0.14]], () => scenes[4].quetzal, 3.3, 0.62, 0.2);

      // ---- 4. Volcán: la columna eruptiva crece y la lava baja por el flanco ----
      tl.fromTo(".vo-plume", { scale: 0.15, svgOrigin: "800 430" }, { scale: 1, duration: 0.7, ease: "expo.out" }, 3.15);
      tl.fromTo(".vo-crater", { scale: 0.4, svgOrigin: "800 430" }, { scale: 1, duration: 0.3, ease: "power2.out" }, 3.1);
      // cada colada tiene dos trazos (resplandor y núcleo) que se dibujan juntos
      q(".vo-lava").forEach((p, k) => draw(p, 3.35 + (k % 3) * 0.08, 0.5, "power1.out"));

      // ---- 5. Tsunami: la ola entra desde mar abierto y se eleva sobre la costa ----
      tl.fromTo(".ts-wave", { x: 1100 }, { x: 0, duration: 0.8, ease: "power2.out" }, 4.15);
      tl.fromTo(".ts-wave", { scaleY: 0.4, svgOrigin: "1100 900" }, { scaleY: 1, duration: 0.6, ease: "power2.out" }, 4.15);

      // ---- 6. Incendio: las llamas suben y el helicóptero cruza con agua ----
      tl.fromTo(".fi-flames", { scaleY: 0, svgOrigin: "800 770" }, { scaleY: 1, duration: 0.5, ease: "power2.out" }, 5.2);
      tl.fromTo(".fi-heli", { x: 520 }, { x: -1500, duration: 1.2, ease: "none" }, 5.3);

      // ---- 7. Resiliencia: la red de sensores se enciende ----
      if (!reduce) {
        tl.fromTo(".re-sat-model", { rotation: -23, scale: 0.83 }, { rotation: 8, scale: 1, svgOrigin: "0 0", duration: 0.85, ease: "sine.inOut" }, 6.05);
      }
      tl.fromTo(".re-links path", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, stagger: 0.08 }, 6.4);
      draw(".re-pulse", 6.3, 0.6);

      // ---- 8. Registro ----
      tl.fromTo(
        ".photo__inner",
        { clipPath: "inset(100% 0% 0% 0% round 22px)" },
        { clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 0.35, ease: "power2.out" },
        7.4,
      );
      tl.set({}, {}, SEGMENTS); // mantiene la última escena hasta el final del scroll

      // ---- Bucles CSS: solo corren mientras su mundo está en pantalla ----
      const live = worlds.map((_, i) => [Math.max(0, i - 1), i + 0.52] as const);
      const loops: [string, number, number][] = [
        ["is-rain", 1.1, 2.1],
        ["is-quake", 2.58, 2.9],
      ];
      const state = new Map<string, boolean>();
      const sync = () => {
        const t = tl.time();
        worlds.forEach((w, i) => {
          const on = t >= live[i][0] && t <= live[i][1];
          const key = `w${i}`;
          if (state.get(key) !== on) {
            state.set(key, on);
            w.classList.toggle("is-live", on);
          }
        });
        for (const [cls, a, b] of loops) {
          const on = t >= a && t <= b;
          if (state.get(cls) !== on) {
            state.set(cls, on);
            stage.classList.toggle(cls, on);
          }
        }
        paintBird();
      };
      tl.eventCallback("onUpdate", sync);
      sync();

      // Fuera de pantalla (ya en la sección de precios) no corre ningún bucle.
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        stage.classList.toggle("is-off", !inView);
        paintBird();
      });
      io.observe(stage);
      document.addEventListener("visibilitychange", paintBird);

      // ---- Depuración (solo en desarrollo): ?t=3.5 congela el recorrido en ese punto
      // y escribe en <body data-overlap> si el quetzal o la barra tapan el texto.
      if (process.env.NODE_ENV !== "production") {
        const t = new URLSearchParams(window.location.search).get("t");
        if (t !== null) {
          tl.scrollTrigger?.disable(false);
          q(".bird__enter").forEach((el) => ((el as HTMLElement).style.animation = "none"));
          tl.progress(Math.min(1, Number(t) / SEGMENTS));
          sync();
          // espera a que termine la entrada del quetzal (bird-in, 1.6 s) antes de medir
          setTimeout(() => {
            const box = (el: Element | null | undefined) => el?.getBoundingClientRect();
            const hit = (a?: DOMRect, b?: DOMRect) =>
              !!a && !!b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            const i = Math.ceil(Number(t));
            const text = q(`[data-scene="${i}"]`)[0];
            const birdBox = box(q(".has-3d-quetzal .bird__canvas, .bird:not(.has-3d-quetzal) .quetzal")[0]);
            const nav = box(document.querySelector(".navbar"));
            const parts = Array.from(text?.querySelectorAll(".line, .hero__title, .hero__facts, .hero__prices, .hero__actions, .photo") ?? []);
            const hits = parts.filter((p) => hit(birdBox, box(p)) || hit(nav, box(p))).map((p) => p.className);
            const out = parts
              .filter((p) => {
                const r = box(p)!;
                return r.bottom > H() || r.right > W() || r.left < 0;
              })
              .map((p) => p.className);
            const bb = birdBox && [birdBox.left, birdBox.top, birdBox.right, birdBox.bottom].map(Math.round);
            document.body.dataset.overlap = JSON.stringify({ t, hits, offscreen: out, bird: bb });
          }, 2200);
        }
      }
      return () => {
        io.disconnect();
        ScrollTrigger.removeEventListener("refreshInit", clearPerch);
        document.removeEventListener("visibilitychange", paintBird);
        bird.classList.remove("has-3d-quetzal");
      };
    },
    { scope: stageRef },
  );

  const last = scenes[scenes.length - 1];

  return (
    <section
      id="recorrido"
      ref={rootRef}
      className="story"
      style={{ height: `calc(${SEGMENTS * SEGMENT_VH}svh + 100svh)` }}
      aria-label="Recorrido por las amenazas naturales que aborda el congreso"
    >
      <div ref={stageRef} className="stage">
        <Worlds />
        <div className="rain" aria-hidden>
          <div className="rain__sheet rain__sheet--far" />
          <div className="rain__sheet" />
        </div>
        <div className="grain" aria-hidden />
        <div className="flash" aria-hidden />

        <div className="copy">
          <header className="scene scene--hero" data-scene={0}>
            <h1 className="hero__title">
              <Image
                src="/img/georisk-wordmark.png"
                alt="GEORISK 2027 Antigua: I Congreso Internacional de Amenazas Naturales y Evaluación de Riesgos"
                width={1576}
                height={392}
                priority
                sizes="(max-width: 700px) 88vw, 600px"
              />
            </h1>
            <ul className="hero__facts" aria-label="Fecha, horario y lugar">
              <li>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
                  <path d="M3.5 10h17M8 3v4M16 3v4" />
                </svg>
                <time dateTime={event.startISO}>{event.dates}</time>
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <circle cx="12" cy="12" r="8.5" />
                  <path d="M12 7.5V12l3 2" />
                </svg>
                {event.hours}
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
                  <circle cx="12" cy="10" r="2.4" />
                </svg>
                {event.place}
              </li>
            </ul>
            <ul className="hero__prices" aria-label="Precios de inscripción">
              {tickets.map((t, k) => (
                <li key={t.id} style={{ "--i": k, "--accent": t.accent } as CSSProperties}>
                  <Link
                    href={`/checkout?tipo=${t.id}`}
                    className={`chip-price${t.id === "profesional" ? " chip-price--featured" : ""}`}
                    aria-label={`Registrarse como ${t.name}: ${formatQ(t.price)}`}
                  >
                    <span className="chip-price__name">{t.short}</span>
                    <span className="chip-price__amount">{formatQ(t.price)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="hero__actions">
              <Link href="/checkout" className="btn btn--primary btn--lg">
                Registrarse
              </Link>
              <Link href="/postular" className="btn btn--tinted btn--lg">
                Postularse como expositor
              </Link>
            </div>
            <p className="hero__cue">
              <span className="hero__cue-bar" aria-hidden />
              Desliza y sigue al quetzal por cada amenaza
            </p>
          </header>

          {scenes.slice(1, -1).map((s, k) => (
            <article
              key={s.id}
              className={`scene${/^#[EF]/i.test(s.ink) ? " scene--on-dark" : ""}`}
              data-scene={k + 1}
              style={{ color: s.ink }}
            >
              <p className="scene__eyebrow line">
                <span>
                  Eje {k + 1} de {scenes.length - 2}
                </span>
              </p>
              <h2 className="scene__title line">
                <span>{s.title}</span>
              </h2>
              <p className="scene__body line">
                <span>{s.body}</span>
              </p>
            </article>
          ))}

          <section className="scene scene--final" data-scene={scenes.length - 1} aria-labelledby="registro-titulo">
            <div className="final__text">
              <h2 id="registro-titulo" className="scene__title line">
                <span>{last.title}</span>
              </h2>
              <p className="scene__body line">
                <span>{last.body}</span>
              </p>
              <dl className="facts line">
                <div>
                  <dt>Fecha</dt>
                  <dd>
                    <time dateTime={event.startISO}>{event.dates}</time> · {event.hours}
                  </dd>
                </div>
                <div>
                  <dt>Lugar</dt>
                  <dd>{event.place}</dd>
                </div>
              </dl>
              <div className="line">
                <div className="final__actions">
                  <Link href="/checkout" className="btn btn--primary">
                    Registrarse
                  </Link>
                  <a href="#precios" className="btn btn--tinted">
                    Ver precios
                  </a>
                </div>
              </div>
            </div>
            <figure className="photo" data-perch>
              <div className="photo__inner">
                <Image
                  src="/img/campus-antigua.webp"
                  alt="Plaza del Campus Antigua con un volcán al fondo"
                  fill
                  sizes="(max-width: 900px) 90vw, 40vw"
                />
              </div>
              <figcaption>
                <Image src="/img/in3.png" alt="in3" width={40} height={28} style={{ height: "auto" }} />
                Organiza el Instituto de Investigaciones de Ingeniería, Matemática y Ciencias Físicas
              </figcaption>
            </figure>
          </section>
        </div>

        <div className="bird" aria-hidden>
          <div className="bird__enter">
            <div className="bird__flip">
              <Quetzal />
            </div>
            <canvas className="bird__canvas" width={600} height={370} />
          </div>
        </div>
      </div>
    </section>
  );
}
