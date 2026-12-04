"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Quetzal from "./Quetzal";
import CampusScene from "./CampusScene";
import { attachCampusWeather, campusCover } from "@/lib/campus-weather";
import { scenes, type QuetzalPose } from "@/lib/scenes";
import { event } from "@/lib/event";
import { formatQ, tickets } from "@/lib/tickets";
import { drawQuetzal, easePose, turnAngle, type FlightPose } from "@/lib/quetzal-flight";
import { attachStoryPlayback } from "@/lib/story-playback";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Alto de scroll por escena. Más alto = animación más lenta y legible. */
const SEGMENT_VH = 130;
const SEGMENTS = scenes.length - 1;
// La transición ya terminó y el texto todavía está visible en cada parada.
const STOPS = [0, ...scenes.slice(1, -1).map((_, index) => (index + 0.87) / SEGMENTS), 1];
const restingYaw = ({ sx }: QuetzalPose) => sx === 1 ? Math.PI - 0.28 : 0.28;
const CAMPUS_DOOR = { x: 825, y: 548 };
const LAB_VISIBLE = 6.72;
const LAB_EXIT = 7.01;
const CAMPUS_RETURN = 7.34;

type Pt = readonly [number, number];
type RoutePose = QuetzalPose & { stageCoordinates?: boolean };

// Puntos de paso de cada vuelo entre escenas (fracción de la pantalla).
// En escritorio el texto vive a la izquierda: las rutas se quedan en x ≥ 0.55.
const legs: Record<number, { via: Pt[]; dur?: number; bump?: number }> = {
  1: { via: [[0.7, 0.44], [0.68, 0.2], [0.86, 0.12], [0.94, 0.24]], dur: 0.78, bump: 0.15 }, // rodea el sol
  2: { via: [[0.66, 0.36], [0.62, 0.52], [0.76, 0.62], [0.92, 0.5]], dur: 0.76 }, // bajo las nubes, junto al rayo
  3: { via: [[0.66, 0.34], [0.72, 0.1], [0.92, 0.14]] }, // remonta sobre el corte
  4: { via: [[0.64, 0.46], [0.60, 0.30], [0.74, 0.17]], dur: 0.78, bump: 0.16 },
  5: { via: [[0.92, 0.46], [0.72, 0.54], [0.62, 0.34]], dur: 0.76, bump: 0.18 }, // pasa cerca de la fuente
  6: { via: [[0.66, 0.42], [0.7, 0.16], [0.88, 0.14]] }, // sube sobre el humo
};

export default function Story() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current!;
      const stage = stageRef.current!;
      const q = gsap.utils.selector(stage);
      const W = () => stage.clientWidth;
      const H = () => stage.clientHeight;
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      let playback: ReturnType<typeof attachStoryPlayback> | undefined;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const weather = attachCampusWeather(q(".campus-scene")[0] as HTMLElement);
      const exterior = q(".campus-view")[0] as HTMLElement;
      const laboratory = q(".campus-lab")[0] as HTMLElement;
      const photo = q("[data-photo]")[0] as HTMLElement;
      const bird = q(".bird")[0] as HTMLElement;
      const drift = q(".bird__drift")[0] as HTMLElement;
      const flip = q(".bird__flip")[0] as HTMLElement;
      const canvas = q(".bird__canvas")[0] as HTMLCanvasElement;
      const context = canvas.getContext("2d");
      const firstPose = scenes[0].quetzal;
      const flight: FlightPose = { yaw: restingYaw(firstPose), pitch: 0, bank: 0 };
      let inView = true;
      let birdFrame = 0;
      let lastFrame = 0;
      let lastDraw = 0;
      let wingTime = 0;
      let ambientPaused = false;
      let weatherVisible = true;
      let closingPose: RoutePose;
      let bounds = { width: W(), height: H(), birdWidth: bird.offsetWidth };
      const anchor = { x: 0, y: 0, scale: 1, rotation: 0 };
      // En pantallas angostas el texto ocupa la parte de arriba: el quetzal
      // vuela más abajo y más cerca del centro para no taparlo.
      const narrow = () => W() < 700;
      const fitX = (x: number) => (narrow() ? Math.min(0.86, Math.max(0.14, 0.5 + (x - 0.62) * 1.3)) : x);
      const fitY = (y: number) => (narrow() && y < 0.56 ? 0.56 + y * 0.3 : y);
      const px = (pt: Pt, raw = false) => [(raw ? pt[0] : fitX(pt[0])) * W(), (raw ? pt[1] : fitY(pt[1])) * H()] as const;
      const door = () => {
        const fit = campusCover(W(), H());
        return [fit.x + CAMPUS_DOOR.x * fit.scale, fit.y + CAMPUS_DOOR.y * fit.scale] as const;
      };
      const doorPosition = (): RoutePose => {
        const [x, y] = door();
        return { x: x / W(), y: y / H(), r: -5, s: 0.13, sx: -1, stageCoordinates: true };
      };
      const roomEntry = (): RoutePose => ({
        x: narrow() ? 0.14 : 0.45, y: narrow() ? 0.65 : 0.48, r: -9, s: 0.20, sx: 1, stageCoordinates: true,
      });
      const roomFlight = (): RoutePose => ({
        x: narrow() ? 0.71 : 0.68, y: narrow() ? 0.52 : 0.49, r: -5, s: 0.85, sx: 1, stageCoordinates: true,
      });
      const photoPosition = (): RoutePose => closingPose;

      const setX = gsap.quickSetter(bird, "x", "px");
      const setY = gsap.quickSetter(bird, "y", "px");
      const setR = gsap.quickSetter(bird, "rotation", "deg");
      const setS = gsap.quickSetter(bird, "scale");
      function setFlightAnchor(x: number, y: number, rotation: number, scale: number) {
        Object.assign(anchor, { x, y, rotation, scale });
        setX(x);
        setY(y);
        setR(rotation);
        setS(scale);
      }
      let facing: number = scenes[0].quetzal.sx;
      const face = (sx: number) => {
        if (sx === facing) return;
        facing = sx;
        flip.style.transform = `scaleX(${sx})`;
      };
      gsap.set(bird, { xPercent: -50, yPercent: -50 });
      const p0 = px([scenes[0].quetzal.x, scenes[0].quetzal.y]);
      setFlightAnchor(p0[0], p0[1], firstPose.r, firstPose.s * (narrow() ? 0.85 : 1));
      flip.style.transform = `scaleX(${facing})`;

      const nextStop = ScrollTrigger.snapDirectional(STOPS);
      const tl = gsap.timeline({
        defaults: { ease: "none", immediateRender: false },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: motion.matches ? true : 0.8,
          snap: {
            snapTo: (progress, trigger) => {
              if (playback?.blocksSnap() || !trigger) return progress;
              const tolerance = 6 / Math.max(1, trigger.end - trigger.start);
              return nextStop(progress, trigger.direction, tolerance);
            },
            inertia: false,
            delay: 0.12,
            duration: motion.matches ? { min: 0.10, max: 0.24 } : { min: 0.42, max: 0.82 },
            ease: "power2.inOut",
          },
          invalidateOnRefresh: true,
        },
      });

      function scheduleBird() {
        if (inView && !document.hidden && !birdFrame) birdFrame = requestAnimationFrame(paintBird);
      }

      function flyWithinChapter(time: number, reduce: boolean, aroundDoor: number): FlightPose {
        const { width, height, birdWidth } = bounds;
        const mobile = width < 700;
        const angle = wingTime * 0.73;
        const freedom = 1 - aroundDoor;
        const reachX = Math.min(width * (mobile ? 0.15 : 0.12), 145) * freedom;
        const reachY = Math.min(height * 0.09, 69) * freedom;
        const margin = birdWidth * anchor.scale * 0.36 + 10;
        const minX = Math.min(anchor.x, mobile ? margin : width * (time < 0.25 ? 0.76 : 0.51));
        const maxX = Math.max(anchor.x, width - margin);
        const minY = Math.min(anchor.y, mobile ? height * 0.52 : margin + 56);
        const maxY = Math.max(anchor.y, height - margin - 46);
        const dx = gsap.utils.clamp(minX, maxX, anchor.x + Math.sin(angle) * reachX) - anchor.x;
        const dy = gsap.utils.clamp(minY, maxY, anchor.y + Math.sin(angle * 2 - 0.7) * reachY) - anchor.y;
        const rotation = anchor.rotation * Math.PI / 180;
        const x = (dx * Math.cos(rotation) + dy * Math.sin(rotation)) / anchor.scale;
        const y = (-dx * Math.sin(rotation) + dy * Math.cos(rotation)) / anchor.scale;
        drift.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
        const horizontal = Math.cos(angle);
        const vertical = Math.cos(angle * 2 - 0.7);
        const heading = Math.atan2(0.54, -horizontal);
        return {
          yaw: turnAngle(flight.yaw, heading, freedom * 0.82),
          pitch: flight.pitch + vertical * freedom * (reduce ? 0.045 : 0.095),
          bank: flight.bank + Math.sin(angle) * freedom * (reduce ? 0.06 : 0.14),
        };
      }

      function paintBird(now: number) {
        birdFrame = 0;
        if (!inView || document.hidden) return;
        const reduce = motion.matches;
        const activeWings = !ambientPaused;
        if (lastFrame && activeWings) wingTime += Math.min((now - lastFrame) / 1000, 0.05) * (reduce ? 0.42 : 1);
        lastFrame = now;
        if (!activeWings || !lastDraw || now - lastDraw >= 30) {
          const time = tl.time();
          const enterTuck = easePose((time - 6.23) / 0.29) * (1 - easePose((time - 6.68) / 0.17));
          const exitTuck = easePose((time - 6.97) / 0.23) * (1 - easePose((time - 7.30) / 0.23));
          const aroundDoor = Math.max(enterTuck, exitTuck);
          const pose = flyWithinChapter(time, reduce, aroundDoor);
          if (context) {
            const fold = Math.max(reduce ? 0.24 : 0, 0.35 * aroundDoor);
            drawQuetzal(context, pose, wingTime, fold, reduce ? 0 : 4 * Math.sin(wingTime * 4.1));
            bird.classList.add("has-3d-quetzal");
          }
          lastDraw = now;
        }
        if (activeWings) scheduleBird();
      }

      function updateBirdActivity() {
        cancelAnimationFrame(birdFrame);
        birdFrame = lastFrame = lastDraw = 0;
        scheduleBird();
      }

      // Ayudantes: todos los tweens son fromTo con valores explícitos, así el
      // scroll hacia atrás devuelve exactamente cada estado anterior.
      const show = (t: gsap.TweenTarget, at: number, dur = 0.2, to = 1) =>
        tl.fromTo(t, { autoAlpha: 0 }, { autoAlpha: to, duration: dur }, at);
      const hide = (t: gsap.TweenTarget, at: number, dur = 0.15, from = 1) =>
        tl.fromTo(t, { autoAlpha: from }, { autoAlpha: 0, duration: dur }, at);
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
        from: () => RoutePose,
        via: Pt[],
        to: () => RoutePose,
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
          pts = [px([a.x, a.y], a.stageCoordinates), ...via.map((v) => px(v)), px([b.x, b.y], b.stageCoordinates)];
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
              setFlightAnchor(x, y, rotation, (a.s + (b.s - a.s) * p) * (1 + bump * arc) * (narrow() ? 0.85 : 1));
            },
          },
          at,
        );
      };

      // Una línea de tiempo para el vuelo, el texto y los efectos del campus.
      textOut(0, 0.02);
      for (let i = 1; i < scenes.length; i++) {
        const at = i - 1;
        const leg = legs[i];
        if (leg) route(() => scenes[i - 1].quetzal, leg.via, () => scenes[i].quetzal, at + 0.08, leg.dur, leg.bump);
        textIn(i, at + 0.42);
        if (i < scenes.length - 1) textOut(i, at + 0.97);
      }

      // Cámara y ave apuntan a la misma puerta de la ilustración exterior.
      function measureRoute() {
        bounds = { width: W(), height: H(), birdWidth: bird.offsetWidth };
        const [x, y] = door();
        exterior.style.transformOrigin = `${x}px ${y}px`;
        laboratory.style.setProperty("--lab-door", `${x}px ${y}px`);
        const box = photo.getBoundingClientRect();
        const stageBox = stage.getBoundingClientRect();
        closingPose = {
          x: (box.left - stageBox.left + box.width * 0.78) / W(),
          y: (box.top - stageBox.top - bird.offsetHeight * 0.18) / H(),
          r: 0, s: 0.82, sx: -1, stageCoordinates: true,
        };
      }

      measureRoute();
      const roomRadius = () => `${Math.hypot(W(), H())}px`;
      route(() => scenes[6].quetzal, [[0.72, 0.47], [0.65, 0.57]], doorPosition, 6.05, 0.45, -0.15);
      tl.fromTo(bird, { opacity: 1 }, { opacity: 0.17, duration: 0.10 }, 6.42);
      tl.fromTo(exterior, { scale: 1 }, { scale: 1.26, duration: 0.46, ease: "power2.inOut" }, 6.28);
      tl.fromTo(laboratory, { autoAlpha: 0, "--lab-radius": "0px" }, {
        autoAlpha: 1,
        "--lab-radius": roomRadius,
        duration: 0.26,
        ease: "power2.inOut",
      }, 6.46);
      tl.fromTo(bird, { opacity: 0.17 }, { opacity: 1, duration: 0.14 }, 6.61);
      route(roomEntry, [], roomFlight, 6.60, 0.25, 0.06);

      // La cámara vuelve a cruzar el marco antes de mostrar el registro.
      route(roomFlight, [], roomEntry, 6.96, 0.25, 0);
      tl.fromTo(bird, { opacity: 1 }, { opacity: 0.17, duration: 0.11 }, 7.10);
      tl.fromTo(laboratory, { autoAlpha: 1, "--lab-radius": roomRadius }, {
        autoAlpha: 0, "--lab-radius": "0px", duration: 0.33, ease: "power2.inOut",
      }, LAB_EXIT);
      tl.fromTo(exterior, { scale: 1.26 }, { scale: 1, duration: 0.50, ease: "power2.inOut" }, 7.06);
      tl.fromTo(bird, { opacity: 0.17 }, { opacity: 1, duration: 0.14 }, 7.24);
      route(doorPosition, [[0.68, 0.54]], photoPosition, 7.21, 0.72, 0.10);
      tl.fromTo(".photo__inner", { clipPath: "inset(100% 0% 0% 0% round 22px)" }, {
        clipPath: "inset(0% 0% 0% 0% round 22px)", duration: 0.35, ease: "power2.out",
      }, 7.4);
      tl.set({}, {}, SEGMENTS); // mantiene la última escena hasta el final del scroll

      ScrollTrigger.addEventListener("refreshInit", measureRoute);
      let campusPhase = "exterior";
      stage.dataset.campusPhase = campusPhase;
      const sync = () => {
        const time = tl.time();
        const phase = time < 6.20 || time >= CAMPUS_RETURN ? "exterior" :
          time < LAB_VISIBLE ? "entry" : time < LAB_EXIT ? "lab" : "exit";
        if (phase !== campusPhase) {
          campusPhase = phase;
          stage.dataset.campusPhase = phase;
        }
        const visible = inView && phase !== "lab";
        if (visible !== weatherVisible) {
          weatherVisible = visible;
          weather.setVisible(visible);
        }
        weather.setTime(time);
        scheduleBird();
      };
      tl.eventCallback("onUpdate", sync);
      playback = attachStoryPlayback(
        q(".story-playback")[0] as HTMLElement,
        () => tl.scrollTrigger,
        () => {
          const tween = tl.scrollTrigger?.getTween(true);
          if (tween) tween.kill();
        },
        (paused) => {
          ambientPaused = paused;
          weather.setPaused(paused);
          stage.classList.toggle("is-ambient-paused", paused);
          updateBirdActivity();
        },
      );
      sync();

      // Fuera de pantalla (ya en la sección de precios) no corre ningún bucle.
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        stage.classList.toggle("is-off", !inView);
        playback?.setVisible(inView);
        sync();
        updateBirdActivity();
      });
      io.observe(stage);
      document.addEventListener("visibilitychange", updateBirdActivity);
      motion.addEventListener("change", updateBirdActivity);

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
            const parts = Array.from(text?.querySelectorAll(".line, .hero__title, .hero__facts, .hero__prices, .hero__actions") ?? []);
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
        playback?.dispose();
        weather.dispose();
        cancelAnimationFrame(birdFrame);
        ScrollTrigger.removeEventListener("refreshInit", measureRoute);
        document.removeEventListener("visibilitychange", updateBirdActivity);
        motion.removeEventListener("change", updateBirdActivity);
        delete stage.dataset.campusPhase;
        stage.classList.remove("is-ambient-paused");
        bird.classList.remove("has-3d-quetzal");
        drift.style.removeProperty("transform");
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
        <div className="campus-view"><CampusScene /></div>
        <div className="campus-lab" aria-hidden="true">
          <Image src="/img/laboratorio-sismico.webp" alt="" fill unoptimized />
          <div className="campus-lab__dark" />
        </div>
        <div className="grain" aria-hidden />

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
              Desliza o reproduce el recorrido del quetzal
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
            <figure className="photo" data-photo>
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
          <div className="bird__drift">
            <div className="bird__enter">
              <div className="bird__flip">
                <Quetzal />
              </div>
              <canvas className="bird__canvas" width={600} height={370} />
            </div>
          </div>
        </div>
        <div className="story-playback" role="group" aria-label="Reproducción del recorrido" hidden>
          <button type="button" className="btn btn--sm" data-tour>Reproducir recorrido</button>
          <button type="button" className="btn btn--sm" data-ambient>Pausar animaciones</button>
        </div>
      </div>
    </section>
  );
}
