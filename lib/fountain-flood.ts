import { easePose } from "./quetzal-flight";

const WIDTH = 1672;
const HEIGHT = 941;
const FOUNTAIN_X = 799;
const BASIN_Y = 614;
const TAU = Math.PI * 2;
const fract = (value: number) => value - Math.floor(value);
const seed = (index: number) => fract(Math.sin(index * 78.233 + 17.14) * 43758.5453);

type Canvas = CanvasRenderingContext2D;

const TIERS = [
  { y: 529, radius: 13, fall: 18 },
  { y: 550, radius: 22, fall: 22 },
  { y: 576, radius: 34, fall: 31 },
];

const reflectionSources = new WeakMap<HTMLCanvasElement, HTMLImageElement>();

function campusImage(canvas: HTMLCanvasElement) {
  const cached = reflectionSources.get(canvas);
  if (cached) return cached;
  const image = canvas.parentElement?.querySelector<HTMLImageElement>(".campus-background");
  if (image?.complete && image.naturalWidth) {
    reflectionSources.set(canvas, image);
    return image;
  }
}

function downpour(ctx: Canvas, strength: number, time: number, gentle: boolean) {
  const shower = ctx.createLinearGradient(0, 337, 0, 608);
  shower.addColorStop(0, "rgba(221,237,240,0)");
  shower.addColorStop(0.26, `rgba(203,223,230,${strength * 0.34})`);
  shower.addColorStop(0.86, `rgba(218,234,236,${strength * 0.62})`);
  shower.addColorStop(1, "rgba(221,237,240,0)");
  ctx.strokeStyle = shower;
  ctx.lineWidth = gentle ? 0.85 : 1.05;
  ctx.beginPath();
  for (let i = 0; i < (gentle ? 40 : 72); i++) {
    const spread = (seed(i + 9) + seed(i + 103) - 1) * 179;
    const y = 337 + fract(seed(i + 23) + time * (1.75 + seed(i + 33) * 0.55)) * 271;
    const x = FOUNTAIN_X + spread + (y - 440) * 0.18;
    const fall = Math.min(608 - y, 10 + seed(i + 17) * 22);
    ctx.moveTo(x, y);
    ctx.lineTo(x + fall * 0.18, y + fall);
  }
  ctx.stroke();
}

function tierWater(ctx: Canvas, strength: number, time: number, gentle: boolean) {
  for (const [index, tier] of TIERS.entries()) {
    const sheet = ctx.createLinearGradient(0, tier.y, 0, tier.y + tier.fall);
    sheet.addColorStop(0, `rgba(233,240,231,${strength * 0.68})`);
    sheet.addColorStop(0.38, `rgba(187,211,208,${strength * 0.66})`);
    sheet.addColorStop(0.83, `rgba(227,239,229,${strength * 0.52})`);
    sheet.addColorStop(1, "rgba(233,243,232,0)");
    ctx.strokeStyle = sheet;
    const count = gentle ? 6 : 10;
    for (let i = 0; i < count; i++) {
      const side = i % 2 ? -1 : 1;
      const offset = tier.radius * (0.41 + i / (count * 1.52));
      const x = FOUNTAIN_X + side * offset;
      const y = tier.y + 3 * (1 - offset / tier.radius);
      const id = index * 25 + i;
      const length = tier.fall * (0.77 + seed(id + 20) * 0.27);
      const drift = side * (2 + seed(id + 64) * 3);
      ctx.lineWidth = (1.1 + seed(id + 29) * 2.4) * (0.92 + 0.08 * Math.sin(time * 5 + id * 1.6));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + drift, y + length * 0.42, x + drift * 1.2, y + length);
      ctx.stroke();
    }
  }
}

function basin(ctx: Canvas, strength: number, time: number, fill: number, gentle: boolean) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(FOUNTAIN_X, BASIN_Y, 105, 5 + fill * 2, 0, 0, TAU);
  ctx.clip();
  // El pedestal divide el reflejo y queda por delante del agua.
  ctx.beginPath();
  ctx.rect(FOUNTAIN_X - 106, BASIN_Y - 9, 84, 18);
  ctx.rect(FOUNTAIN_X + 22, BASIN_Y - 9, 84, 18);
  ctx.rect(FOUNTAIN_X - 22, BASIN_Y + 4, 44, 5);
  ctx.clip();
  const fillColor = ctx.createLinearGradient(0, BASIN_Y - 7, 0, BASIN_Y + 8);
  fillColor.addColorStop(0, `rgba(87,122,118,${strength * 0.67})`);
  fillColor.addColorStop(0.58, `rgba(130,169,165,${strength * 0.81})`);
  fillColor.addColorStop(1, `rgba(225,229,185,${strength * 0.78})`);
  ctx.fillStyle = fillColor;
  ctx.fillRect(FOUNTAIN_X - 106, BASIN_Y - 8, 212, 16);
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 8; i++) {
    const age = fract(i / 8 + time * 0.87);
    const x = FOUNTAIN_X + (i % 2 ? -50 : 46);
    ctx.strokeStyle = `rgba(239,245,230,${strength * (1 - age) * 0.81})`;
    ctx.beginPath();
    ctx.ellipse(x, BASIN_Y - 1, 4 + age * 52, 0.7 + age * 4.4, 0, 0.09, Math.PI * 0.93);
    ctx.stroke();
  }
  ctx.restore();

  const spill = strength * easePose((fill - 0.16) / 0.56);
  if (spill <= 0.002) return;
  const overflow = ctx.createLinearGradient(0, 615, 0, 657);
  overflow.addColorStop(0, `rgba(224,236,224,${spill * 0.80})`);
  overflow.addColorStop(0.53, `rgba(171,193,187,${spill * 0.58})`);
  overflow.addColorStop(0.94, `rgba(220,234,218,${spill * 0.4})`);
  overflow.addColorStop(1, "rgba(220,234,218,0)");
  ctx.strokeStyle = overflow;
  const count = gentle ? 9 : 14;
  for (let i = 0; i < count; i++) {
    const side = (i / (count - 1) - 0.5) * 2;
    const x = FOUNTAIN_X + side * 101 + (seed(i + 62) - 0.5) * 12;
    const y = 616 + (1 - Math.abs(side)) * 3 + seed(i + 72) * 2;
    const sway = Math.sin(time * 5 + i * 1.7);
    ctx.lineWidth = 1.15 + seed(i + 85) * 4.4 + sway * 0.45;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + side * 7, y + 7, x - side * 5, 641, x + side * 8 + sway * 2.2, 655);
    ctx.stroke();
  }

  for (let i = 0; i < (gentle ? 10 : 23); i++) {
    const age = fract(seed(i + 143) + time * (1.6 + seed(i + 164)));
    const x = FOUNTAIN_X + (seed(i + 98) - 0.5) * 245;
    const y = 654 - 16 * age * (1 - age) + seed(i + 125) * 6;
    ctx.fillStyle = `rgba(233,243,223,${spill * Math.sin(age * Math.PI) * 0.69})`;
    ctx.beginPath();
    ctx.ellipse(x, y, 1 + seed(i + 137) * 1.8, 0.45 + age * 0.5, 0, 0, TAU);
    ctx.fill();
  }
}

function courtyardRunoff(ctx: Canvas, strength: number, fill: number, time: number, gentle: boolean) {
  const wet = strength * easePose((fill - 0.12) / 0.74);
  if (wet <= 0.003) return;

  const reach = 55 + easePose(fill) * 129;
  const row = (depth: number) => 652 + reach * depth;
  const spread = 63 + reach * 0.71;
  const wobble = Math.sin(time * 1.15) * 1.85;
  const puddle = new Path2D();
  puddle.moveTo(694, 644);
  puddle.bezierCurveTo(670, row(0.04), 684, row(0.12), 672, row(0.20));
  puddle.bezierCurveTo(662, row(0.24), 640, row(0.23), 627, row(0.33));
  puddle.bezierCurveTo(614, row(0.40), 674, row(0.38), 660, row(0.49));
  puddle.bezierCurveTo(649, row(0.58), 774 - spread, row(0.66), 790 - spread, row(0.75));
  puddle.bezierCurveTo(801 - spread, row(0.80), 711, row(0.74), 721, row(0.82));
  puddle.bezierCurveTo(734, row(0.90), 770, row(0.87), 802, row(0.89));
  puddle.bezierCurveTo(837, row(0.91), 848, row(1.01), 880, row(1) + wobble);
  puddle.bezierCurveTo(931, row(0.98), 904, row(0.88), 938, row(0.84));
  puddle.bezierCurveTo(963, row(0.82), 843 + spread, row(0.78), 816 + spread, row(0.69));
  puddle.bezierCurveTo(807 + spread, row(0.64), 936, row(0.62), 942, row(0.53));
  puddle.bezierCurveTo(954, row(0.41), 917, row(0.37), 928, row(0.28));
  puddle.bezierCurveTo(935, row(0.21), 902, row(0.19), 909, row(0.10));
  puddle.bezierCurveTo(912, row(0.04), 925, 653, 909, 644);
  puddle.closePath();

  ctx.save();
  ctx.clip(puddle);
  const wetStone = ctx.createLinearGradient(0, 647, 0, row(1));
  wetStone.addColorStop(0, `rgba(74,101,94,${wet * 0.60})`);
  wetStone.addColorStop(0.28, `rgba(106,147,147,${wet * 0.43})`);
  wetStone.addColorStop(0.59, `rgba(129,162,157,${wet * 0.44})`);
  wetStone.addColorStop(1, `rgba(99,133,126,${wet * 0.26})`);
  ctx.fillStyle = wetStone;
  ctx.fillRect(500, 644, 620, reach + 18);

  const image = campusImage(ctx.canvas);
  if (image) {
    // Las ondulaciones cortan el reflejo y el fondo sigue mostrando el adoquín.
    for (let i = 0; i < 13; i++) {
      const ripple = Math.sin(time * 1.7 + i * 1.2);
      ctx.save();
      ctx.translate(FOUNTAIN_X + ripple * (1 + i * 0.28), 662 + i * 7.75);
      ctx.scale(1, -1);
      ctx.globalAlpha = wet * (0.083 + ripple * 0.035) * (1 - i * 0.045);
      ctx.drawImage(image, 547, 642 - i * 13, 504, 13, -258, 0, 516, 8);
      ctx.restore();
    }
  }
  ctx.strokeStyle = `rgba(66,92,85,${wet * 0.17})`;
  ctx.lineWidth = 4;
  ctx.stroke(puddle);

  for (let i = 0; i < (gentle ? 22 : 42); i++) {
    const travel = fract(seed(i + 173) + time * (0.11 + seed(i + 229) * 0.15));
    const depth = 0.12 + travel * 0.88;
    const y = row(depth);
    const x = FOUNTAIN_X + (seed(i + 187) - 0.5) * (155 + spread * depth * 1.3);
    const width = (4 + seed(i + 64) * 38) * (0.44 + depth * 0.8);
    const shine = Math.sin(travel * Math.PI) * (0.41 + seed(i + 66) * 0.53);
    ctx.strokeStyle = `rgba(226,238,225,${wet * shine})`;
    ctx.lineWidth = 0.66 + depth * 1.17;
    ctx.beginPath();
    ctx.ellipse(x, y, width, (0.7 + seed(i + 201) * 1.55) * depth, 0, i % 2 ? 0.4 : 3.45, i % 2 ? 2.7 : 5.8);
    ctx.stroke();
  }
  ctx.restore();
}

function waterline(x: number, y: number, time: number, gentle: boolean) {
  const amplitude = gentle ? 1.1 : 2.3;
  return y + amplitude * (Math.sin(x * 0.013 - time * 1.8) + Math.sin(x * 0.005 + time) * 0.7);
}

function foregroundWater(ctx: Canvas, time: number, rise: number, gentle: boolean) {
  if (rise <= 0.003) return;
  const y = HEIGHT + 6 - (gentle ? 274 : 361) * rise;
  const alpha = easePose(rise / 0.56);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-4, waterline(-4, y, time, gentle));
  for (let x = 0; x <= WIDTH + 24; x += 24) ctx.lineTo(x, waterline(x, y, time, gentle));
  ctx.lineTo(WIDTH + 24, HEIGHT + 4);
  ctx.lineTo(-4, HEIGHT + 4);
  ctx.closePath();
  ctx.clip();

  const fill = ctx.createLinearGradient(0, y - 3, 0, HEIGHT + 16);
  fill.addColorStop(0, `rgba(180,204,187,${alpha * 0.24})`);
  fill.addColorStop(0.13, `rgba(122,165,158,${alpha * 0.33})`);
  fill.addColorStop(0.54, `rgba(75,125,126,${alpha * 0.48})`);
  fill.addColorStop(1, `rgba(48,96,109,${alpha * 0.64})`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, y - 6, WIDTH, HEIGHT - y + 8);

  for (let i = 0; i < (gentle ? 19 : 34); i++) {
    const depth = 0.025 + seed(i + 86) * 0.95;
    const row = y + depth * (HEIGHT - y) + Math.sin(i * 1.7 + time * 1.15) * (1 + 2 * depth);
    const x = seed(i + 222) * WIDTH;
    const length = (28 + 137 * seed(i + 194)) * (0.45 + depth);
    const shimmer = 0.68 + 0.30 * Math.sin(time * 1.9 + i * 3.1);
    ctx.strokeStyle = `rgba(226,239,222,${alpha * shimmer * 0.26})`;
    ctx.lineWidth = 0.6 + depth * 1.75;
    ctx.beginPath();
    ctx.moveTo(x, row);
    ctx.quadraticCurveTo(x + length * 0.53, row - 3 * depth, x + length, row + depth);
    ctx.stroke();
  }
  ctx.restore();

  ctx.lineWidth = 1.25;
  for (let i = 0; i < 39; i++) {
    const x = i * 44 + seed(i + 111) * 12;
    const length = 13 + seed(i + 137) * 29;
    const sparkle = 0.58 + Math.sin(time * 2.7 + i * 2.19) * 0.29;
    ctx.strokeStyle = `rgba(236,244,225,${alpha * sparkle * 0.58})`;
    ctx.beginPath();
    ctx.moveTo(x, waterline(x, y, time, gentle) + 1.15);
    ctx.lineTo(x + length, waterline(x + length, y, time, gentle) + 1.15);
    ctx.stroke();
  }
}

export function drawFountainFlood(
  ctx: Canvas,
  strength: number,
  time: number,
  age: number,
  gentle: boolean,
  transition: number,
) {
  const fill = easePose((age + 0.16) / 1.52);
  ctx.save();
  ctx.lineCap = "round";
  if (strength > 0.005) {
    courtyardRunoff(ctx, strength, fill, time, gentle);
    basin(ctx, strength, time, fill, gentle);
    tierWater(ctx, strength, time, gentle);
    downpour(ctx, strength, time, gentle);
  }
  foregroundWater(ctx, time, transition, gentle);
  ctx.restore();
}
