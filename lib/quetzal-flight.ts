type Point = [number, number, number];
type RGB = [number, number, number];
export type FlightPose = { yaw: number; pitch: number; bank: number };
type Face = { vertices: Point[]; color: RGB; depth: number };

const TAU = 2 * Math.PI;
const EMERALD: RGB = [33, 177, 119];
const JADE: RGB = [16, 120, 89];
const TEAL: RGB = [23, 151, 137];
const PRIMARIES: RGB = [31, 55, 54];
const PEARL: RGB = [232, 237, 218];
const SCARLET: RGB = [188, 45, 60];
const GOLD: RGB = [237, 185, 66];

export function easePose(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

export function turnAngle(from: number, to: number, progress: number) {
  const delta = to - from;
  return from + Math.atan2(Math.sin(delta), Math.cos(delta)) * progress;
}

// Rig de la skill Animated Web Design. La geometría se orienta en tres ejes y
// se proyecta con perspectiva. Las alas y la cola se articulan desde su raíz.
export function drawQuetzal(
  ctx: CanvasRenderingContext2D,
  { yaw, pitch, bank }: FlightPose,
  time: number,
  fold: number,
  bob = 0,
) {
  const faces: Face[] = [];
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const cb = Math.cos(bank), sb = Math.sin(bank);
  const phase = time * TAU * 1.7;

  function rotate([x, y, z]: Point): Point {
    const by = y * cb - z * sb;
    const bz = y * sb + z * cb;
    const px = x * cp + by * sp;
    return [px * cy + bz * sy, -x * sp + by * cp, -px * sy + bz * cy];
  }

  function face(points: Point[], color: RGB) {
    const vertices = points.map(rotate);
    const depth = vertices.reduce((sum, point) => sum + point[2], 0) / vertices.length;
    faces.push({ vertices, color, depth });
  }

  function ellipsoid(center: Point, radius: Point, shade: RGB | ((row: number) => RGB), rows = 8, columns = 14) {
    const sample = (a: number, b: number): Point => [
      center[0] + radius[0] * Math.cos(a) * Math.cos(b),
      center[1] + radius[1] * Math.sin(a),
      center[2] + radius[2] * Math.cos(a) * Math.sin(b),
    ];
    for (let i = 0; i < rows; i++) {
      const a = Math.PI * (i / rows - 0.5), nextA = a + Math.PI / rows;
      for (let j = 0; j < columns; j++) {
        const b = j * TAU / columns, nextB = b + TAU / columns;
        face([sample(a, b), sample(nextA, b), sample(nextA, nextB), sample(a, nextB)],
          typeof shade === "function" ? shade(i) : shade);
      }
    }
  }

  for (const side of [-1, 1]) {
    const segments: [Point, Point][] = [];
    for (let i = 0; i <= 15; i++) {
      const u = i / 15;
      const lag = u * 4 + side * 0.3;
      const x = 38 + u * (193 - 18 * fold);
      const y = 8 + u * (42 + 24 * fold) + Math.sin(phase * 0.66 - lag) * u * 12 * (1 - fold);
      const z = side * (6 + u * 9) + Math.sin(phase * 0.46 - lag) * u * 8 * (1 - fold) - bank * u * u * 21;
      const width = (1 - u) * 5.5 + 0.65;
      segments.push([[x, y, z - width], [x, y, z + width]]);
    }
    for (let i = 1; i < segments.length; i++) {
      const [a, b] = segments[i - 1], [d, c] = segments[i];
      face([a, b, c, d], side === 1 ? TEAL : JADE);
    }
  }

  for (let i = 0; i < 5; i++) {
    const z = (i - 2) * 5;
    face([[25, 14, z - 4], [37, 13, z + 4], [105, 35, z * 1.5 + 3], [111, 40, z * 1.5 - 2]], PEARL);
  }

  for (const side of [-1, 1]) {
    const angle = Math.sin(phase) * 0.75 * (1 - fold) + 0.16 + side * bank * 0.23;
    const point = (x: number, span: number, lift = 0): Point => [
      x + span * 0.50 * fold,
      -8 - Math.sin(angle) * span * (1 - fold) + lift * (1 - fold) + span * 0.13 * fold,
      side * (11 + Math.cos(angle) * span * (1 - fold * 0.89)),
    ];
    face([point(-15, 0), point(-8, 50, -4), point(16, 83), point(67, 58, 3), point(42, 5, 5)], JADE);
    for (let i = 0; i < 10; i++) {
      const x = -7 + i * 9, tip = 132 - i * 5.1, root = 44 - i * 0.9;
      const flex = Math.sin(phase - 0.42) * 8;
      face([point(x - 10, root), point(x - 8, tip - 24, flex), point(x, tip + 4, flex),
        point(x + 6, tip - 9, flex), point(x + 9, root - 3)], i % 2 ? PRIMARIES : [21, 44, 44]);
      face([point(x - 7, root - 5), point(x - 4, root + 29), point(x + 3, root + 33), point(x + 7, root - 2)],
        i % 2 ? EMERALD : TEAL);
    }
  }

  ellipsoid([0, 2, 0], [48, 22, 17], (row) => row >= 4 ? SCARLET : EMERALD);
  ellipsoid([-37, -12, 0], [22, 22, 18], EMERALD);
  ellipsoid([-33, -29, 0], [16, 8, 12], [47, 197, 135], 5, 12);
  for (const side of [-1, 1]) {
    face([[-55, -13, side * 6], [-73, -9, 0], [-56, -5, side * 4]], GOLD);
    ellipsoid([-47, -14, side * 15.5], [3.5, 3.7, 2.2], [12, 29, 25], 4, 6);
    ellipsoid([-48, -15.5, side * 17], [0.9, 0.9, 0.7], [249, 254, 239], 3, 5);
    face([[-1, 21, side * 8], [-5, 30, side * 8], [4, 34, side * 9], [5, 32, side * 9]], [103, 93, 64]);
  }

  faces.sort((a, b) => a.depth - b.depth);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.save();
  ctx.translate(ctx.canvas.width / 2, ctx.canvas.height / 2 + bob);
  ctx.scale(1.10, 1.10);
  ctx.lineJoin = "round";
  ctx.lineWidth = 0.55;
  for (const { vertices, color } of faces) {
    const [a, b, c] = vertices;
    const u = b.map((value, i) => value - a[i]);
    const v = c.map((value, i) => value - a[i]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const light = 0.73 + 0.30 * Math.abs((-0.25 * n[0] - 0.79 * n[1] + 0.52 * n[2]) / (Math.hypot(...n) || 1));
    const tone = color.map((channel) => Math.min(255, Math.round(channel * light)));
    ctx.beginPath();
    for (let i = 0; i < vertices.length; i++) {
      const [x, y, z] = vertices[i];
      const perspective = 780 / (780 - z);
      if (i === 0) ctx.moveTo(x * perspective, y * perspective);
      else ctx.lineTo(x * perspective, y * perspective);
    }
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = `rgb(${tone.join(",")})`;
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}
