type Point = readonly [number, number];

type Edge = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  width: number;
  distance: number;
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function prepare(points: readonly Point[], width: number, start: number, duration: number) {
  let distance = 0;
  const edges = points.map(([x, y], i): Edge => {
    if (i) distance += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    const perspective = 0.46 + clamp((y - 666) / 240) * 0.54;
    const taper = i === 0 || i === points.length - 1 ? 0.30 : 0.72 + 0.28 * Math.abs(Math.sin(i * 8.7));
    return { x, y, nx: -dy / length, ny: dx / length, width: width * perspective * taper, distance };
  });
  return { edges, length: distance, start, duration };
}

// Las líneas siguen el adoquín central, desde el borde de la fuente hasta
// el primer plano. La abertura se afina donde se aleja de la cámara.
const cracks = [
  prepare([
    [801, 668], [797, 681], [805, 687], [803, 696], [815, 704],
    [817, 713], [833, 725], [828, 733], [848, 751], [842, 762],
    [860, 775], [856, 783], [877, 797], [867, 809], [885, 831],
    [880, 840], [900, 858], [910, 883], [924, 909], [929, 924],
  ], 4.0, 0.08, 1.39),
  prepare([[848, 751], [830, 749], [820, 753], [803, 749], [788, 756], [772, 755]], 1.55, 0.57, 0.62),
  prepare([[885, 831], [900, 827], [911, 834], [923, 831], [942, 839], [950, 851]], 1.7, 0.91, 0.63),
];

function partialEdges(edges: readonly Edge[], distance: number) {
  const end = edges.findIndex((edge) => edge.distance >= distance);
  if (end <= 0) return edges;
  const a = edges[end - 1], b = edges[end];
  const t = (distance - a.distance) / (b.distance - a.distance || 1);
  return [...edges.slice(0, end), {
    x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
    nx: mix(a.nx, b.nx, t), ny: mix(a.ny, b.ny, t),
    width: mix(a.width, b.width, t) * 0.22, distance,
  }];
}

function ribbon(ctx: CanvasRenderingContext2D, edges: readonly Edge[], near: number, far: number) {
  ctx.beginPath();
  edges.forEach(({ x, y, nx, ny, width }, i) => {
    const px = x + nx * width * near, py = y + ny * width * near;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  for (let i = edges.length - 1; i >= 0; i--) {
    const { x, y, nx, ny, width } = edges[i];
    ctx.lineTo(x + nx * width * far, y + ny * width * far);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawCampusCracks(ctx: CanvasRenderingContext2D, strength: number, age: number) {
  if (strength <= 0.005) return;
  ctx.save();
  const alpha = ctx.globalAlpha * strength;
  for (const crack of cracks) {
    const reached = clamp((age - crack.start) / crack.duration);
    if (reached <= 0.005) continue;
    const distance = crack.length * reached * (2 - reached);
    const edges = reached < 1 ? partialEdges(crack.edges, distance) : crack.edges;
    ctx.globalAlpha = alpha * 0.50;
    ctx.fillStyle = "#775b46";
    ribbon(ctx, edges, -0.63, 0.57);
    ctx.globalAlpha = alpha * 0.58;
    ctx.fillStyle = "#f0cfab";
    ribbon(ctx, edges, 0.22, 0.56);
    ctx.globalAlpha = alpha * 0.76;
    ctx.fillStyle = "#4c3a2d";
    ribbon(ctx, edges, -0.39, 0.23);
  }
  ctx.restore();
}
