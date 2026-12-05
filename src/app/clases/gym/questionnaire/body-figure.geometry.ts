/**
 * Geometría de los personajes (ilustración plana, sin contornos).
 * Medidas en unidades del viewBox (120 x 240); los anchos son media anchura.
 */
export type HairStyle =
  | 'long'
  | 'bob'
  | 'curly'
  | 'ponytail'
  | 'wavy'
  | 'short'
  | 'side'
  | 'buzz'
  | 'quiff';

export type Pose = 'stand' | 'hip' | 'flex' | 'raise';

export interface BodyShape {
  neck: number;
  shoulders: number;
  chest: number;
  waist: number;
  hips: number;
  upperArm: number;
  forearm: number;
  calf: number;
  /** 0 = sin definición, 1 = atlético, 2 = musculoso. */
  muscle?: 0 | 1 | 2;
  pose?: Pose;
  belly?: boolean;
  hair?: HairStyle;
  /** Solo mujer: bikini en vez de malla entera. */
  bikini?: boolean;
}

export interface Limb {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  shade: boolean;
}

export interface Blob {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  shade: boolean;
}

export interface Circle {
  cx: number;
  cy: number;
  r: number;
}

export interface BodyGeometry {
  torso: string;
  torsoShade: string;
  legs: { d: string; shade: boolean }[];
  feet: Blob[];
  arms: Limb[];
  hands: Blob[];
  bulges: Blob[];
  suit: string[];
  straps: string[];
  muscles: string[];
  hairBack: string;
  hairBackCircles: Circle[];
  hairFront: string;
}

type Point = [number, number];

const C = 60;
const f = (n: number) => n.toFixed(1);

/** Segmentos Bézier suaves que pasan por los puntos (sin el "M" inicial). */
function curve(points: Point[]): string {
  let d = '';
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d +=
      ` C ${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)}` +
      ` ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)}` +
      ` ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

function smooth(points: Point[]): string {
  return `M ${f(points[0][0])} ${f(points[0][1])}${curve(points)}`;
}

export function buildBodyGeometry(
  s: BodyShape,
  female: boolean,
  poseOverride?: Pose,
): BodyGeometry {
  const muscle = s.muscle ?? 0;
  const pose = poseOverride ?? s.pose ?? 'stand';

  // Torso ------------------------------------------------------
  const profile: Point[] = [
    [s.neck, 32],
    [s.neck, 43],
    [s.shoulders - 5, 48],
    [s.shoulders, 58],
    [s.chest, 76],
    [s.waist, 100],
    [s.hips, 122],
    [s.hips * 0.9, 134],
    [0, 141],
  ];
  const w = (y: number): number => {
    for (let i = 1; i < profile.length; i++) {
      const [x0, y0] = profile[i - 1];
      const [x1, y1] = profile[i];
      if (y <= y1) {
        return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
      }
    }
    return 0;
  };
  const left = profile.map(([x, y]) => [C - x, y] as Point);
  const right = [...profile].reverse().map(([x, y]) => [C + x, y] as Point);
  const torso = `${smooth([...left, ...right.slice(1)])} Z`;

  // Sombra lateral del torso (lado derecho del dibujo).
  const shadeYs = [50, 58, 76, 100, 122, 134];
  const outer = shadeYs.map((y) => [C + w(y), y] as Point);
  const inner = [...shadeYs].reverse().map((y) => [C + w(y) * 0.6, y] as Point);
  const torsoShade = `${smooth(outer)} L ${f(inner[0][0])} ${f(inner[0][1])}${curve(inner)} Z`;

  // Piernas (la derecha un poco cruzada hacia adentro, como contrapposto)
  const legs: BodyGeometry['legs'] = [];
  const feet: Blob[] = [];
  for (const side of [-1, 1]) {
    const relaxed = side === 1;
    const kneeX = s.hips * 0.42 + 1.2 - (relaxed ? 1.8 : 0);
    const ankleX = s.hips * 0.3 + 2 - (relaxed ? 2.5 : 0);
    const knee = s.calf * 0.8;
    const ankle = s.calf * 0.42;
    const innerThigh = (kneeX - knee / 2) * 0.45 + 0.6;
    const x = (value: number) => C + side * value;
    legs.push({
      shade: relaxed,
      d: `${smooth([
        [x(0.6), 132],
        [x(s.hips), 120],
        [x(s.hips * 0.95), 140],
        [x(kneeX + knee / 2), 178],
        [x(kneeX + s.calf / 2 + 0.5), 194],
        [x(ankleX + ankle / 2), 224],
        [x(ankleX - ankle / 2), 224],
        [x(kneeX - s.calf / 2 + 1), 196],
        [x(kneeX - knee / 2), 178],
        [x(innerThigh), 152],
        [x(0.6), 140],
      ])} Z`,
    });
    feet.push({ cx: x(ankleX + 1.5), cy: 227, rx: 5.2, ry: 2.8, shade: relaxed });
  }

  // Ropa -------------------------------------------------------
  const suit: string[] = [];
  let straps: string[] = [];
  const crotch = 139;

  if (female) {
    const w64 = w(64) + 0.5;
    const neckline =
      `M ${f(C - w64)} 63 Q ${f(C - w64 * 0.5)} 73 ${C} 70 ` +
      `Q ${f(C + w64 * 0.5)} 73 ${f(C + w64)} 63`;
    straps = [-1, 1].map(
      (side) =>
        `M ${f(C + side * (s.neck + 2))} 45 L ${f(C + side * w64 * 0.75)} 65`,
    );
    const sideDown = (from: number, to: number, side: number): Point[] => {
      const ys: number[] = [];
      for (let y = from; y <= to; y += 6) ys.push(y);
      if (ys[ys.length - 1] !== to) ys.push(to);
      return ys.map((y) => [C + side * (w(y) + 0.5), y] as Point);
    };

    if (s.bikini) {
      const r = sideDown(63, 82, 1);
      const l = sideDown(63, 82, -1).reverse();
      suit.push(
        `${neckline}${curve(r)} Q ${C} 84 ${f(C - w(82) - 0.5)} 82${curve(l)} Z`,
        `M ${f(C - w(117) - 0.5)} 117 Q ${C} 120 ${f(C + w(117) + 0.5)} 117 ` +
          `Q ${f(C + s.hips * 0.55)} 127 ${C + 3} ${crotch} L ${C - 3} ${crotch} ` +
          `Q ${f(C - s.hips * 0.55)} 127 ${f(C - w(117) - 0.5)} 117 Z`,
      );
    } else {
      const r = sideDown(63, 117, 1);
      const l = sideDown(63, 117, -1).reverse();
      suit.push(
        `${neckline}${curve(r)} Q ${f(C + s.hips * 0.55)} 127 ${C + 3} ${crotch} ` +
          `L ${C - 3} ${crotch} Q ${f(C - s.hips * 0.55)} 127 ${f(C - w(117) - 0.5)} 117` +
          `${curve(l)} Z`,
      );
    }
  } else {
    // Short de baño.
    const hem = 148;
    const kneeX = s.hips * 0.42 + 1.2;
    const innerThigh = (kneeX - s.calf * 0.4) * 0.45 + 0.6;
    const half: Point[] = [
      [w(113) + 0.6, 113],
      [s.hips + 1, 122],
      [s.hips * 0.97 + 1, hem],
      [Math.max(1.5, innerThigh - 0.5), hem],
      [0, 141],
    ];
    const l = half.map(([x, y]) => `${f(C - x)} ${f(y)}`);
    const r = [...half].reverse().map(([x, y]) => `${f(C + x)} ${f(y)}`);
    suit.push(`M ${[...l, ...r].join(' L ')} Z`);
  }

  // Brazos (siempre 2 segmentos y 1 mano por lado, para poder interpolar poses)
  const arms: Limb[] = [];
  const hands: Blob[] = [];
  const bulges: Blob[] = [];
  const shoulderX = s.shoulders - s.upperArm / 2 + 1;

  for (const side of [-1, 1]) {
    const x = (value: number) => C + side * value;
    const shade = side === 1;
    const armPose: Pose =
      pose === 'hip' ? (side === -1 ? 'hip' : 'stand') : pose;
    const limb = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      width: number,
    ): Limb => ({ x1: x(ax), y1: ay, x2: x(bx), y2: by, width, shade });

    if (armPose === 'flex') {
      const elbowX = s.shoulders + 15;
      const fistX = s.shoulders + 16.5;
      arms.push(
        limb(shoulderX, 60, elbowX, 63, s.upperArm),
        limb(elbowX, 63, fistX, 37, s.forearm),
      );
      bulges.push({
        cx: x(shoulderX + (elbowX - shoulderX) * 0.58),
        cy: 61 - s.upperArm * 0.42,
        rx: s.upperArm * 0.58,
        ry: s.upperArm * 0.48,
        shade,
      });
      const r = s.forearm * 0.6 + 1.2;
      hands.push({ cx: x(fistX), cy: 33.5, rx: r, ry: r, shade });
    } else if (armPose === 'raise') {
      const elbowX = s.shoulders + 8;
      const handX = s.shoulders + 13;
      arms.push(
        limb(shoulderX, 60, elbowX, 38, s.upperArm),
        limb(elbowX, 38, handX, 15, s.forearm),
      );
      const r = s.forearm * 0.6 + 1.2;
      hands.push({ cx: x(handX + 0.5), cy: 11.5, rx: r, ry: r * 1.1, shade });
    } else if (armPose === 'hip') {
      const elbowX = Math.max(s.chest, s.waist) + s.upperArm / 2 + 9;
      const handX = s.waist + 1.5;
      arms.push(
        limb(shoulderX, 60, elbowX, 90, s.upperArm),
        limb(elbowX, 90, handX, 106, s.forearm),
      );
      hands.push({
        cx: x(handX),
        cy: 107,
        rx: s.forearm * 0.55 + 1,
        ry: s.forearm * 0.7 + 1.2,
        shade,
      });
    } else {
      const elbowX = Math.max(
        shoulderX + 2.5,
        Math.max(s.chest, s.waist) + s.upperArm / 2 + 2.5,
      );
      const wristX = Math.max(elbowX + 1.5, s.hips + s.forearm / 2 + 3);
      arms.push(
        limb(shoulderX, 60, elbowX, 101, s.upperArm),
        limb(elbowX, 101, wristX, 141, s.forearm),
      );
      hands.push({
        cx: x(wristX + 0.5),
        cy: 147,
        rx: s.forearm * 0.5 + 1,
        ry: s.forearm * 0.75 + 1.5,
        shade,
      });
    }

    if (muscle >= 1 && armPose !== 'flex') {
      // Deltoides redondeado.
      bulges.push({
        cx: x(shoulderX + 1),
        cy: 64,
        rx: s.upperArm * 0.58,
        ry: s.upperArm * 0.8,
        shade,
      });
    }
  }

  // Definición muscular ----------------------------------------
  const muscles: string[] = [];
  const px = (side: number, value: number) => f(C + side * value);
  const showsBelly = !female || !!s.bikini;

  if (muscle >= 1) {
    if (showsBelly) {
      const a = s.waist * 0.38;
      muscles.push(`M 60 ${female ? 88 : 86} L 60 111`);
      (muscle === 2 ? [92, 98, 104] : [94, 101]).forEach((y) =>
        muscles.push(`M ${f(60 - a)} ${y} Q 60 ${y + 1.6} ${f(60 + a)} ${y}`),
      );
      for (const side of [-1, 1]) {
        muscles.push(
          `M ${px(side, s.waist * 0.85)} 102 Q ${px(side, s.waist * 0.62)} 110 ${px(side, s.waist * 0.42)} 113`,
        );
      }
    }
    if (!female) {
      for (const side of [-1, 1]) {
        muscles.push(
          `M ${px(side, s.chest * 0.85)} 77 Q ${px(side, s.chest * 0.45)} ${muscle === 2 ? 88 : 85} 60 ${muscle === 2 ? 82 : 80}`,
        );
      }
      muscles.push(`M 60 69 L 60 ${muscle === 2 ? 82 : 80}`);
    }
    for (const side of [-1, 1]) {
      const kneeX = s.hips * 0.42 + 1.2 - (side === 1 ? 1.8 : 0);
      const knee = s.calf * 0.8;
      const hem = female ? 142 : 150;
      muscles.push(
        `M ${px(side, kneeX - knee * 0.15)} 174 Q ${px(side, kneeX - knee * 0.55)} ${hem + 14} ${px(side, kneeX - knee * 0.05)} ${hem + 5}`,
      );
      if (muscle === 2) {
        muscles.push(
          `M ${px(side, kneeX + knee * 0.35)} 173 Q ${px(side, kneeX + knee * 0.45)} ${hem + 14} ${px(side, kneeX + knee * 0.15)} ${hem + 4}`,
          `M ${px(side, kneeX + s.calf * 0.3)} 186 Q ${px(side, kneeX - s.calf * 0.1)} 198 ${px(side, kneeX + s.calf * 0.05)} 208`,
        );
      }
    }
  }

  if (s.belly && showsBelly) {
    muscles.push(`M ${f(60 - s.waist * 0.8)} 99 Q 60 115 ${f(60 + s.waist * 0.8)} 99`);
  }

  // Pelo -------------------------------------------------------
  const hair = s.hair ?? (female ? 'long' : 'short');
  let hairBack = '';
  let hairBackCircles: Circle[] = [];
  let hairFront = '';

  switch (hair) {
    case 'long':
      hairBack =
        'M 47 22 Q 45 7 60 8 Q 75 7 73 22 Q 75 42 80 60 Q 72 66 67 55 L 53 55 Q 48 66 40 60 Q 45 42 47 22 Z';
      hairFront = 'M 48.5 26 Q 47 9 60 9.5 Q 73 9 71.5 26 Q 69 15 61 15 Q 53 16 48.5 26 Z';
      break;
    case 'wavy':
      hairBack =
        'M 47 22 Q 44 7 60 8 Q 76 7 73 22 Q 79 32 75 42 Q 81 52 74 60 Q 68 58 67 50 L 53 50 Q 52 58 46 60 Q 39 52 45 42 Q 41 32 47 22 Z';
      hairFront = 'M 48.5 27 Q 46 9 60 9.5 Q 74 9 71.5 24 Q 66 14 57 16 Q 51 18 48.5 27 Z';
      break;
    case 'bob':
      hairBack =
        'M 47 22 Q 45 7 60 8 Q 75 7 73 22 Q 76 33 74 41 Q 69 43 67 38 L 53 38 Q 51 43 46 41 Q 44 33 47 22 Z';
      hairFront = 'M 48.5 25 Q 47 9 60 9.5 Q 73 9 71.5 25 Q 70 16 60 15 Q 50 16 48.5 25 Z';
      break;
    case 'curly':
      hairBackCircles = [
        { cx: 50, cy: 13, r: 7 },
        { cx: 60, cy: 9, r: 8 },
        { cx: 70, cy: 13, r: 7 },
        { cx: 46, cy: 23, r: 6.5 },
        { cx: 74, cy: 23, r: 6.5 },
        { cx: 45.5, cy: 33, r: 6 },
        { cx: 74.5, cy: 33, r: 6 },
        { cx: 47, cy: 42, r: 5 },
        { cx: 73, cy: 42, r: 5 },
      ];
      hairFront = 'M 49 22 Q 50 12 60 13 Q 70 12 71 22 Q 66 16 60 17 Q 54 16 49 22 Z';
      break;
    case 'ponytail':
      hairBack =
        'M 67 11 Q 83 10 82 30 Q 81 44 76 52 Q 77 38 73 28 Q 71 20 66 16 Z';
      hairFront = 'M 48.5 24 Q 47 9 60 9.5 Q 73 9 71.5 24 Q 69 15 60 15 Q 51 15 48.5 24 Z';
      break;
    case 'side':
      hairFront = 'M 48 23 Q 47 8.5 61 9 Q 73.5 9 72 21 Q 66 12.5 56 15.5 Q 51 17 48 23 Z';
      break;
    case 'buzz':
      hairFront = 'M 49 19 Q 49 10.5 60 10.5 Q 71 10.5 71 19 Q 66 14 60 14 Q 54 14 49 19 Z';
      break;
    case 'quiff':
      hairFront = 'M 48.5 21 Q 47 11 55 7.5 Q 66 3.5 72 12 Q 73 16 71.5 21 Q 68 14 60 15 Q 52 15 48.5 21 Z';
      break;
    default:
      hairFront = 'M 48.5 21 Q 48 9.5 60 10 Q 72 9.5 71.5 21 Q 70 15 60 15 Q 50 15 48.5 21 Z';
  }

  return {
    torso,
    torsoShade,
    legs,
    feet,
    arms,
    hands,
    bulges,
    suit,
    straps,
    muscles,
    hairBack,
    hairBackCircles,
    hairFront,
  };
}
