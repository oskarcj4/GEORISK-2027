type Point = readonly [number, number];
type Material = "paving" | "plaster" | "stone";

type CrackDrawing = {
  route: readonly Point[];
  width: number;
  delay: number;
  duration: number;
};

type Surface = {
  material: Material;
  boundary?: readonly Point[];
  cracks: readonly CrackDrawing[];
};

// Coordinates are in the original 1672 × 941 artwork, before the stage's
// cover transform. Each boundary follows a solid surface in the illustration.
const surfaces: readonly Surface[] = [
  {
    material: "paving",
    boundary: [
      [713, 663], [867, 663], [890, 689], [936, 688], [1037, 740], [1138, 816],
      [1238, 946], [244, 946], [369, 830], [418, 802], [478, 778], [530, 745],
      [610, 708], [680, 691],
    ],
    cracks: [
      {
        route: [
          [790, 669], [784, 684], [799, 699], [796, 709], [819, 719],
          [812, 733], [847, 750], [845, 767], [882, 785], [877, 800],
          [911, 817], [899, 833], [939, 856], [927, 875], [967, 898],
          [970, 916], [1008, 946],
        ],
        width: 5.8, delay: 0.03, duration: 1.68,
      },
      {
        route: [
          [882, 785], [847, 793], [839, 805], [804, 800], [786, 813],
          [747, 817], [734, 836], [700, 829], [677, 845], [641, 850],
          [612, 867], [580, 865], [548, 894], [496, 915], [473, 944],
        ],
        width: 3.3, delay: 0.65, duration: 1.30,
      },
      {
        route: [
          [939, 856], [973, 851], [984, 864], [1012, 859], [1040, 883],
          [1080, 889], [1095, 912], [1158, 941],
        ],
        width: 3.2, delay: 1.08, duration: 0.91,
      },
      {
        route: [[847, 750], [874, 741], [893, 749], [914, 743], [938, 757], [962, 752], [1009, 776], [1046, 776]],
        width: 2.4, delay: 0.49, duration: 0.88,
      },
      {
        route: [[819, 719], [790, 723], [772, 714], [746, 727], [706, 721], [682, 732], [653, 730], [618, 743]],
        width: 1.9, delay: 0.34, duration: 0.80,
      },
      {
        route: [[747, 817], [727, 801], [713, 796], [707, 782], [680, 771], [670, 755], [644, 750]],
        width: 1.6, delay: 0.95, duration: 0.62,
      },
      {
        route: [[641, 850], [633, 828], [618, 822], [618, 807], [595, 798], [575, 778]],
        width: 1.7, delay: 1.27, duration: 0.68,
      },
      {
        route: [[939, 856], [919, 865], [905, 885], [886, 884], [862, 898], [853, 918], [826, 933]],
        width: 2.3, delay: 1.18, duration: 0.83,
      },
      {
        route: [[1040, 883], [1055, 871], [1080, 878], [1123, 877]],
        width: 1.5, delay: 1.48, duration: 0.63,
      },
    ],
  },
  {
    material: "paving",
    boundary: [
      [27, 659], [154, 645], [352, 625], [437, 626], [453, 633], [425, 642],
      [421, 662], [431, 675], [480, 690], [478, 704], [367, 715], [270, 688], [117, 672],
    ],
    cracks: [
      {
        route: [[437, 686], [400, 677], [379, 681], [361, 664], [335, 665], [310, 654], [292, 658], [261, 647], [237, 651], [214, 645]],
        width: 2.5, delay: 0.43, duration: 0.92,
      },
      {
        route: [[361, 664], [350, 674], [325, 675], [294, 682], [268, 678]],
        width: 1.25, delay: 0.75, duration: 0.58,
      },
      {
        route: [[292, 658], [259, 659], [240, 666], [215, 661], [184, 666], [147, 659], [118, 662], [79, 658]],
        width: 1.55, delay: 1.00, duration: 0.72,
      },
    ],
  },
  {
    material: "paving",
    boundary: [
      [1082, 639], [1129, 630], [1263, 638], [1460, 643], [1656, 663], [1656, 683],
      [1488, 664], [1370, 660], [1290, 672], [1205, 700], [1125, 723],
      [1103, 705], [1152, 679], [1151, 660],
    ],
    cracks: [
      {
        route: [[1111, 704], [1150, 690], [1164, 681], [1197, 678], [1222, 664], [1244, 667], [1274, 658], [1297, 661], [1320, 651], [1351, 654]],
        width: 2.3, delay: 0.52, duration: 1.04,
      },
      {
        route: [[1222, 664], [1195, 656], [1190, 648], [1163, 647], [1146, 641]],
        width: 1.4, delay: 0.92, duration: 0.62,
      },
      {
        route: [[1297, 661], [1334, 662], [1358, 654], [1391, 655], [1409, 647], [1441, 650], [1472, 648], [1518, 658], [1561, 658]],
        width: 1.4, delay: 1.19, duration: 0.86,
      },
    ],
  },
  {
    material: "plaster",
    cracks: [
      {
        route: [[243, 361], [245, 371], [240, 382], [251, 391], [245, 403], [249, 413], [241, 427]],
        width: 1.65, delay: 0.58, duration: 0.92,
      },
      {
        route: [[251, 391], [263, 394], [264, 403], [277, 411], [276, 420]],
        width: 0.85, delay: 0.89, duration: 0.56,
      },
      {
        route: [[112, 603], [124, 609], [133, 604], [149, 612], [165, 605], [174, 610], [184, 600]],
        width: 1.55, delay: 0.80, duration: 0.86,
      },
      {
        route: [[580, 520], [582, 529], [578, 538], [585, 548], [580, 556], [583, 566], [573, 579], [577, 588]],
        width: 1.55, delay: 0.41, duration: 0.75,
      },
      {
        route: [[585, 548], [590, 558], [588, 568], [595, 576], [588, 585]],
        width: 0.93, delay: 0.73, duration: 0.48,
      },
      {
        route: [[978, 520], [972, 530], [978, 543], [973, 556], [979, 563], [969, 574], [971, 588]],
        width: 1.75, delay: 0.51, duration: 0.78,
      },
      {
        route: [[973, 556], [985, 563], [989, 572], [1000, 576], [1004, 589]],
        width: 0.86, delay: 0.93, duration: 0.59,
      },
      {
        route: [[1368, 455], [1377, 464], [1374, 479], [1382, 490], [1377, 508], [1382, 518], [1374, 535], [1380, 551]],
        width: 1.7, delay: 0.66, duration: 1.02,
      },
      {
        route: [[1377, 508], [1368, 516], [1369, 531], [1362, 537], [1365, 551]],
        width: 0.98, delay: 1.12, duration: 0.62,
      },
      {
        route: [[1520, 614], [1509, 620], [1498, 615], [1487, 625], [1468, 620], [1460, 625], [1449, 618], [1438, 620]],
        width: 1.55, delay: 0.93, duration: 0.94,
      },
    ],
  },
  {
    material: "stone",
    boundary: [
      [688, 625], [698, 625], [744, 630], [795, 631], [845, 627], [887, 622],
      [904, 622], [903, 637], [893, 646], [854, 655], [777, 656], [736, 653],
      [702, 648], [691, 640],
    ],
    cracks: [
      {
        route: [[831, 628], [826, 633], [829, 638], [825, 642], [829, 647], [826, 653]],
        width: 1.35, delay: 0.41, duration: 0.58,
      },
      {
        route: [[829, 638], [837, 638], [843, 643], [854, 645], [859, 649]],
        width: 0.82, delay: 0.65, duration: 0.42,
      },
      {
        route: [[725, 628], [722, 634], [727, 637], [725, 642], [731, 648], [730, 654]],
        width: 1.15, delay: 0.64, duration: 0.59,
      },
    ],
  },
];

const materialColors = {
  paving: { broken: "#795942", shade: "#49372a", core: "#2d241e", lip: "#e8c397" },
  plaster: { broken: "#a18265", shade: "#76604e", core: "#4f3d33", lip: "#fff0d2" },
  stone: { broken: "#816d5a", shade: "#5c4c3e", core: "#332a22", lip: "#c6aa84" },
};

type Edge = {
  x: number;
  y: number;
  nx: number;
  ny: number;
  width: number;
  distance: number;
};

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const noise = (n: number) => {
  const value = Math.sin(n * 38.173 + 12.385) * 7221.431;
  return value - Math.floor(value);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function prepareCrack(crack: CrackDrawing, material: Material, seed: number) {
  const points: Point[] = [crack.route[0]];
  for (let i = 1; i < crack.route.length; i++) {
    const [x, y] = crack.route[i - 1];
    const [dx, dy] = [crack.route[i][0] - x, crack.route[i][1] - y];
    const length = Math.hypot(dx, dy);
    const subdivisions = Math.max(1, Math.ceil(length / (material === "paving" ? 13 : 5.5)));
    for (let j = 1; j <= subdivisions; j++) {
      const t = j / subdivisions;
      const offset = j === subdivisions ? 0 :
        (noise(seed + i * 51 + j) - 0.5) * Math.min(length * 0.17, crack.width * 1.25);
      points.push([x + dx * t - dy / length * offset, y + dy * t + dx / length * offset]);
    }
  }

  let distance = 0;
  const edges = points.map(([x, y], i): Edge => {
    if (i) distance += Math.hypot(x - points[i - 1][0], y - points[i - 1][1]);
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const length = Math.hypot(dx, dy) || 1;
    const perspective = material === "paving" ? 0.40 + clamp((y - 665) / 285) * 0.72 : 1;
    const endTaper = i === 0 || i === points.length - 1 ? 0.32 : 1;
    const width = crack.width * perspective * endTaper * (0.61 + noise(seed + i * 7) * 0.48);
    return { x, y, nx: -dy / length, ny: dx / length, width, distance };
  });
  return { ...crack, seed, edges, length: distance };
}

const preparedSurfaces = surfaces.map((surface, i) => ({
  ...surface,
  cracks: surface.cracks.map((crack, j) => prepareCrack(crack, surface.material, 1 + i * 313 + j * 31)),
}));

function partialEdges(edges: readonly Edge[], distance: number) {
  const end = edges.findIndex((edge) => edge.distance >= distance);
  if (end === -1) return edges;
  const a = edges[end - 1] || edges[0], b = edges[end];
  const t = (distance - a.distance) / (b.distance - a.distance || 1);
  return [
    ...edges.slice(0, end),
    {
      x: mix(a.x, b.x, t), y: mix(a.y, b.y, t),
      nx: mix(a.nx, b.nx, t), ny: mix(a.ny, b.ny, t),
      width: mix(a.width, b.width, t) * 0.19, distance,
    },
  ];
}

function ribbon(ctx: CanvasRenderingContext2D, edges: readonly Edge[], near: number, far: number) {
  ctx.beginPath();
  edges.forEach(({ x, y, nx, ny, width }, i) => {
    const px = x + nx * width * near, py = y + ny * width * near;
    if (!i) ctx.moveTo(px, py);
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
  const opacity = clamp(strength);
  if (opacity < 0.005 || age < 0) return;
  ctx.save();
  const alpha = ctx.globalAlpha * opacity;

  for (const { material, boundary, cracks } of preparedSurfaces) {
    ctx.save();
    if (boundary) {
      ctx.beginPath();
      ctx.moveTo(boundary[0][0], boundary[0][1]);
      for (const [x, y] of boundary.slice(1)) ctx.lineTo(x, y);
      ctx.closePath();
      ctx.clip();
    }
    const colors = materialColors[material];

    for (const crack of cracks) {
      const reached = clamp((age - crack.delay) / crack.duration);
      if (reached < 0.012) continue;
      const progress = reached * (2 - reached);
      const edges = reached >= 1 ? crack.edges : partialEdges(crack.edges, crack.length * progress);
      if (edges.length < 2) continue;

      ctx.globalAlpha = alpha * 0.55;
      ctx.fillStyle = colors.broken;
      ribbon(ctx, edges, -0.80, 0.72);
      ctx.globalAlpha = alpha * 0.62;
      ctx.fillStyle = colors.lip;
      ribbon(ctx, edges, 0.27, 0.68);
      ctx.globalAlpha = alpha * 0.77;
      ctx.fillStyle = colors.shade;
      ribbon(ctx, edges, -0.47, 0.35);
      ctx.globalAlpha = alpha * 0.91;
      ctx.fillStyle = colors.core;
      ribbon(ctx, edges, -0.34, 0.13);

      // Sparse chips around the widest breaks, concentrated in the near paving.
      if (material === "paving" && crack.width > 2.7) {
        ctx.globalAlpha = alpha * 0.49;
        ctx.fillStyle = colors.broken;
        ctx.beginPath();
        edges.forEach(({ x, y, nx, ny, width }, i) => {
          if (width < 1.3 || noise(crack.seed + i * 137) < 0.68) return;
          const offset = width * (0.8 + noise(i * 19) * 0.7);
          const nx0 = nx * offset, ny0 = ny * offset;
          const size = width * 0.25;
          ctx.moveTo(x + nx0, y + ny0);
          ctx.lineTo(x + nx0 - ny * size, y + ny0 + nx * size);
          ctx.lineTo(x + nx0 + nx * size, y + ny0 + ny * size);
          ctx.closePath();
        });
        ctx.fill();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}
