/** Medidas en unidades del viewBox (120 x 240). Todas son media anchura. */
export interface BodyShape {
  neck: number;
  shoulders: number;
  chest: number;
  waist: number;
  hips: number;
  upperArm: number;
  forearm: number;
  calf: number;
}

export interface BodyGeometry {
  torso: string;
  legs: string[];
  arms: { d: string; width: number }[];
  hands: { cx: number; cy: number; r: number }[];
  feet: number[];
}

type Point = [number, number];

const CENTER = 60;

/** Curva suave (Catmull-Rom → Bézier) que pasa por todos los puntos. */
function smooth(points: Point[]): string {
  const f = (n: number) => n.toFixed(1);
  let d = `M ${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1: Point = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Point = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

export function buildBodyGeometry(s: BodyShape): BodyGeometry {
  // Torso (lado izquierdo de arriba a abajo, luego espejado).
  const half: Point[] = [
    [s.neck, 34],
    [s.neck, 44],
    [s.shoulders - 5, 48],
    [s.shoulders, 58],
    [s.chest, 76],
    [s.waist, 100],
    [s.hips, 122],
    [s.hips * 0.9, 134],
    [0, 141],
  ];
  const left = half.map(([x, y]) => [CENTER - x, y] as Point);
  const right = [...half].reverse().map(([x, y]) => [CENTER + x, y] as Point);
  const torso = `${smooth([...left, ...right.slice(1)])} Z`;

  // Piernas: muslo que nace de toda la media cadera y se afina hasta el tobillo.
  const kneeX = s.hips * 0.42 + 1.2;
  const ankleX = s.hips * 0.3 + 2;
  const knee = s.calf * 0.82;
  const ankle = s.calf * 0.45;
  const legs = [-1, 1].map((side) => {
    const x = (value: number) => CENTER + side * value;
    const points: Point[] = [
      [x(0.6), 132],
      [x(s.hips), 120],
      [x(s.hips * 0.95), 140],
      [x(kneeX + knee / 2), 178],
      [x(kneeX + s.calf / 2 + 0.5), 194],
      [x(ankleX + ankle / 2), 225],
      [x(ankleX - ankle / 2), 225],
      [x(kneeX - s.calf / 2 + 1), 196],
      [x(kneeX - knee / 2), 178],
      [x((kneeX - knee / 2) * 0.45 + 0.6), 152],
      [x(0.6), 140],
    ];
    return `${smooth(points)} Z`;
  });

  // Brazos separados del torso, aunque la cintura sea más ancha que los hombros.
  const shoulderX = s.shoulders - s.upperArm / 2 + 1;
  const elbowX = Math.max(
    shoulderX + 2.5,
    Math.max(s.chest, s.waist) + s.upperArm / 2 + 2.5,
  );
  const wristX = Math.max(elbowX + 1.5, s.hips + s.forearm / 2 + 3);
  const arms: BodyGeometry['arms'] = [];
  const hands: BodyGeometry['hands'] = [];
  for (const side of [-1, 1]) {
    const x = (value: number) => (CENTER + side * value).toFixed(1);
    arms.push(
      { d: `M ${x(shoulderX)} 60 L ${x(elbowX)} 102`, width: s.upperArm },
      { d: `M ${x(elbowX)} 102 L ${x(wristX)} 143`, width: s.forearm },
    );
    hands.push({ cx: CENTER + side * wristX, cy: 149, r: s.forearm * 0.55 + 1.5 });
  }

  return {
    torso,
    legs,
    arms,
    hands,
    feet: [CENTER - ankleX - 2.5, CENTER + ankleX + 2.5],
  };
}
