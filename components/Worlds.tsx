// Mundos ilustrados del recorrido. Cada amenaza tiene su propio lenguaje visual
// (acuarela al amanecer, risografía, tormenta volumétrica, corte geológico,
// erupción nocturna, grabado marino, contraluz de incendio, plano técnico),
// todos en SVG por capas para que GSAP los mueva con paralaje.
//
// Todo es determinista (sin Math.random) para que servidor y cliente coincidan.

import {
  Children,
  isValidElement,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";

const W = 1600;
const H = 900;

/** Ruido estable 0–1 a partir de un índice. */
const rnd = (i: number, seed = 1) => {
  const s = Math.sin(i * 12.9898 * seed + seed * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const f = (n: number) => n.toFixed(1);

/** Cresta suave cerrada hacia abajo: base, amplitud y número de tramos. */
const ridge = (seed: number, base: number, amp: number, n = 9, bottom = H) => {
  const pts = Array.from({ length: n + 1 }, (_, i) => [
    -60 + (i * (W + 120)) / n,
    base - rnd(i, seed) * amp,
  ]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, y] = pts[i];
    const mx = (px + x) / 2;
    d += ` C${f(mx)} ${f(py)} ${f(mx)} ${f(y)} ${f(x)} ${f(y)}`;
  }
  return `${d} L${W + 60} ${bottom} L-60 ${bottom}Z`;
};

/** Pino de tres niveles con base en (x, b). */
const pine = (x: number, b: number, h: number) => {
  const t = b - h;
  const w = h * 0.34;
  return `M${f(x)} ${f(t)}L${f(x + w * 0.62)} ${f(t + h * 0.4)}L${f(x + w * 0.3)} ${f(t + h * 0.4)}L${f(x + w * 0.85)} ${f(t + h * 0.72)}L${f(x + w * 0.4)} ${f(t + h * 0.72)}L${f(x + w)} ${f(b)}L${f(x - w)} ${f(b)}L${f(x - w * 0.4)} ${f(t + h * 0.72)}L${f(x - w * 0.85)} ${f(t + h * 0.72)}L${f(x - w * 0.3)} ${f(t + h * 0.4)}L${f(x - w * 0.62)} ${f(t + h * 0.4)}Z`;
};
const forest = (
  seed: number,
  base: number,
  minH: number,
  varH: number,
  step: number,
) =>
  Array.from({ length: Math.ceil((W + 80) / step) }, (_, i) =>
    pine(
      -40 + i * step + rnd(i, seed) * step * 0.6,
      base + rnd(i, seed + 3) * 14,
      minH + rnd(i, seed + 1) * varH,
    ),
  ).join("");

type WorldProps = {
  i: number;
  children: ReactNode;
  className: string;
  label?: string;
};

type GProps = {
  className?: string;
  "data-depth"?: string | number;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Cada capa con paralaje (`<g className="layer">`) se convierte en su propio
 * `<svg>` superpuesto. Así el navegador la puede componer en la GPU: moverla
 * con GSAP no obliga a repintar el resto del paisaje, y un bucle CSS dentro de
 * una capa solo repinta esa capa. Los elementos estáticos consecutivos se
 * agrupan en un mismo plano para no crear capas de más. Los degradados viven en
 * el primer plano y se referencian por id desde todos (url(#id) es global).
 */
function World({ i, children, className }: WorldProps) {
  const planes: ReactNode[] = [];
  let buffer: ReactNode[] = [];
  const svg = (
    key: string,
    kids: ReactNode,
    extra?: {
      className?: string;
      depth?: string | number;
      style?: CSSProperties;
    },
  ) => (
    <svg
      key={key}
      className={`world__svg${extra?.className ? ` ${extra.className}` : ""}`}
      data-depth={extra?.depth}
      style={extra?.style}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
    >
      {kids}
    </svg>
  );
  const flush = () => {
    if (buffer.length) planes.push(svg(`p${planes.length}`, buffer));
    buffer = [];
  };
  Children.toArray(children).forEach((child) => {
    const el = child as ReactElement<GProps>;
    const cls = isValidElement(child)
      ? (el.props.className ?? "").split(" ")
      : [];
    if (!cls.includes("layer")) {
      buffer.push(child);
      return;
    }
    flush();
    const {
      className: _c,
      "data-depth": depth,
      style,
      children: kids,
      ...rest
    } = el.props;
    const inner = cls.filter((c) => c !== "layer").join(" ");
    planes.push(
      svg(
        `l${planes.length}`,
        <g className={inner || undefined} {...rest}>
          {kids}
        </g>,
        { className: "layer", depth, style },
      ),
    );
  });
  flush();
  return (
    <div
      className={`world ${className}${i === 0 ? " is-first" : ""}`}
      data-world={i}
      aria-hidden
    >
      {planes}
    </div>
  );
}

// ---------------------------------------------------------------------------
// 0 y 8 · Antigua: Volcán de Agua, Acatenango y Fuego, con el Arco de Santa Catalina
// ---------------------------------------------------------------------------

function Antigua({ i, warm }: { i: number; warm?: boolean }) {
  const p = warm ? "an8" : "an0";
  const c = warm
    ? {
        s0: "#FCE3C8",
        s1: "#F9C9A8",
        s2: "#F4A88A",
        v0: "#B98AB0",
        v1: "#5B3D6E",
        far: "#C79AB5",
        h0: "#5E9F7E",
        h1: "#2F6F57",
        sun: "#FFD39A",
      }
    : {
        s0: "#DCE9FB",
        s1: "#EAE4FA",
        s2: "#FBE3DA",
        v0: "#A9AEDC",
        v1: "#3E4C8E",
        far: "#BFB8E2",
        h0: "#6DB496",
        h1: "#2E7A5E",
        sun: "#FFE9C7",
      };
  return (
    <World i={i} className={`w-antigua${warm ? " w-antigua--warm" : ""}`}>
      <defs>
        <linearGradient id={`${p}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.s0} />
          <stop offset=".55" stopColor={c.s1} />
          <stop offset="1" stopColor={c.s2} />
        </linearGradient>
        <radialGradient id={`${p}-sun`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".25" stopColor={c.sun} stopOpacity=".8" />
          <stop offset="1" stopColor={c.sun} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}-agua`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.v0} />
          <stop offset="1" stopColor={c.v1} />
        </linearGradient>
        <linearGradient id={`${p}-shade`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1A2350" stopOpacity="0" />
          <stop offset="1" stopColor="#1A2350" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id={`${p}-mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${p}-h0`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.h0} />
          <stop offset="1" stopColor={c.h1} />
        </linearGradient>
        <linearGradient id={`${p}-arch`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9D35E" />
          <stop offset="1" stopColor="#E8A92C" />
        </linearGradient>
        <linearGradient id={`${p}-archin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A2E17" />
          <stop offset="1" stopColor="#8C5F34" />
        </linearGradient>
        <linearGradient id={`${p}-archlight`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7A3E08" stopOpacity=".22" />
          <stop offset=".45" stopColor="#7A3E08" stopOpacity="0" />
          <stop offset="1" stopColor="#FFF6D8" stopOpacity=".25" />
        </linearGradient>
        <radialGradient id={`${p}-cloud`} cx=".5" cy=".6" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${p}-sky)`} />
      <g className="layer" data-depth="0.05">
        <circle
          className="an-sun"
          cx="1180"
          cy="560"
          r="420"
          fill={`url(#${p}-sun)`}
        />
      </g>

      {/* nubes altas y una bandada que cruza: vida en el cielo */}
      <g className="layer an-sky" data-depth="0.12">
        <g className="an-cloud">
          <ellipse
            cx="300"
            cy="230"
            rx="190"
            ry="44"
            fill={`url(#${p}-cloud)`}
          />
          <ellipse
            cx="380"
            cy="210"
            rx="120"
            ry="40"
            fill={`url(#${p}-cloud)`}
          />
        </g>
        <g className="an-cloud an-cloud--2">
          <ellipse
            cx="1240"
            cy="170"
            rx="160"
            ry="36"
            fill={`url(#${p}-cloud)`}
          />
          <ellipse
            cx="1180"
            cy="186"
            rx="110"
            ry="30"
            fill={`url(#${p}-cloud)`}
          />
        </g>
        <g
          className="an-flock"
          fill="none"
          stroke="#3A4A7A"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity=".55"
        >
          {[
            [0, 0, 1],
            [-34, 18, 0.8],
            [-60, -10, 0.7],
            [-92, 26, 0.6],
            [-118, 4, 0.55],
          ].map(([dx, dy, k], j) => (
            <path
              key={j}
              className="an-wing"
              style={{ animationDelay: `${-j * 0.17}s` }}
              d={`M${-12 * k + dx} ${dy}q${6 * k} ${-7 * k} ${12 * k} 0q${6 * k} ${-7 * k} ${12 * k} 0`}
            />
          ))}
        </g>
      </g>

      {/* Acatenango y Fuego, al fondo a la derecha */}
      <g className="layer" data-depth="0.25">
        <path
          d="M900 900 C1040 780 1160 620 1230 586 Q1262 572 1290 590 C1330 610 1360 640 1400 640 Q1420 616 1440 612 C1500 660 1580 760 1700 900Z"
          fill={c.far}
        />
        <g className="an-fuego-smoke" fill="#F2EEF6" opacity=".6">
          <circle cx="1436" cy="596" r="10" />
          <circle cx="1446" cy="580" r="14" />
          <circle cx="1460" cy="564" r="18" />
        </g>
      </g>

      {/* Volcán de Agua */}
      <g className="layer" data-depth="0.45">
        <path
          d="M-60 900 C180 790 400 590 560 520 Q620 494 680 520 C840 590 1060 790 1300 900Z"
          fill={`url(#${p}-agua)`}
        />
        <path
          d="M620 506 Q650 510 680 520 C840 590 1060 790 1300 900 L860 900 C800 760 700 600 620 506Z"
          fill={`url(#${p}-shade)`}
        />
        <g
          stroke="#fff"
          strokeOpacity=".22"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        >
          <path d="M600 512 C560 600 500 700 420 820" />
          <path d="M624 510 C620 610 600 720 580 860" />
          <path d="M646 514 C690 610 740 700 820 830" />
          <path d="M580 520 C520 580 440 660 320 760" />
        </g>
        <rect
          y="640"
          width={W}
          height="140"
          fill={`url(#${p}-mist)`}
          className="an-mist"
        />
      </g>

      {/* Colinas */}
      <g className="layer" data-depth="0.7">
        <path d={ridge(21, 770, 60, 7)} fill={`url(#${p}-h0)`} />
        <path d={forest(5, 790, 26, 26, 38)} fill={c.h1} opacity=".55" />
      </g>

      {/* Ciudad: tejados y el Arco de Santa Catalina */}
      <g className="layer" data-depth="1">
        <path d={ridge(9, 846, 18, 10)} fill={c.h1} />
        {/* casas coloniales: muros de color, teja, puerta y ventana */}
        {Array.from({ length: 18 }, (_, k) => {
          const x = -20 + k * 92 + rnd(k, 4) * 14;
          const w = 64 + rnd(k, 5) * 26;
          if (x < 980 && x + w > 620) return null; // espacio para el arco
          const h = 34 + rnd(k, 6) * 20;
          const walls = ["#F6E7C8", "#F3C9A0", "#E9B8B0", "#CFE0D2", "#F7D98B"];
          const wall = walls[Math.floor(rnd(k, 8) * walls.length)];
          return (
            <g key={k}>
              <rect
                x={f(x)}
                y={f(900 - h)}
                width={f(w)}
                height={f(h)}
                fill={wall}
              />
              <path
                d={`M${f(x - 5)} ${f(902 - h)}L${f(x + w / 2)} ${f(886 - h)}L${f(x + w + 5)} ${f(902 - h)}Z`}
                fill="#C4673F"
              />
              <rect
                x={f(x + w * 0.18)}
                y={f(900 - h * 0.62)}
                width="10"
                height="12"
                rx="2"
                fill="#6B4A3A"
                opacity=".55"
              />
              <path
                d={`M${f(x + w * 0.58)} 900v-20a7 7 0 0 1 14 0v20z`}
                fill="#7A4E2D"
                opacity=".7"
              />
            </g>
          );
        })}
        <Arch p={p} sky={c.s2} />
      </g>
    </World>
  );
}

/**
 * Arco de Santa Catalina: cuerpo del pasadizo con su paso de carruajes, las
 * ventanitas del corredor, cornisa, pretil con remates y la torre del reloj
 * con su espadaña. La luz llega desde la derecha (el sol del paisaje).
 */
function Arch({ p, sky }: { p: string; sky: string }) {
  const trim = "#FFF3CF";
  const wins = [646, 680, 920, 954];
  const pins = [606, 746, 854, 994];
  return (
    <g
      className="an-arch"
      transform="translate(800 900) scale(.8) translate(-800 -900)"
    >
      <ellipse
        cx="800"
        cy="902"
        rx="250"
        ry="12"
        fill="#1C2A20"
        opacity=".18"
      />
      {/* cuerpo y pretil */}
      <path d="M600 900V690H1000V900Z" fill={`url(#${p}-arch)`} />
      <path
        d="M600 680V664H752V680ZM848 680V664H1000V680Z"
        fill={`url(#${p}-arch)`}
      />
      {/* torre del reloj y espadaña */}
      <path d="M754 680V598H846V680Z" fill={`url(#${p}-arch)`} />
      <path
        d="M748 598C768 598 778 566 800 556C822 566 832 598 852 598Z"
        fill={`url(#${p}-arch)`}
      />
      <path
        d="M748 598C768 598 778 566 800 556C822 566 832 598 852 598"
        fill="none"
        stroke={trim}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path
        d="M800 556V530M791 539H809"
        stroke={trim}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M744 598H856V606H744Z" fill={trim} />
      <path d="M754 606h10v74h-10zM836 606h10v74h-10z" fill="#FCE7A8" />
      {/* reloj: las agujas giran despacio */}
      <circle
        cx="800"
        cy="640"
        r="23"
        fill="#FFF9EA"
        stroke="#B98316"
        strokeWidth="3"
      />
      <g stroke="#B98316" strokeWidth="2" strokeLinecap="round">
        <path d="M800 621v4M800 655v4M781 640h4M815 640h4" />
      </g>
      <path
        className="an-clock-h"
        d="M800 640V628"
        stroke="#4A2E17"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        className="an-clock-m"
        d="M800 640H816"
        stroke="#4A2E17"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="800" cy="640" r="3" fill="#4A2E17" />
      {/* cornisa con su sombra */}
      <path d="M588 692H1012V680H588Z" fill={trim} />
      <path d="M598 698H1002V692H598Z" fill="#B87812" opacity=".4" />
      {/* remates del pretil */}
      {pins.map((x) => (
        <g key={x}>
          <path d={`M${x - 5} 664V646H${x + 5}V664Z`} fill={trim} />
          <circle cx={x} cy="641" r="6" fill={trim} />
        </g>
      ))}
      {/* pilastras */}
      <path
        d="M600 698h18v202h-18zM982 698h18v202h-18zM704 698h18v202h-18zM878 698h18v202h-18z"
        fill="#FCE7A8"
        opacity=".85"
      />
      {/* ventanitas del corredor */}
      {wins.map((x) => (
        <g key={x}>
          <path d={`M${x - 11} 752V728a11 11 0 0 1 22 0V752Z`} fill="#5B3A1E" />
          <path d={`M${x - 7} 752V731a7 7 0 0 1 14 0V752Z`} fill="#7E5530" />
          <path d={`M${x - 14} 752h28v5h-28z`} fill={trim} />
        </g>
      ))}
      {/* nichos */}
      {[661, 939].map((x) => (
        <path
          key={x}
          d={`M${x - 13} 856V814a13 13 0 0 1 26 0V856Z`}
          fill="#C98A1E"
          opacity=".45"
        />
      ))}
      {/* paso: la calle sigue al otro lado y se ve el cielo */}
      <path
        d="M730 900V822A70 70 0 0 1 870 822V900Z"
        fill={`url(#${p}-archin)`}
      />
      <path d="M774 900V850A26 26 0 0 1 826 850V900Z" fill={sky} />
      <path d="M760 900L774 880H826L840 900Z" fill="#B98A5B" opacity=".6" />
      <path
        d="M722 900V822A78 78 0 0 1 878 822V900"
        fill="none"
        stroke={trim}
        strokeWidth="8"
      />
      <path d="M791 738h18l-3 14h-12z" fill={trim} />
      {/* luz lateral */}
      <path d="M600 900V680H1000V900Z" fill={`url(#${p}-archlight)`} />
      {/* buganvilia: cae en cascada desde la cornisa sobre el pilar derecho */}
      <g className="an-bloom">
        <path d="M930 684C960 700 990 712 1000 740S1004 800 994 850" stroke="#3E6B3A" strokeWidth="4" fill="none" strokeLinecap="round" />
        {Array.from({ length: 34 }, (_, k) => {
          const t = k / 33;
          const x = 930 + t * 72 - t * t * 10 + (rnd(k, 31) - 0.5) * 26 * (0.4 + t);
          const y = 684 + t * 150 + (rnd(k, 32) - 0.5) * 16;
          const leaf = k % 4 === 0;
          return (
            <circle key={k} cx={f(x)} cy={f(y)} r={f((leaf ? 6 : 4.5) + rnd(k, 33) * 3.5 * (1 - t * 0.5))} fill={leaf ? "#4F8A45" : k % 3 ? "#D9408E" : "#F27BB6"} />
          );
        })}
      </g>
    </g>
  );
}

// ---------------------------------------------------------------------------
// 1 · Cambio climático: risografía cálida, sol con anillos y tierra agrietada
// ---------------------------------------------------------------------------

const cracks = (() => {
  let d = "";
  for (let r = 0; r < 4; r++) {
    const y = 790 + r * 32;
    for (let k = 0; k < 18; k++) {
      const x = k * 96 + (r % 2) * 48 + rnd(k + r * 20, 3) * 20;
      d += `M${f(x)} ${f(y)}l${f(30 + rnd(k, r + 2) * 30)} ${f(-6 + rnd(k, r + 5) * 12)}l${f(18 + rnd(k, 9) * 20)} ${f(14)}`;
      d += `M${f(x + 40)} ${f(y)}l${f(-8 + rnd(k, r) * 16)} 32`;
    }
  }
  return d;
})();

function Climate({ i }: { i: number }) {
  return (
    <World i={i} className="w-climate">
      <defs>
        <linearGradient id="cl-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFEBD2" />
          <stop offset=".6" stopColor="#FFD2B0" />
          <stop offset="1" stopColor="#F6A884" />
        </linearGradient>
        <radialGradient id="cl-sun" cx=".42" cy=".38" r=".7">
          <stop offset="0" stopColor="#FFF4D6" />
          <stop offset=".6" stopColor="#FFB867" />
          <stop offset="1" stopColor="#F07A3C" />
        </radialGradient>
        <pattern
          id="cl-dots"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="5" cy="5" r="1.6" fill="#B4532A" opacity=".35" />
        </pattern>
        <linearGradient id="cl-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE9D2" stopOpacity="0" />
          <stop offset=".6" stopColor="#FFE9D2" stopOpacity=".55" />
          <stop offset="1" stopColor="#FFE9D2" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cl-h1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2A673" />
          <stop offset="1" stopColor="#E08757" />
        </linearGradient>
        <linearGradient id="cl-h2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D06A3E" />
          <stop offset="1" stopColor="#A9482A" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#cl-sky)" />
      <g className="layer" data-depth="0.1">
        <g className="cl-sun-group">
          {/* rayos: giran muy despacio, el calor "vibra" */}
          <g className="cl-rays" fill="#FFB36B" opacity=".45">
            {Array.from({ length: 18 }, (_, k) => {
              const a = (k / 18) * Math.PI * 2;
              const r0 = 168;
              const r1 = k % 2 ? 250 : 300;
              const w = 0.05;
              const pt = (r: number, d: number) =>
                `${f(1180 + Math.cos(a + d) * r)} ${f(330 + Math.sin(a + d) * r)}`;
              return <path key={k} d={`M${pt(r0, -w)}L${pt(r1, 0)}L${pt(r0, w)}Z`} />;
            })}
          </g>
          {[0, 1, 2, 3].map((k) => (
            <circle
              key={k}
              className="cl-ring"
              cx="1180"
              cy="330"
              r={170 + k * 46}
              fill="none"
              stroke="#F07A3C"
              strokeWidth="2"
              strokeOpacity={0.5 - k * 0.1}
              style={{ animationDelay: `${-k * 0.9}s` }}
            />
          ))}
          <circle
            className="cl-sun"
            cx="1180"
            cy="330"
            r="150"
            fill="url(#cl-sun)"
          />
          <circle cx="1180" cy="330" r="150" fill="url(#cl-dots)" />
        </g>
      </g>
      <g className="layer" data-depth="0.3">
        <path d={ridge(31, 640, 110, 6)} fill="url(#cl-h1)" />
        <path d={ridge(31, 640, 110, 6)} fill="url(#cl-dots)" />
        {/* calima: el aire caliente borra la distancia */}
        <rect y="560" width={W} height="220" fill="url(#cl-haze)" />
      </g>
      <g
        className="layer cl-heat"
        data-depth="0.2"
        fill="none"
        stroke="#fff"
        strokeOpacity=".5"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        {[0, 1, 2].map((k) => (
          <path
            key={k}
            d={`M${200 + k * 420} ${600 - k * 20} q40 -18 80 0 t80 0 t80 0`}
            style={{ animationDelay: `${-k * 0.7}s` }}
          />
        ))}
      </g>
      <g className="layer" data-depth="0.6">
        <path d={ridge(44, 740, 80, 8)} fill="url(#cl-h2)" />
        {/* milpa seca: cañas dobladas con hojas caídas */}
        <g stroke="#8A4A1E" strokeWidth="4" strokeLinecap="round" fill="none">
          {Array.from({ length: 16 }, (_, k) => {
            const x = 420 + k * 34 + rnd(k, 8) * 10;
            const h = 70 + rnd(k, 9) * 40;
            const bend = (rnd(k, 10) - 0.3) * 30;
            const top = `${f(x + bend)} ${f(752 - h)}`;
            return (
              <g key={k}>
                <path d={`M${f(x)} 756Q${f(x + 2)} ${f(752 - h * 0.6)} ${top}`} />
                <path
                  d={`M${f(x + 1)} ${f(752 - h * 0.45)}q-16 6-22 24M${f(x + bend * 0.6)} ${f(752 - h * 0.75)}q16 4 20 22`}
                  stroke="#A8622C"
                  strokeWidth="3"
                />
              </g>
            );
          })}
        </g>
        {/* árbol seco */}
        <path
          d="M250 760V640M250 690l-46-40M250 670l40-34M250 650l-20-30M222 666l-18 -6M276 650l20-6"
          stroke="#6B2A12"
          strokeWidth="9"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g className="layer" data-depth="1">
        <path d={`M-60 780H${W + 60}V${H}H-60Z`} fill="#8E3A1E" />
        <path
          d={cracks}
          stroke="#5C220E"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
        {/* termómetro: se llena con el scroll */}
        <g transform="translate(1440 520)">
          <rect
            x="-18"
            y="0"
            width="36"
            height="230"
            rx="18"
            fill="#FFF4E6"
            stroke="#6B2A12"
            strokeWidth="4"
          />
          <rect
            className="cl-mercury"
            x="-8"
            y="20"
            width="16"
            height="200"
            rx="8"
            fill="#E8400C"
          />
          <circle
            cx="0"
            cy="240"
            r="30"
            fill="#E8400C"
            stroke="#6B2A12"
            strokeWidth="4"
          />
        </g>
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 2 · Tormenta: nubes volumétricas, rayo y un río que crece
// ---------------------------------------------------------------------------

const cloudBlob = (cx: number, cy: number, s: number, seed: number) =>
  Array.from({ length: 7 }, (_, k) => {
    const a = (k / 6) * Math.PI;
    return {
      cx: cx + Math.cos(a) * -110 * s + (rnd(k, seed) - 0.5) * 30 * s,
      cy: cy - Math.sin(a) * 50 * s + (rnd(k, seed + 1) - 0.5) * 16 * s,
      r: (52 + rnd(k, seed + 2) * 34) * s,
    };
  });

function Storm({ i }: { i: number }) {
  const clouds = [
    { x: 260, y: 170, s: 1.5, seed: 1, d: 0.15 },
    { x: 820, y: 120, s: 1.8, seed: 2, d: 0.25 },
    { x: 1360, y: 190, s: 1.4, seed: 3, d: 0.15 },
    { x: 560, y: 300, s: 1.1, seed: 4, d: 0.35 },
    { x: 1120, y: 320, s: 1.2, seed: 5, d: 0.35 },
  ];
  return (
    <World i={i} className="w-storm">
      <defs>
        <linearGradient id="st-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E3A57" />
          <stop offset=".55" stopColor="#55658A" />
          <stop offset="1" stopColor="#8D9BB8" />
        </linearGradient>
        <radialGradient id="st-puff" cx=".4" cy=".3" r=".75">
          <stop offset="0" stopColor="#8C98B4" />
          <stop offset=".7" stopColor="#56627F" />
          <stop offset="1" stopColor="#3A4560" />
        </radialGradient>
        <linearGradient id="st-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FB3C8" stopOpacity="0" />
          <stop offset=".55" stopColor="#9FB3C8" stopOpacity=".45" />
          <stop offset="1" stopColor="#9FB3C8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="st-river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FB2D8" />
          <stop offset="1" stopColor="#3D5E8C" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#st-sky)" />
      {/* halo ancho y translúcido en vez de un filtro de desenfoque: mismo efecto, sin costo por cuadro */}
      <path
        className="st-bolt"
        pathLength={1}
        d="M1060 300 L1020 420 L1066 418 L1010 560 L1050 556 L990 700"
        fill="none"
        stroke="#C9D8FF"
        strokeOpacity=".35"
        strokeWidth="22"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        className="st-bolt"
        pathLength={1}
        d="M1060 300 L1020 420 L1066 418 L1010 560 L1050 556 L990 700"
        fill="none"
        stroke="#F4F7FF"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {clouds.map((c, k) => (
        <g
          key={k}
          className="layer st-cloud"
          data-depth={c.d}
          style={{ animationDelay: `${-k * 1.3}s` } as CSSProperties}
        >
          {cloudBlob(c.x, c.y, c.s, c.seed).map((b, j) => (
            <circle
              key={j}
              cx={f(b.cx)}
              cy={f(b.cy)}
              r={f(b.r)}
              fill="url(#st-puff)"
            />
          ))}
          <ellipse
            cx={c.x}
            cy={f(c.y + 40 * c.s)}
            rx={f(170 * c.s)}
            ry={f(34 * c.s)}
            fill="#3A4560"
          />
        </g>
      ))}
      <g className="layer" data-depth="0.5">
        <path d={ridge(12, 650, 90, 7)} fill="#3F5A6B" />
      </g>
      <g className="layer" data-depth="0.8">
        <path d={ridge(14, 730, 60, 8)} fill="#2F4A57" />
        <path d={forest(8, 740, 24, 30, 34)} fill="#24404B" />
        <rect y="690" width={W} height="120" fill="url(#st-mist)" />
      </g>
      <g className="layer" data-depth="1">
        <path d={`M-60 800H${W + 60}V${H}H-60Z`} fill="#1F3540" />
        <g className="st-river">
          <path
            d="M-60 900V830C200 810 380 860 620 840S1100 800 1300 830 1560 860 1660 850V900Z"
            fill="url(#st-river)"
          />
          <path
            className="st-ripples"
            d="M60 860h90M300 872h120M620 856h70M900 866h140M1250 852h90M1450 874h80"
            stroke="#DCE8F7"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity=".7"
          />
        </g>
        {/* casas sobre pilotes */}
        {[1180, 1290].map((x, k) => (
          <g key={k} fill="#D8C6A8">
            <path d={`M${x} 800h70v-46l-35-28-35 28z`} />
            <path
              d={`M${x + 8} 800v40M${x + 62} 800v40`}
              stroke="#5A4B3A"
              strokeWidth="5"
            />
            <rect
              x={x + 26}
              y={772}
              width="16"
              height="18"
              fill="#FFD98A"
              className="st-window"
            />
          </g>
        ))}
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 3 · Sismo: corte geológico con estratos, falla y ondas sísmicas
// ---------------------------------------------------------------------------

const seismoPath = (() => {
  let d = "M0 50";
  for (let k = 1; k <= 240; k++) {
    const env = Math.exp(-(((k - 120) / 36) ** 2)) * 44 + 1.5;
    const n = Math.sin(k * 1.7) * Math.cos(k * 0.53 + 1);
    d += ` L${((k / 240) * 1000).toFixed(1)} ${(50 + n * env).toFixed(1)}`;
  }
  return d;
})();

function Quake({ i }: { i: number }) {
  const strata = [
    "#C9B8E6",
    "#B59FD8",
    "#D9B98F",
    "#B98E68",
    "#8F6A55",
    "#6B4F48",
  ];
  const block = (side: "l" | "r") => {
    const clip =
      side === "l" ? "M-60 520H820L700 900H-60Z" : "M820 520H1660V900H700Z";
    return (
      <g className={`qk-block qk-block--${side}`}>
        <clipPath id={`qk-clip-${side}`}>
          <path d={clip} />
        </clipPath>
        <g clipPath={`url(#qk-clip-${side})`}>
          {strata.map((c, k) => (
            <path
              key={k}
              d={`M-60 ${520 + k * 64}C300 ${510 + k * 64} 700 ${540 + k * 64} 1000 ${526 + k * 64}S1500 ${510 + k * 66} 1660 ${520 + k * 64}V900H-60Z`}
              fill={c}
            />
          ))}
          <rect
            x="-60"
            y="520"
            width={W + 120}
            height="380"
            fill="url(#qk-hatch)"
          />
        </g>
      </g>
    );
  };
  return (
    <World i={i} className="w-quake">
      <defs>
        <linearGradient id="qk-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E6DFF5" />
          <stop offset="1" stopColor="#F5F0EA" />
        </linearGradient>
        <pattern
          id="qk-hatch"
          width="22"
          height="22"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-20)"
        >
          <path
            d="M0 11h9"
            stroke="#2B2149"
            strokeOpacity=".12"
            strokeWidth="2"
          />
          <circle cx="16" cy="4" r="1.5" fill="#2B2149" fillOpacity=".15" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#qk-sky)" />
      <g className="layer" data-depth="0.3">
        <svg
          x="880"
          y="110"
          width="640"
          height="130"
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          overflow="visible"
        >
          <path
            d="M0 50H1000"
            stroke="#2B2149"
            strokeOpacity=".15"
            strokeWidth="1.5"
          />
          <path
            className="qk-seismo"
            d={seismoPath}
            pathLength={1}
            fill="none"
            stroke="#6B5CA5"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
        </svg>
      </g>
      <g className="layer" data-depth="0.7">
        {/* pueblo sobre la superficie, a la derecha para no competir con el texto */}
        {Array.from({ length: 9 }, (_, k) => {
          const x = 880 + k * 78 + rnd(k, 11) * 12;
          const w = 50 + rnd(k, 12) * 18;
          const h = 26 + rnd(k, 13) * 30;
          return (
            <g key={k}>
              <rect
                x={f(x)}
                y={f(522 - h)}
                width={f(w)}
                height={f(h)}
                fill={k % 2 ? "#F3EEFA" : "#E4DBF5"}
                stroke="#6B5CA5"
                strokeWidth="2"
              />
              <path
                d={`M${f(x - 4)} ${f(524 - h)}L${f(x + w / 2)} ${f(508 - h)}L${f(x + w + 4)} ${f(524 - h)}Z`}
                fill="#6B5CA5"
              />
              <rect
                x={f(x + w / 2 - 6)}
                y={f(522 - 16)}
                width="12"
                height="16"
                fill="#6B5CA5"
                opacity=".6"
              />
            </g>
          );
        })}
      </g>
      <g className="layer" data-depth="1">
        {block("l")}
        {block("r")}
        <path
          className="qk-fault"
          pathLength={1}
          d="M820 520 L790 610 L770 700 L735 790 L700 900"
          stroke="#2B2149"
          strokeWidth="5"
          fill="none"
          strokeLinejoin="round"
        />
        <g className="qk-waves" fill="none" stroke="#fff" strokeWidth="3">
          {[0, 1, 2, 3].map((k) => (
            <circle
              key={k}
              cx="752"
              cy="770"
              r="40"
              style={{ animationDelay: `${k * 0.45}s` }}
            />
          ))}
        </g>
        <path
          d="M752 750l6 14 15 1-12 9 4 15-13-8-13 8 4-15-12-9 15-1z"
          fill="#E8740C"
        />
        <g
          fontFamily="Poppins, sans-serif"
          fontSize="22"
          fontWeight="600"
          fill="#2B2149"
          fillOpacity=".7"
        >
          <text x="120" y="640">
            Placa de Norteamérica
          </text>
          <text x="1060" y="660">
            Placa del Caribe
          </text>
        </g>
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 4 · Volcán: erupción nocturna con ríos de lava y columna eruptiva
// ---------------------------------------------------------------------------

const plumePuffs = Array.from({ length: 26 }, (_, k) => {
  const t = k / 25;
  return {
    cx: 800 + t * 420 + Math.sin(k * 2.3) * (20 + t * 90),
    cy: 400 - t * 360 + Math.cos(k * 1.7) * 14,
    r: 40 + t * 70 + Math.abs(Math.sin(k * 3.1)) * 20,
  };
});
const stars = Array.from({ length: 40 }, (_, k) => ({
  x: rnd(k, 2) * W,
  y: rnd(k, 3) * 360,
  r: 0.8 + rnd(k, 4) * 1.6,
}));

function Volcano({ i }: { i: number }) {
  return (
    <World i={i} className="w-volcano">
      <defs>
        <linearGradient id="vo-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#221432" />
          <stop offset=".55" stopColor="#5A2648" />
          <stop offset="1" stopColor="#D9634A" />
        </linearGradient>
        <linearGradient id="vo-cone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4B2340" />
          <stop offset=".5" stopColor="#2E1530" />
          <stop offset="1" stopColor="#1A0C1E" />
        </linearGradient>
        <radialGradient id="vo-puff" cx=".38" cy=".32" r=".8">
          <stop offset="0" stopColor="#B99AAE" />
          <stop offset=".6" stopColor="#7A5670" />
          <stop offset="1" stopColor="#4A2C44" />
        </radialGradient>
        <radialGradient id="vo-crater" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset=".35" stopColor="#FF8A3D" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF5A1F" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vo-lava" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset=".5" stopColor="#FF8A3D" />
          <stop offset="1" stopColor="#C2361A" />
        </linearGradient>
        <linearGradient id="vo-rim" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FF8A3D" stopOpacity=".45" />
          <stop offset="1" stopColor="#FF8A3D" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#vo-sky)" />
      <g className="layer" data-depth="0.04" fill="#FFF3E0">
        {stars.map((s, k) => (
          <circle
            key={k}
            className="vo-star"
            cx={f(s.x)}
            cy={f(s.y)}
            r={f(s.r)}
            style={{ animationDelay: `${(-rnd(k, 9) * 3).toFixed(2)}s` }}
          />
        ))}
      </g>
      <g className="layer" data-depth="0.25">
        <g className="vo-plume">
          {plumePuffs.map((p, k) => (
            <circle
              key={k}
              className="vo-puff"
              cx={f(p.cx)}
              cy={f(p.cy)}
              r={f(p.r)}
              fill="url(#vo-puff)"
              style={{ animationDelay: `${(-(k * 0.37) % 2.2).toFixed(2)}s` }}
            />
          ))}
        </g>
      </g>
      <g className="layer" data-depth="0.6">
        <path
          d="M60 900C320 760 600 520 740 430Q800 410 860 430C1000 520 1280 760 1540 900Z"
          fill="url(#vo-cone)"
        />
        {/* luz de la lava sobre el flanco izquierdo */}
        <path
          d="M740 430C600 520 320 760 60 900H260C470 760 660 560 770 444Z"
          fill="url(#vo-rim)"
        />
        <g stroke="#000" strokeOpacity=".25" strokeWidth="4" fill="none">
          <path d="M770 440C740 560 700 700 640 860" />
          <path d="M830 440C870 560 940 700 1040 860" />
          <path d="M800 436C806 560 800 720 790 880" />
        </g>
        <ellipse
          className="vo-crater"
          cx="800"
          cy="430"
          rx="160"
          ry="70"
          fill="url(#vo-crater)"
        />
        {/* resplandor: trazo ancho translúcido debajo de cada colada (sin filtros) */}
        <g
          fill="none"
          strokeLinecap="round"
          stroke="#FF7A2E"
          strokeOpacity=".28"
        >
          <path
            className="vo-lava"
            pathLength={1}
            d="M780 436C760 520 700 600 690 690S640 820 600 900"
            strokeWidth="34"
          />
          <path
            className="vo-lava"
            pathLength={1}
            d="M816 436C846 520 900 600 930 700S1000 820 1050 900"
            strokeWidth="28"
          />
          <path
            className="vo-lava"
            pathLength={1}
            d="M800 438C810 520 790 640 820 760S800 860 820 900"
            strokeWidth="22"
          />
        </g>
        <g fill="none" strokeLinecap="round" stroke="url(#vo-lava)">
          <path
            className="vo-lava"
            pathLength={1}
            d="M780 436C760 520 700 600 690 690S640 820 600 900"
            strokeWidth="10"
          />
          <path
            className="vo-lava"
            pathLength={1}
            d="M816 436C846 520 900 600 930 700S1000 820 1050 900"
            strokeWidth="8"
          />
          <path
            className="vo-lava"
            pathLength={1}
            d="M800 438C810 520 790 640 820 760S800 860 820 900"
            strokeWidth="6"
          />
        </g>
        <g fill="#FFC36B">
          {[0, 1, 2, 3, 4].map((k) => (
            <circle
              key={k}
              className="vo-bomb"
              cx="800"
              cy="420"
              r={5 + (k % 2) * 2}
              style={
                {
                  "--bx": `${(k - 2) * 70}px`,
                  animationDelay: `${-k * 0.33}s`,
                } as CSSProperties
              }
            />
          ))}
        </g>
      </g>
      {/* ceniza que cae despacio sobre el valle */}
      <g className="layer" data-depth="0.35" fill="#5A4650">
        {Array.from({ length: 16 }, (_, k) => (
          <circle
            key={k}
            className="vo-ash"
            cx={f(500 + rnd(k, 11) * 900)}
            cy={f(120 + rnd(k, 12) * 260)}
            r={f(2 + rnd(k, 13) * 2.5)}
            style={{ animationDelay: `${(-rnd(k, 14) * 7).toFixed(2)}s` }}
          />
        ))}
      </g>
      <g className="layer" data-depth="1">
        <path d={ridge(17, 820, 70, 8)} fill="#140913" />
        {/* iglesia colonial del pueblo, a contraluz */}
        <g fill="#140913" transform="translate(1220 0)">
          <path d="M-90 830V700h28v-40l14-16 14 16v40h68v-40l14-16 14 16v40h28V830Z" />
          <path d="M-34 700c0-26 16-44 34-50 18 6 34 24 34 50Z" />
          <path d="M-2 636v-20M-8 624h12" stroke="#140913" strokeWidth="4" />
        </g>
        <g fill="#FFB259" className="vo-light">
          <path d="M1210 830v-34a10 10 0 0 1 20 0v34Z" opacity=".75" />
          <rect x="1138" y="716" width="8" height="14" rx="4" />
          <rect x="1294" y="716" width="8" height="14" rx="4" />
        </g>
        <g fill="#FFD27A">
          {Array.from({ length: 18 }, (_, k) => (
            <circle
              key={k}
              className="vo-light"
              cx={f(80 + k * 86 + rnd(k, 5) * 30)}
              cy={f(850 + rnd(k, 6) * 30)}
              r="3"
              style={{ animationDelay: `${(-rnd(k, 7) * 2).toFixed(2)}s` }}
            />
          ))}
        </g>
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 5 · Tsunami: grabado marino con ola de líneas y costa
// ---------------------------------------------------------------------------

function Tsunami({ i }: { i: number }) {
  const hatch = (y: number, gap: number, amp: number) =>
    Array.from(
      { length: 6 },
      (_, k) =>
        `M-60 ${y + k * gap}q60 ${-amp} 120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0t120 0`,
    ).join("");
  return (
    <World i={i} className="w-tsunami">
      <defs>
        <linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D4F1F1" />
          <stop offset="1" stopColor="#F1F8F2" />
        </linearGradient>
        <linearGradient id="ts-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D9CAB" />
          <stop offset="1" stopColor="#0F4F66" />
        </linearGradient>
        <linearGradient id="ts-wave" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7FD0D3" />
          <stop offset=".5" stopColor="#2A8597" />
          <stop offset="1" stopColor="#0C4560" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#ts-sky)" />
      <g
        className="layer"
        data-depth="0.2"
        fill="none"
        stroke="#7FBFC4"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path d="M1000 150q40-30 80 0t80 0 80 0" />
        <path d="M1180 230q30-22 60 0t60 0" />
        <path d="M1320 320q30-22 60 0t60 0 60 0" />
      </g>
      <g className="layer" data-depth="0.5">
        <path d={`M-60 560H${W + 60}V${H}H-60Z`} fill="url(#ts-sea)" />
        <path
          className="ts-swell"
          d={hatch(590, 46, 10)}
          fill="none"
          stroke="#BDE7E6"
          strokeOpacity=".45"
          strokeWidth="2.5"
        />
      </g>
      {/* costa: arena, palmeras, casas y ruta de evacuación */}
      <g className="layer" data-depth="0.9">
        <path
          d="M-60 900V760C120 740 300 760 520 800S760 880 820 900Z"
          fill="#EBD3A4"
        />
        {[90, 260, 420].map((x, k) => (
          <g
            key={k}
            className="ts-palm"
            style={{ animationDelay: `${-k * 0.6}s` }}
          >
            <path
              d={`M${x} 790C${x + 6} 740 ${x + 18} 700 ${x + 34} 660`}
              stroke="#6B4A2A"
              strokeWidth="9"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M${x + 34} 660c-40-10-70 4-90 26 30-20 60-22 90-26zm0 0c30-30 70-34 96-20-30 0-62 6-96 20zm0 0c-10-36 6-64 30-78-12 24-20 50-30 78zm0 0c40 0 70 18 84 44-26-20-52-34-84-44z`}
              fill="#2E8C6A"
            />
          </g>
        ))}
        {/* espuma en la orilla */}
        <path
          className="ts-shore"
          d="M-60 762C120 742 300 762 520 802S760 882 820 902"
          stroke="#F4FBFB"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray="40 18 12 22"
          fill="none"
          opacity=".8"
        />
        {/* faro sobre la punta */}
        <g transform="translate(486 0)">
          <path d="M-16 802l6-150h20l6 150Z" fill="#F4E9D8" />
          <path d="M-14 760h28M-12 716h24M-11 690h22" stroke="#D2452E" strokeWidth="10" />
          <rect x="-12" y="628" width="24" height="24" rx="4" fill="#33484E" />
          <circle className="ts-lamp" cx="0" cy="640" r="9" fill="#FFE08A" />
          <path d="M-16 628h32l-16-16Z" fill="#D2452E" />
        </g>
        {/* casas con techo de lámina y teja */}
        {[
          [520, 800, 80, "#F4E9D8", "#C8553D"],
          [612, 818, 66, "#E7F0EA", "#3D7F8C"],
          [690, 838, 58, "#F7DDC4", "#C8553D"],
        ].map(([x, y, w, wall, roof], k) => (
          <g key={k}>
            <rect x={x as number} y={(y as number) - 46} width={w as number} height="46" fill={wall as string} />
            <path
              d={`M${(x as number) - 6} ${(y as number) - 44}l${(w as number) / 2 + 6}-26l${(w as number) / 2 + 6} 26Z`}
              fill={roof as string}
            />
            <rect x={(x as number) + 12} y={(y as number) - 32} width="14" height="14" fill="#33484E" opacity=".7" />
            <rect x={(x as number) + (w as number) - 26} y={(y as number) - 30} width="12" height="30" fill="#6B4A2A" />
          </g>
        ))}
        <g transform="translate(720 690)">
          <rect x="-3" y="0" width="6" height="120" fill="#4A5A5F" />
          <rect x="-46" y="-56" width="92" height="60" rx="8" fill="#1E8A5A" />
          <path
            d="M-26 -26h36l-10-12m10 12l-10 12"
            stroke="#fff"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
      {/* la ola mira hacia la costa (izquierda); GSAP mueve el grupo exterior */}
      <g className="layer" data-depth="0.85">
        <g className="ts-wave">
          <g transform="translate(1600 0) scale(-1 1)">
            <path
              d="M0 900V560C120 540 240 470 330 360 400 270 500 210 600 230 660 242 700 280 700 320 660 290 610 290 590 320 640 316 670 350 660 390 700 500 820 600 1000 640V900Z"
              fill="url(#ts-wave)"
            />
            <g
              fill="none"
              stroke="#DDF4F2"
              strokeOpacity=".55"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path d="M60 620C180 580 280 500 360 400" />
              <path d="M120 700C260 660 380 560 440 440" />
              <path d="M220 800C380 760 520 660 560 520" />
              <path d="M400 880C560 840 700 760 760 640" />
            </g>
            <path
              className="ts-foam"
              d="M330 360C400 270 500 210 600 230 660 242 700 280 700 320 680 300 656 296 640 300 650 286 640 276 626 280 630 266 616 258 604 262 600 250 584 246 576 254 560 244 540 248 536 262 510 256 494 270 500 284 470 290 470 312 486 318 450 330 456 352 470 356Z"
              fill="#F4FBFB"
            />
            {/* rocío que salta de la cresta */}
            <g fill="#F4FBFB">
              {Array.from({ length: 12 }, (_, k) => (
                <circle
                  key={k}
                  className="ts-spray"
                  cx={f(520 + rnd(k, 15) * 200)}
                  cy={f(200 + rnd(k, 16) * 70)}
                  r={f(3 + rnd(k, 17) * 5)}
                  style={{ animationDelay: `${(-rnd(k, 18) * 2.4).toFixed(2)}s` }}
                />
              ))}
            </g>
          </g>
        </g>
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 6 · Incendio: contraluz de bosque, llamas con turbulencia y helicóptero
// ---------------------------------------------------------------------------

const flamePaths = (offset: number, minH: number, base: number) =>
  Array.from({ length: 30 }, (_, k) => {
    const x = k * 56 + offset;
    const h = Math.round(minH + ((Math.sin(k * 7.3 + offset) + 1) / 2) * 110);
    const tip = base - h;
    return `M${x - 28} ${base}C${x - 36} ${base - 60} ${x - 6} ${tip + 60} ${x} ${tip}C${x + 8} ${tip + 56} ${x + 36} ${base - 60} ${x + 28} ${base}Z`;
  }).join("");

function Fire({ i }: { i: number }) {
  return (
    <World i={i} className="w-fire">
      <defs>
        <linearGradient id="fi-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE6CC" />
          <stop offset=".55" stopColor="#F9B98E" />
          <stop offset="1" stopColor="#E0603A" />
        </linearGradient>
        <radialGradient id="fi-glow" cx=".5" cy="1" r=".7">
          <stop offset="0" stopColor="#FFD36B" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF7A3D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fi-smoke" cx=".45" cy=".45" r=".5">
          <stop offset="0" stopColor="#B99A90" stopOpacity=".75" />
          <stop offset="1" stopColor="#8A6A62" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#fi-sky)" />
      <g className="layer fi-smoke" data-depth="0.1">
        <ellipse cx="1100" cy="260" rx="420" ry="170" fill="url(#fi-smoke)" />
        <ellipse cx="1400" cy="160" rx="300" ry="130" fill="url(#fi-smoke)" />
        <ellipse cx="760" cy="360" rx="300" ry="120" fill="url(#fi-smoke)" />
      </g>
      <g className="layer" data-depth="0.3">
        <g className="fi-heli">
          <g transform="translate(1200 330)">
            <path
              d="M-60 0c0-18 22-30 50-30h40c18 0 30 12 30 30s-14 22-32 22h-56c-20 0-32-8-32-22z"
              fill="#3A1A10"
            />
            <path d="M-60 -4h-80l-6-10h10l12 6h64z" fill="#3A1A10" />
            <path
              d="M-40 26h80M-20 22v8M20 22v8"
              stroke="#3A1A10"
              strokeWidth="5"
            />
            <path
              className="fi-rotor"
              d="M-110 -40h220"
              stroke="#3A1A10"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path d="M-14 -32v-8" stroke="#3A1A10" strokeWidth="5" />
            <path d="M0 30v70" stroke="#3A1A10" strokeWidth="2" />
            <path d="M-16 100h32l-6 26h-20z" fill="#3A1A10" />
          </g>
        </g>
      </g>
      <rect y="420" width={W} height="480" fill="url(#fi-glow)" />
      <g className="layer" data-depth="0.4">
        <path d={forest(2, 690, 60, 60, 46)} fill="#C0583A" opacity=".7" />
        <path d={`M-60 688H${W + 60}V${H}H-60Z`} fill="#C0583A" opacity=".7" />
      </g>
      <g className="layer" data-depth="0.7">
        <g className="fi-flames">
          <path
            className="fi-flame-a"
            d={flamePaths(0, 90, 770)}
            fill="#F7A072"
          />
          <path
            className="fi-flame-b"
            d={flamePaths(28, 40, 770)}
            fill="#FFD36B"
          />
        </g>
        {/* brasas que suben con el aire caliente */}
        <g fill="#FFD36B">
          {Array.from({ length: 16 }, (_, k) => (
            <circle
              key={k}
              className="fi-ember"
              cx={f(380 + rnd(k, 19) * 900)}
              cy={f(700 + rnd(k, 20) * 60)}
              r={f(2 + rnd(k, 21) * 2.5)}
              style={{ animationDelay: `${(-rnd(k, 22) * 3.2).toFixed(2)}s` }}
            />
          ))}
        </g>
        <path d={forest(6, 780, 80, 80, 52)} fill="#6E2818" />
        <path d={`M-60 776H${W + 60}V${H}H-60Z`} fill="#6E2818" />
      </g>
      <g className="layer" data-depth="1">
        <path d={forest(9, 900, 120, 110, 90)} fill="#2B100A" />
        <path d={ridge(3, 870, 30, 8)} fill="#2B100A" />
      </g>
    </World>
  );
}

// ---------------------------------------------------------------------------
// 7 · Resiliencia: plano técnico nocturno, sensores en red y satélite
// ---------------------------------------------------------------------------

const buildings = Array.from({ length: 13 }, (_, k) => {
  const w = 80 + rnd(k, 3) * 60;
  const h = 140 + rnd(k, 4) * 260;
  return { x: 40 + k * 122, w, h };
});
const sensorAt = [1, 4, 7, 10];

function Resilience({ i }: { i: number }) {
  return (
    <World i={i} className="w-resilience">
      <defs>
        <linearGradient id="re-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0B2A33" />
          <stop offset="1" stopColor="#11463F" />
        </linearGradient>
        <pattern
          id="re-grid"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M40 0H0V40"
            fill="none"
            stroke="#2D7A6C"
            strokeOpacity=".35"
            strokeWidth="1"
          />
        </pattern>
        <linearGradient id="re-bld" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C6156" />
          <stop offset="1" stopColor="#0D3934" />
        </linearGradient>
        <pattern
          id="re-win"
          width="18"
          height="22"
          patternUnits="userSpaceOnUse"
        >
          <rect
            x="4"
            y="5"
            width="9"
            height="11"
            rx="1.5"
            fill="#9BE7C9"
            fillOpacity=".55"
          />
        </pattern>
      </defs>
      <rect width={W} height={H} fill="url(#re-sky)" />
      <rect width={W} height={H} fill="url(#re-grid)" />
      <g className="layer re-orbit" data-depth="0.2">
        <path
          d="M900 260C1100 120 1400 100 1560 180"
          fill="none"
          stroke="#5FD3A8"
          strokeOpacity=".35"
          strokeWidth="2"
          strokeDasharray="6 10"
        />
        <g className="re-sat" transform="translate(1340 140)">
          <rect x="-14" y="-10" width="28" height="20" rx="4" fill="#E7FBF4" />
          <rect x="-56" y="-7" width="36" height="14" fill="#5FD3A8" />
          <rect x="20" y="-7" width="36" height="14" fill="#5FD3A8" />
        </g>
      </g>
      <g className="layer" data-depth="0.6">
        {buildings.map((b, k) => (
          <g key={k}>
            <rect
              x={f(b.x)}
              y={f(820 - b.h)}
              width={f(b.w)}
              height={f(b.h)}
              fill="url(#re-bld)"
              stroke="#3FA58A"
              strokeOpacity=".6"
              strokeWidth="2"
            />
            <rect
              x={f(b.x + 6)}
              y={f(830 - b.h)}
              width={f(b.w - 12)}
              height={f(b.h - 30)}
              fill="url(#re-win)"
              className={k % 3 === 0 ? "re-flicker" : undefined}
            />
          </g>
        ))}
        <g
          className="re-links"
          fill="none"
          stroke="#5FD3A8"
          strokeWidth="2.5"
          strokeDasharray="10 12"
        >
          {sensorAt.map((k) => {
            const b = buildings[k];
            return (
              <path
                key={k}
                d={`M${f(b.x + b.w / 2)} ${f(820 - b.h - 18)}Q${f((b.x + 1340) / 2)} ${f(120 + k * 10)} 1340 150`}
              />
            );
          })}
        </g>
        {sensorAt.map((k) => {
          const b = buildings[k];
          const cx = b.x + b.w / 2;
          const cy = 820 - b.h - 18;
          return (
            <g key={k} className="re-sensor">
              <path
                d={`M${f(cx)} ${f(cy + 18)}V${f(cy + 4)}`}
                stroke="#E7FBF4"
                strokeWidth="3"
              />
              <circle
                className="re-ping"
                cx={f(cx)}
                cy={f(cy)}
                r="10"
                fill="none"
                stroke="#5FD3A8"
                strokeWidth="2.5"
                style={{ animationDelay: `${-k * 0.3}s` }}
              />
              <circle
                cx={f(cx)}
                cy={f(cy)}
                r="7"
                fill="#5FD3A8"
                stroke="#E7FBF4"
                strokeWidth="2.5"
              />
            </g>
          );
        })}
      </g>
      <g className="layer" data-depth="1">
        <path d={`M-60 820H${W + 60}V${H}H-60Z`} fill="#082320" />
        <path
          className="re-pulse"
          pathLength={1}
          d="M0 860H520L545 830 570 892 595 846 612 866H1000L1022 838 1044 880 1062 860H1600"
          fill="none"
          stroke="#5FD3A8"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </g>
    </World>
  );
}

export default function Worlds() {
  return (
    <div className="worlds">
      <Antigua i={0} />
      <Climate i={1} />
      <Storm i={2} />
      <Quake i={3} />
      <Volcano i={4} />
      <Tsunami i={5} />
      <Fire i={6} />
      <Resilience i={7} />
      <Antigua i={8} warm />
    </div>
  );
}
