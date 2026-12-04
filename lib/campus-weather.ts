import { easePose } from "./quetzal-flight";
import { drawCampusCracks } from "./campus-cracks";
import { drawFountainFlood } from "./fountain-flood";

// Coordenadas medidas sobre facultad-antigua.webp. El mismo ajuste cover se
// aplica al lienzo y a la ilustración, incluso cuando los lados se recortan.
const WIDTH = 1672;
const HEIGHT = 941;
const VENT = { x: 866, y: 294 };
const SLOPE_FIRE = { x: 1080, y: 443 };
const FOUNTAIN = { x: 827, y: 631 };

export function campusCover(width: number, height: number) {
  const scale = Math.max(width / WIDTH, height / HEIGHT);
  return { scale, x: (width - WIDTH * scale) / 2, y: height - HEIGHT * scale };
}

export function campusWeather(time: number) {
  const weight = (start: number) =>
    easePose((time - start - 0.05) / 0.36) * (1 - easePose((time - start - 0.90) / 0.33));
  return {
    heat: weight(0), rain: weight(1), quake: weight(2), eruption: weight(3),
    flood: weight(4), fire: weight(5), monitoring: weight(6),
  };
}

type Point = { x: number; y: number };
type Canvas = CanvasRenderingContext2D;
type Weather = ReturnType<typeof campusWeather>;
const TAU = 2 * Math.PI;
const fract = (value: number) => value - Math.floor(value);
const seed = (index: number) => fract(Math.sin(index * 127.1 + 77.7) * 43758.5453);

function glow(ctx: Canvas, x: number, y: number, rx: number, ry: number, color: string, opacity: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(rx, ry);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, `rgba(${color},${opacity})`);
  gradient.addColorStop(0.52, `rgba(${color},${opacity * 0.42})`);
  gradient.addColorStop(1, `rgba(${color},0)`);
  ctx.fillStyle = gradient;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

function skyVeil(ctx: Canvas, rgb: string, opacity: number) {
  const fade = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  fade.addColorStop(0, `rgba(${rgb},${opacity})`);
  fade.addColorStop(0.55, `rgba(${rgb},${opacity * 0.58})`);
  fade.addColorStop(1, `rgba(${rgb},${opacity * 0.24})`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// Texturas suaves en memoria. Girar y solapar estos volúmenes evita el borde
// visible de una hilera de círculos y mantiene barata la columna de ceniza.
function smokeTexture(color: readonly [number, number, number]) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 96;
  const ctx = sprite.getContext("2d")!;
  const pixels = ctx.createImageData(sprite.width, sprite.height);
  for (let y = 0; y < sprite.height; y++) {
    for (let x = 0; x < sprite.width; x++) {
      const u = (x - 48) / 48, v = (y - 48) / 48;
      const edge = Math.hypot(u, v);
      const billow = Math.sin(9 * u + 4 * v) * Math.cos(8 * v - 2 * u) +
        Math.cos(21 * u + 3 * v) * Math.sin(16 * v) * 0.4;
      const fade = easePose((1 - edge) * 1.8) * (0.66 + billow * 0.19);
      const index = (y * sprite.width + x) * 4;
      for (let k = 0; k < 3; k++) pixels.data[index + k] = color[k] * (1 - 0.18 * u - 0.14 * v + 0.10 * billow);
      pixels.data[index + 3] = fade * 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return sprite;
}

function plume(ctx: Canvas, sprite: HTMLCanvasElement, origin: Point, strength: number, time: number, ash: boolean, gentle: boolean) {
  const lift = ash ? 278 : 174;
  const count = gentle ? 23 : 37;
  ctx.save();
  for (let i = count - 1; i >= 0; i--) {
    const age = fract(i / count + time * 0.16 + seed(i + 30) * 0.023);
    const spread = age * (seed(i + 100) - 0.5);
    const x = origin.x + 255 * age * age + Math.sin(age * 13 + i) * 17 * age + spread * 105;
    const y = origin.y - lift * age + spread * 44;
    const radius = 9 + age * (ash ? 83 : 64) + seed(i + 17) * age * 27;
    ctx.globalAlpha = strength * (ash ? 0.55 : 0.46) * Math.sin(Math.PI * age) * (1 - age * 0.43);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(i * 1.31 + time * 0.12);
    ctx.drawImage(sprite, -radius, -radius, radius * 2, radius * 2);
    ctx.restore();
  }
  ctx.restore();
}

const lava = [
  [[866, 295], [872, 307], [873, 318], [885, 329], [889, 342], [904, 355], [917, 367], [928, 384]],
  [[864, 296], [857, 308], [850, 325], [844, 329], [839, 348], [823, 361], [808, 378]],
] as const;

function eruption(ctx: Canvas, sprite: HTMLCanvasElement, strength: number, time: number, age: number, gentle: boolean) {
  skyVeil(ctx, "62,49,55", strength * 0.23);
  glow(ctx, VENT.x + 4, VENT.y - 15, 18, 31, "93,76,80", strength * 0.72);
  glow(ctx, VENT.x, VENT.y + 7, 30, 17, "255,114,44", strength * (0.57 + Math.sin(time * 2.4) * 0.07));
  ctx.save();
  ctx.lineCap = ctx.lineJoin = "round";
  const progress = 0.15 + easePose(age / 1.65) * 0.85;
  for (const [index, path] of lava.entries()) {
    ctx.beginPath();
    ctx.moveTo(path[0][0], path[0][1]);
    for (let i = 1; i < path.length; i++) {
      const portion = Math.min(1, Math.max(0, progress * (path.length - 1) - i + 1));
      const [x, y] = path[i - 1];
      ctx.lineTo(x + (path[i][0] - x) * portion, y + (path[i][1] - y) * portion);
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(199,67,31,${strength * 0.56})`;
    ctx.lineWidth = 3.1;
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,149,53,${strength * 0.64})`;
    ctx.lineWidth = 1.28;
    ctx.stroke();
    ctx.setLineDash([2.4, 9.5]);
    ctx.lineDashOffset = -(age * 16 + index * 5);
    ctx.strokeStyle = `rgba(255,205,104,${strength * 0.85})`;
    ctx.stroke();
  }
  for (let i = 0; i < (gentle ? 10 : 22); i++) {
    const age = fract(time * 0.66 + seed(i + 82));
    const travel = seed(i + 133);
    const x = VENT.x + (travel - 0.44) * age * 132;
    const y = VENT.y - age * (78 + 128 * travel) + age * age * 75;
    ctx.fillStyle = `rgba(255,172,73,${strength * (1 - age) * 0.86})`;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + travel * 1.3, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  plume(ctx, sprite, VENT, strength, time, true, gentle);
}

const RAIN_PLANES = [
  { count: 115, speed: 375, length: 14, line: 0.7, opacity: 0.19 },
  { count: 100, speed: 620, length: 24, line: 1.1, opacity: 0.31 },
  { count: 62, speed: 960, length: 40, line: 1.7, opacity: 0.41 },
];

function rainfall(ctx: Canvas, strength: number, time: number, gentle: boolean) {
  skyVeil(ctx, "48,75,92", strength * 0.38);
  glow(ctx, 1020, 25, 970, 146, "43,62,83", strength * 0.64);
  glow(ctx, 1360, 123, 645, 141, "70,90,106", strength * 0.47);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(628, 679);
  ctx.lineTo(1107, 669);
  ctx.lineTo(1385, 941);
  ctx.lineTo(382, 941);
  ctx.closePath();
  ctx.clip();
  glow(ctx, 826, 904, 520, 240, "164,202,220", strength * 0.27);
  ctx.lineWidth = 1.1;
  for (let i = 0; i < (gentle ? 21 : 42); i++) {
    const age = fract(time * (1.1 + 0.65 * seed(i + 31)) + seed(i + 211));
    const y = 680 + seed(i + 94) * 275;
    const scale = (y - 605) / 345;
    const x = 535 + seed(i + 36) * 745;
    ctx.strokeStyle = `rgba(225,240,244,${strength * Math.sin(Math.PI * age) * 0.55})`;
    ctx.beginPath();
    ctx.ellipse(x, y, (2 + age * 16) * scale, (0.55 + age * 3.4) * scale, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
  RAIN_PLANES.forEach((plane, j) => {
    ctx.lineWidth = plane.line;
    ctx.strokeStyle = `rgba(220,240,250,${strength * plane.opacity})`;
    ctx.beginPath();
    const count = gentle ? Math.ceil(plane.count * 0.5) : plane.count;
    for (let i = 0; i < count; i++) {
      const id = i + j * 200;
      const y = fract(seed(id + 67) + time * plane.speed / 1050) * 1050 - 64;
      const x = fract(seed(id + 19) + (y - 200) * 0.00016 + time * 0.021) * (WIDTH + 70) - 35;
      const length = plane.length * (0.7 + seed(id + 78) * 0.6);
      ctx.moveTo(x, y);
      ctx.lineTo(x + length * 0.23, y + length);
    }
    ctx.stroke();
  });
}

function basinWaves(ctx: Canvas, strength: number, time: number) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(FOUNTAIN.x, FOUNTAIN.y, 132, 20, 0, 0, TAU);
  ctx.clip();
  const centerX = FOUNTAIN.x;
  for (let i = 0; i < 5; i++) {
    const age = fract(time * 0.75 + i / 5);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = `rgba(225,244,248,${strength * (1 - age) * 0.69})`;
    ctx.beginPath();
    ctx.ellipse(centerX, FOUNTAIN.y, 11 + age * 192, 1.6 + age * 20, 0, 0.12, Math.PI * 0.98);
    ctx.stroke();
  }
  ctx.restore();
}

function sensors(ctx: Canvas, strength: number, time: number) {
  for (const [i, point] of [{ x: 705, y: 504 }, { x: 1112, y: 507 }, { x: 1073, y: 652 }].entries()) {
    const ping = fract(time * 0.51 + i * 0.28);
    ctx.strokeStyle = `rgba(91,211,196,${strength * (1 - ping) * 0.92})`;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5 + ping * 23, 0, TAU);
    ctx.stroke();
    glow(ctx, point.x, point.y, 12, 12, "154,254,224", strength * 0.88);
  }
}

function drawWeather(
  ctx: Canvas, state: Weather, time: number, phase: number,
  ages: { eruption: number; quake: number; flood: number },
  fog: HTMLCanvasElement, ash: HTMLCanvasElement, gentle: boolean,
) {
  if (state.heat > 0.005) {
    skyVeil(ctx, "241,171,94", state.heat * 0.18);
    glow(ctx, 1351, 85, 610, 356, "255,223,157", state.heat * (0.41 + Math.sin(time * 0.8) * 0.05));
    glow(ctx, 790, 757, 554, 139, "255,228,176", state.heat * 0.14);
  }
  if (state.rain > 0.005) rainfall(ctx, state.rain, time, gentle);
  if (state.quake > 0.005) {
    drawCampusCracks(ctx, state.quake, Math.max(ages.quake, (phase - 2.15) * 4));
    const drift = Math.sin(time * 1.6);
    glow(ctx, 400 + drift * 28, 617, 180, 42, "220,202,175", state.quake * (0.25 + drift * 0.06));
    glow(ctx, 1235 + drift * 24, 601, 195, 52, "220,202,175", state.quake * (0.28 - drift * 0.06));
    basinWaves(ctx, state.quake * 0.72, time);
  }
  if (state.eruption > 0.005) eruption(ctx, ash, state.eruption, time, ages.eruption, gentle);
  if (state.fire > 0.005) {
    skyVeil(ctx, "187,112,73", state.fire * 0.18);
    glow(ctx, SLOPE_FIRE.x, SLOPE_FIRE.y, 45, 17, "245,125,51", state.fire * 0.74);
    plume(ctx, fog, SLOPE_FIRE, state.fire, time + 0.72, false, gentle);
  }
  if (state.monitoring > 0.005) {
    skyVeil(ctx, "43,93,91", state.monitoring * 0.18);
    sensors(ctx, state.monitoring, time);
  }
  const fountain = (1 - Math.max(state.flood, state.quake * 0.8)) * (gentle ? 0.22 : 0.36);
  if (fountain > 0.005) basinWaves(ctx, fountain, time * 0.78);
  if (state.flood > 0.005) {
    drawFountainFlood(ctx, state.flood, time, ages.flood, gentle, easePose((phase - 4.56) / 0.38));
  }
}

export function attachCampusWeather(scene: HTMLElement) {
  const canvas = scene.querySelector<HTMLCanvasElement>(".campus-weather")!;
  const ctx = canvas.getContext("2d");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const fog = ctx && smokeTexture([112, 98, 89]);
  const ash = ctx && smokeTexture([82, 75, 82]);
  let frame = 0, last = 0, lastDraw = 0, clock = 0, time = 0;
  const ages = { eruption: 0, quake: 0, flood: 0 };
  let state = campusWeather(time);
  let fit = campusCover(1, 1), ratio = 1, visible = true, paused = false, dirty = true;
  let lastTransform = "";

  function measure() {
    const width = scene.clientWidth, height = scene.clientHeight;
    if (!width || !height) return;
    ratio = Math.min(window.devicePixelRatio || 1, 1.45, Math.sqrt(1_500_000 / (width * height)));
    fit = campusCover(width, height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    dirty = true;
    schedule();
  }

  function schedule() {
    if (ctx && visible && !document.hidden && !frame && (!paused || dirty)) {
      frame = requestAnimationFrame(paint);
    }
  }

  function cameraTremor(gentle: boolean) {
    const pulse = 1 - easePose(fract(ages.quake / 4.2) / 0.2);
    const tremor = gentle ? 0 : state.quake * pulse * Math.sin(ages.quake * 51) * 1.7;
    const transform = Math.abs(tremor) > 0.05
      ? `translate(${tremor.toFixed(2)}px, ${(tremor * 0.44).toFixed(2)}px) scale(1.006)`
      : "";
    if (transform !== lastTransform) {
      scene.style.transform = transform;
      lastTransform = transform;
    }
  }

  function paint(now: number) {
    frame = 0;
    if (!ctx || !fog || !ash || !visible || document.hidden) return;
    const gentle = media.matches;
    const elapsed = last && !paused ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const step = elapsed * (gentle ? 0.46 : 1);
    clock += step;
    if (state.eruption > 0.005) ages.eruption += step;
    if (state.quake > 0.005) ages.quake += step;
    if (state.flood > 0.005) ages.flood += step;
    if (dirty || !lastDraw || now - lastDraw >= (gentle ? 58 : 30)) {
      dirty = false;
      lastDraw = now;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(fit.scale * ratio, 0, 0, fit.scale * ratio, fit.x * ratio, fit.y * ratio);
      drawWeather(ctx, state, clock, time, ages, fog, ash, gentle);
      cameraTremor(gentle);
    }
    schedule();
  }

  function setTime(progress: number) {
    time = progress;
    state = campusWeather(time);
    if (state.eruption <= 0.005) ages.eruption = 0;
    if (state.quake <= 0.005) ages.quake = 0;
    if (state.flood <= 0.005) ages.flood = 0;
    const intro = 1 - easePose((time - 0.12) / 0.32);
    const dark = Math.max(state.rain, state.eruption, state.monitoring);
    scene.style.setProperty("--campus-intro", String(intro));
    scene.style.setProperty("--campus-light", String((1 - dark) * (1 - intro)));
    scene.style.setProperty("--campus-dark", String(dark));
    scene.style.setProperty("--campus-saturation", String(1 - 0.39 * state.rain - 0.13 * state.eruption));
    scene.style.setProperty("--campus-exposure", String(1 - 0.17 * state.rain - 0.05 * state.eruption));
    dirty = true;
    schedule();
  }

  function stopFrame() {
    cancelAnimationFrame(frame);
    frame = last = lastDraw = 0;
  }

  function setVisible(show: boolean) {
    visible = show;
    if (visible && !document.hidden) schedule();
    else stopFrame();
  }

  function setPaused(next: boolean) {
    if (next === paused) return;
    paused = next;
    stopFrame();
    schedule();
  }

  const resize = new ResizeObserver(measure);
  resize.observe(scene);
  const refresh = () => setVisible(visible);
  const syncMotion = () => setTime(time);
  document.addEventListener("visibilitychange", refresh);
  media.addEventListener("change", syncMotion);
  measure();
  return {
    setTime,
    setVisible,
    setPaused,
    dispose() {
      resize.disconnect();
      stopFrame();
      document.removeEventListener("visibilitychange", refresh);
      media.removeEventListener("change", syncMotion);
      scene.removeAttribute("style");
    },
  };
}
