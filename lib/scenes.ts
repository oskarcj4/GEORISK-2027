export type QuetzalPose = {
  /** posición del centro, en fracción del viewport (0–1) */
  x: number;
  y: number;
  /** grados */
  r: number;
  /** escala; negativa en sx = vuela hacia la izquierda */
  s: number;
  sx: 1 | -1;
};

/**
 * Cómo entra cada mundo. Cada escena tiene su propia transición para que el
 * recorrido no se sienta como el mismo efecto repetido.
 */
export type Reveal =
  | "none"
  | "sunburst" // círculo que nace del sol
  | "curtain" // cortina de lluvia que baja
  | "fault" // la falla se abre de abajo hacia arriba en zigzag
  | "eruption" // círculo que nace del cráter
  | "tide" // la marea entra en diagonal desde la derecha
  | "blaze" // sube desde el suelo como el fuego
  | "scan" // barrido de izquierda a derecha, como un escáner
  | "dawn"; // amanecer: aparece desde el horizonte

export type Scene = {
  id: string;
  title: string;
  body: string;
  /** tinta del texto de la escena (contraste ≥ 4.5:1 sobre su cielo) */
  ink: string;
  reveal: Reveal;
  quetzal: QuetzalPose;
};

export const scenes: Scene[] = [
  {
    id: "inicio",
    title: "GEORISK 2027",
    body: "I Congreso Internacional de Amenazas Naturales y Evaluación de Riesgos. Octubre de 2027, Campus Antigua, Guatemala.",
    ink: "#123C7A",
    reveal: "none",
    quetzal: { x: 0.84, y: 0.5, r: -4, s: 1, sx: 1 },
  },
  {
    id: "cambio-climatico",
    title: "Cambio climático",
    body: "El calor ya está cambiando el paisaje. Cómo medirlo, modelarlo y adaptarnos, incluida la calidad del aire y del agua que respiramos y bebemos.",
    ink: "#5A230C",
    reveal: "sunburst",
    quetzal: { x: 0.8, y: 0.3, r: 6, s: 0.9, sx: -1 },
  },
  {
    id: "meteorologia",
    title: "Meteorología e hidrología",
    body: "Tormentas más intensas y ríos que crecen en horas. Pronóstico, alerta temprana y manejo de cuencas.",
    ink: "#F2F5FB",
    reveal: "curtain",
    quetzal: { x: 0.82, y: 0.42, r: -10, s: 0.85, sx: 1 },
  },
  {
    id: "sismologia",
    title: "Sismología y geotecnia",
    body: "Guatemala descansa sobre tres placas tectónicas. Del registro sísmico al comportamiento del suelo bajo nuestras ciudades.",
    ink: "#2B2149",
    reveal: "fault",
    quetzal: { x: 0.78, y: 0.24, r: 4, s: 0.85, sx: -1 },
  },
  {
    id: "vulcanologia",
    title: "Vulcanología",
    body: "Fuego, Pacaya y Santiaguito siguen activos, con comunidades enteras a sus faldas. Monitoreo, pronóstico de erupciones y evacuación.",
    ink: "#FFF1E6",
    reveal: "eruption",
    quetzal: { x: 0.84, y: 0.22, r: -14, s: 0.9, sx: 1 },
  },
  {
    id: "tsunamis",
    title: "Tsunamis",
    body: "Dos costas expuestas. Cómo se genera una ola sísmica y cuánto tiempo queda para responder.",
    ink: "#08394A",
    reveal: "tide",
    quetzal: { x: 0.8, y: 0.2, r: 4, s: 0.9, sx: -1 },
  },
  {
    id: "incendios",
    title: "Incendios forestales",
    body: "Temporadas secas más largas. Detección satelital, combate y recuperación del bosque.",
    ink: "#4A1F0A",
    reveal: "blaze",
    quetzal: { x: 0.84, y: 0.24, r: -6, s: 0.95, sx: 1 },
  },
  {
    id: "resiliencia",
    title: "Riesgo, monitoreo y resiliencia",
    body: "Evaluar el riesgo, instrumentar el territorio con sensores y construir infraestructura que resista el próximo evento.",
    ink: "#E7FBF4",
    reveal: "scan",
    quetzal: { x: 0.8, y: 0.22, r: 0, s: 0.9, sx: -1 },
  },
  {
    id: "registro",
    title: "Nos vemos en Antigua",
    body: "Para profesionales, investigadores, especialistas, docentes y público interesado en las ciencias y la gestión del riesgo.",
    ink: "#123C7A",
    reveal: "dawn",
    // la posición final se calcula sobre la foto del campus (data-perch)
    quetzal: { x: 0.8, y: 0.2, r: 0, s: 0.8, sx: -1 },
  },
];
