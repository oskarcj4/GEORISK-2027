// Projected details use the pixels of the painted courtyard.
const WIDTH = 1672;
const HEIGHT = 941;
const FOUNTAIN_X = 799;
const BASIN_Y = 613;
const TAU = Math.PI * 2;
const fract = (value: number) => value - Math.floor(value);
const seed = (index: number) => fract(Math.sin(index * 78.233 + 17.14) * 43758.5453);
const ramp = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

const TIERS = [
  { y: 530, radius: 13, fall: 20 },
  { y: 550, radius: 22, fall: 25 },
  { y: 575, radius: 30, fall: 35 },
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

function fallingWater(ctx: CanvasRenderingContext2D, strength: number, time: number, gentle: boolean) {
  ctx.lineCap = "round";
  // A local shower catches light on its way down to the top of the fountain.
  const count = gentle ? 19 : 34;
  for (let i = 0; i < count; i++) {
    const x = FOUNTAIN_X - 64 + seed(i + 9) * 134;
    const y = 315 + fract(seed(i + 23) + time * (0.97 + seed(i + 33) * 0.35)) * 291;
    const lower = Math.min(607, y + 7 + seed(i + 17) * 24);
    const fall = lower - y;
    const opacity = strength * (0.12 + seed(i + 29) * 0.23) * ramp((y - 315) / 82);
    ctx.strokeStyle = `rgba(213,232,231,${opacity})`;
    ctx.lineWidth = 0.6 + seed(i + 13) * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + fall * 0.16, lower);
    ctx.stroke();
  }

  for (const [index, tier] of TIERS.entries()) {
    const side = tier.radius * 0.86;
    const gradient = ctx.createLinearGradient(0, tier.y, 0, tier.y + tier.fall);
    gradient.addColorStop(0, `rgba(226,241,232,${strength * 0.13})`);
    gradient.addColorStop(0.25, `rgba(194,221,220,${strength * 0.56})`);
    gradient.addColorStop(0.83, `rgba(238,245,233,${strength * 0.47})`);
    gradient.addColorStop(1, "rgba(228,240,232,0)");
    ctx.strokeStyle = gradient;
    const strands = gentle ? 4 : 6;
    for (let j = 0; j < strands; j++) {
      const direction = j % 2 ? -1 : 1;
      const x = FOUNTAIN_X + direction * side * (0.48 + j / (strands * 1.8));
      const drift = direction * (2 + seed(index * 28 + j) * 3);
      const length = tier.fall * (0.71 + seed(j + 20) * 0.27);
      const breath = 0.92 + Math.sin(time * 4.1 + j * 2.4) * 0.08;
      ctx.lineWidth = (1.8 + seed(j + index * 45) * 3.2) * breath;
      ctx.beginPath();
      ctx.moveTo(x, tier.y + 1);
      ctx.quadraticCurveTo(x + drift, tier.y + length * 0.4, x + drift * 1.2, tier.y + length);
      ctx.stroke();
    }
  }
}

function fillBasin(ctx: CanvasRenderingContext2D, strength: number, time: number, fill: number, gentle: boolean) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(FOUNTAIN_X, BASIN_Y, 102, 5.7 + fill * 2, 0, 0, TAU);
  ctx.clip();
  // Keep the painted pedestal in front of the far side of the basin.
  ctx.beginPath();
  ctx.rect(FOUNTAIN_X - 106, BASIN_Y - 10, 84, 20);
  ctx.rect(FOUNTAIN_X + 22, BASIN_Y - 10, 84, 20);
  ctx.rect(FOUNTAIN_X - 22, BASIN_Y + 4, 44, 6);
  ctx.clip();
  const gradient = ctx.createLinearGradient(0, BASIN_Y - 7, 0, BASIN_Y + 8);
  gradient.addColorStop(0, `rgba(157,194,178,${strength * 0.73})`);
  gradient.addColorStop(0.47, `rgba(101,144,139,${strength * 0.66})`);
  gradient.addColorStop(1, `rgba(188,205,180,${strength * 0.64})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(FOUNTAIN_X - 106, BASIN_Y - 9, 212, 18);
  for (let i = 0; i < 6; i++) {
    const age = fract(i / 6 + time * 0.81);
    const x = FOUNTAIN_X + (i % 2 ? -58 : 50);
    ctx.strokeStyle = `rgba(241,244,229,${strength * (1 - age) * 0.64})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, BASIN_Y, 4 + age * 43, 0.7 + age * 4.1, 0, 0.08, Math.PI * 0.94);
    ctx.stroke();
  }
  ctx.restore();

  const spill = strength * ramp((fill - 0.27) / 0.5);
  if (spill <= 0.002) return;
  const overflow = ctx.createLinearGradient(0, 614, 0, 661);
  overflow.addColorStop(0, `rgba(223,239,221,${spill * 0.63})`);
  overflow.addColorStop(0.53, `rgba(167,205,202,${spill * 0.38})`);
  overflow.addColorStop(1, "rgba(202,220,208,0)");
  ctx.strokeStyle = overflow;
  for (let i = 0; i < (gentle ? 7 : 12); i++) {
    const x = 697 + i * 17.1 + seed(i + 62) * 4;
    const sway = Math.sin(time * 5 + i * 1.7);
    ctx.lineWidth = 1.6 + seed(i + 85) * 3.6 + sway * 0.35;
    ctx.beginPath();
    ctx.moveTo(x, 615 + seed(i + 17) * 2.2);
    ctx.bezierCurveTo(x + 3.5, 630, x - 5, 644, x + sway * 3.2, 655);
    ctx.stroke();
  }
}

function courtyardRunoff(ctx: CanvasRenderingContext2D, strength: number, fill: number, time: number) {
  const wet = strength * ramp((fill - 0.18) / 0.52);
  if (wet <= 0.002) return;
  const reach = (HEIGHT - 652) * ramp(fill);
  const width = reach * 1.45;
  const wash = ctx.createLinearGradient(0, 645, 0, 650 + Math.max(1, reach));
  wash.addColorStop(0, `rgba(111,145,142,${wet * 0.48})`);
  wash.addColorStop(0.47, `rgba(105,144,145,${wet * 0.40})`);
  wash.addColorStop(1, `rgba(147,173,164,${wet * 0.09})`);
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.moveTo(711, 649);
  ctx.bezierCurveTo(722, 666 + reach * 0.18, FOUNTAIN_X - width * 0.45, 644 + reach * 0.63, FOUNTAIN_X - width, 649 + reach);
  ctx.quadraticCurveTo(FOUNTAIN_X, 640 + reach * 1.13 + Math.sin(time * 2) * 3, FOUNTAIN_X + width * 0.85, 648 + reach);
  ctx.bezierCurveTo(FOUNTAIN_X + width * 0.52, 640 + reach * 0.71, 867, 660, 897, 652);
  ctx.closePath();
  ctx.fill();
}

function waterline(x: number, y: number, time: number, gentle: boolean) {
  const amplitude = gentle ? 1.4 : 3.1;
  return y + amplitude * (Math.sin(x * 0.013 - time * 1.8) + Math.sin(x * 0.005 + time * 1.0) * 0.7);
}

function foregroundWater(ctx: CanvasRenderingContext2D, strength: number, time: number, rise: number, gentle: boolean) {
  if (rise <= 0.003 || strength <= 0.003) return;
  // The raised viewpoint transitions through water at the lower edge, leaving
  // the mountain and main facade visible in the same illustration.
  const y = HEIGHT + 8 - 420 * rise;
  const alpha = strength * ramp(rise / 0.47);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-4, waterline(-4, y, time, gentle));
  for (let x = 0; x <= WIDTH + 24; x += 24) ctx.lineTo(x, waterline(x, y, time, gentle));
  ctx.lineTo(WIDTH + 24, HEIGHT + 4);
  ctx.lineTo(-4, HEIGHT + 4);
  ctx.closePath();
  ctx.clip();
  const fill = ctx.createLinearGradient(0, y - 5, 0, HEIGHT + 28);
  fill.addColorStop(0, `rgba(143,182,179,${alpha * 0.31})`);
  fill.addColorStop(0.23, `rgba(97,142,147,${alpha * 0.48})`);
  fill.addColorStop(0.67, `rgba(58,111,126,${alpha * 0.64})`);
  fill.addColorStop(1, `rgba(27,78,99,${alpha * 0.75})`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, y - 7, WIDTH, HEIGHT - y + 10);

  const image = campusImage(ctx.canvas);
  if (image) {
    ctx.save();
    const drift = Math.sin(time * 1.25) * (gentle ? 1.5 : 3.4);
    ctx.translate(drift, y);
    ctx.scale(1, -1);
    const height = y / 0.57;
    ctx.globalAlpha = alpha * 0.20;
    ctx.drawImage(image, 0, 0, image.naturalWidth, y * image.naturalHeight / HEIGHT,
      -12, -height, WIDTH + 24, height);
    ctx.restore();
  }

  const ridges = gentle ? 22 : 41;
  for (let i = 0; i < ridges; i++) {
    const depth = 0.025 + seed(i + 86) * 0.95;
    const row = y + depth * (HEIGHT - y) + Math.sin(i * 1.7 + time * 1.15) * (1 + 2 * depth);
    const x = seed(i + 222) * WIDTH;
    const length = (24 + 174 * seed(i + 194)) * (0.41 + depth);
    const shimmer = 0.70 + 0.29 * Math.sin(time * 1.9 + i * 3.1);
    ctx.strokeStyle = `rgba(231,242,225,${alpha * shimmer * 0.32})`;
    ctx.lineWidth = 0.5 + depth * 1.9;
    ctx.beginPath();
    ctx.moveTo(x, row + 3);
    ctx.bezierCurveTo(x + length * 0.27, row - 4, x + length * 0.68, row - 2, x + length, row + 3);
    ctx.stroke();
  }
  ctx.restore();

  // Broken backlit edge rather than an outlined wall of water.
  for (let i = 0; i < 33; i++) {
    const x = i * 51 + seed(i + 111) * 12;
    const length = 12 + seed(i + 137) * 22;
    const sparkle = 0.54 + Math.sin(time * 2.7 + i * 2.19) * 0.34;
    ctx.strokeStyle = `rgba(226,241,225,${alpha * sparkle * 0.52})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, waterline(x, y, time, gentle) + 0.85);
    ctx.lineTo(x + length, waterline(x + length, y, time, gentle) + 0.85);
    ctx.stroke();
  }
}

/**
 * A downpour fills the fountain and spills along the paving. The optical water
 * foreground rises even at rest. An optional transition input can bring it up
 * immediately for rapid navigation between chapters.
 */
export function drawFountainFlood(
  ctx: CanvasRenderingContext2D,
  strength: number,
  time: number,
  age: number,
  gentle: boolean,
  transition = 0,
) {
  if (strength <= 0.005) return;
  const fill = ramp((age + 0.1) / 1.54);
  const rise = Math.max(ramp((age - 1.22) / 3.2), ramp(transition));
  ctx.save();
  courtyardRunoff(ctx, strength, fill, time);
  fillBasin(ctx, strength, time, fill, gentle);
  fallingWater(ctx, strength, time, gentle);
  foregroundWater(ctx, strength, time, rise, gentle);
  ctx.restore();
}
