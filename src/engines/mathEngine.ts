// Deterministic Mathematics Simulation Engine for ICSE Classes 9 & 10

export interface CoordinateResult {
  distance: number;
  midpoint: { x: number; y: number };
  sectionPoint: { x: number; y: number };
  slope: number | null;
  slopeText: string;
  equation: string;
}

export function calculateCoordinateGeometry(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  mRatio: number = 1,
  nRatio: number = 1
): CoordinateResult {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const distance = Number(Math.hypot(dx, dy).toFixed(3));
  const midpoint = {
    x: Number(((x1 + x2) / 2).toFixed(2)),
    y: Number(((y1 + y2) / 2).toFixed(2)),
  };

  const m = Math.max(1, mRatio);
  const n = Math.max(1, nRatio);
  const sectionPoint = {
    x: Number(((m * x2 + n * x1) / (m + n)).toFixed(2)),
    y: Number(((m * y2 + n * y1) / (m + n)).toFixed(2)),
  };

  if (Math.abs(dx) < 1e-9) {
    return {
      distance,
      midpoint,
      sectionPoint,
      slope: null,
      slopeText: 'Undefined (Vertical Line)',
      equation: `x = ${x1}`,
    };
  }

  const slope = Number((dy / dx).toFixed(3));
  const c = Number((y1 - slope * x1).toFixed(2));
  const sign = c >= 0 ? '+' : '−';
  const equation = slope === 0 ? `y = ${y1}` : `y = ${slope}x ${sign} ${Math.abs(c)}`;

  return {
    distance,
    midpoint,
    sectionPoint,
    slope,
    slopeText: String(slope),
    equation,
  };
}

export interface QuadraticResult {
  a: number;
  b: number;
  c: number;
  discriminant: number;
  natureOfRoots: 'Two Distinct Real Roots' | 'Two Equal Real Roots' | 'No Real Roots (Complex)' | 'Linear Function (a = 0)';
  roots: number[];
  vertex: { x: number; y: number } | null;
  yIntercept: number;
}

export function calculateQuadratic(a: number, b: number, c: number): QuadraticResult {
  if (Math.abs(a) < 1e-9) {
    const roots = Math.abs(b) > 1e-9 ? [Number((-c / b).toFixed(3))] : [];
    return {
      a: 0,
      b,
      c,
      discriminant: 0,
      natureOfRoots: 'Linear Function (a = 0)',
      roots,
      vertex: null,
      yIntercept: c,
    };
  }

  const d = b * b - 4 * a * c;
  const vx = -b / (2 * a);
  const vy = a * vx * vx + b * vx + c;

  let natureOfRoots: QuadraticResult['natureOfRoots'] = 'No Real Roots (Complex)';
  let roots: number[] = [];

  if (Math.abs(d) < 1e-9) {
    natureOfRoots = 'Two Equal Real Roots';
    roots = [Number(vx.toFixed(3))];
  } else if (d > 0) {
    natureOfRoots = 'Two Distinct Real Roots';
    const sqrtD = Math.sqrt(d);
    const r1 = (-b - sqrtD) / (2 * a);
    const r2 = (-b + sqrtD) / (2 * a);
    roots = [Number(r1.toFixed(3)), Number(r2.toFixed(3))].sort((x, y) => x - y);
  }

  return {
    a,
    b,
    c,
    discriminant: Number(d.toFixed(3)),
    natureOfRoots,
    roots,
    vertex: { x: Number(vx.toFixed(3)), y: Number(vy.toFixed(3)) },
    yIntercept: c,
  };
}

export interface TrigonometryResult {
  angleDeg: number;
  angleRad: number;
  hypotenuse: number;
  opposite: number;
  adjacent: number;
  sin: number;
  cos: number;
  tan: number | null;
  identityCheck: number; // sin^2 + cos^2
}

export function calculateTrigonometry(angleDeg: number, hypotenuse: number = 10): TrigonometryResult {
  const theta = Math.max(1, Math.min(89, angleDeg));
  const h = Math.max(2, Math.min(30, hypotenuse));
  const rad = (theta * Math.PI) / 180;
  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const tanVal = Math.abs(cosVal) < 1e-9 ? null : Math.tan(rad);

  return {
    angleDeg: theta,
    angleRad: Number(rad.toFixed(4)),
    hypotenuse: h,
    opposite: Number((h * sinVal).toFixed(3)),
    adjacent: Number((h * cosVal).toFixed(3)),
    sin: Number(sinVal.toFixed(4)),
    cos: Number(cosVal.toFixed(4)),
    tan: tanVal !== null ? Number(tanVal.toFixed(4)) : null,
    identityCheck: Number((sinVal * sinVal + cosVal * cosVal).toFixed(6)),
  };
}

export type SolidShape = 'cylinder' | 'cone' | 'sphere' | 'hemisphere' | 'cuboid';

export interface MensurationResult {
  shape: SolidShape;
  curvedSurfaceArea: number;
  totalSurfaceArea: number;
  volume: number;
  slantHeight?: number;
  formulas: { csa: string; tsa: string; volume: string };
}

export function calculateMensuration(shape: SolidShape, r: number, h: number, w: number = 6): MensurationResult {
  const radius = Math.max(1, Math.min(30, r));
  const height = Math.max(1, Math.min(30, h));
  const width = Math.max(1, Math.min(30, w));

  switch (shape) {
    case 'cylinder': {
      const csa = 2 * Math.PI * radius * height;
      const tsa = 2 * Math.PI * radius * (height + radius);
      const vol = Math.PI * radius * radius * height;
      return {
        shape,
        curvedSurfaceArea: Number(csa.toFixed(2)),
        totalSurfaceArea: Number(tsa.toFixed(2)),
        volume: Number(vol.toFixed(2)),
        formulas: { csa: '2πrh', tsa: '2πr(h + r)', volume: 'πr²h' },
      };
    }
    case 'cone': {
      const l = Math.hypot(radius, height);
      const csa = Math.PI * radius * l;
      const tsa = Math.PI * radius * (l + radius);
      const vol = (1 / 3) * Math.PI * radius * radius * height;
      return {
        shape,
        slantHeight: Number(l.toFixed(2)),
        curvedSurfaceArea: Number(csa.toFixed(2)),
        totalSurfaceArea: Number(tsa.toFixed(2)),
        volume: Number(vol.toFixed(2)),
        formulas: { csa: 'πrl', tsa: 'πr(l + r)', volume: '⅓πr²h' },
      };
    }
    case 'sphere': {
      const sa = 4 * Math.PI * radius * radius;
      const vol = (4 / 3) * Math.PI * radius * radius * radius;
      return {
        shape,
        curvedSurfaceArea: Number(sa.toFixed(2)),
        totalSurfaceArea: Number(sa.toFixed(2)),
        volume: Number(vol.toFixed(2)),
        formulas: { csa: '4πr²', tsa: '4πr²', volume: '⁴⁄₃πr³' },
      };
    }
    case 'hemisphere': {
      const csa = 2 * Math.PI * radius * radius;
      const tsa = 3 * Math.PI * radius * radius;
      const vol = (2 / 3) * Math.PI * radius * radius * radius;
      return {
        shape,
        curvedSurfaceArea: Number(csa.toFixed(2)),
        totalSurfaceArea: Number(tsa.toFixed(2)),
        volume: Number(vol.toFixed(2)),
        formulas: { csa: '2πr²', tsa: '3πr²', volume: '⅔πr³' },
      };
    }
    case 'cuboid': {
      const l = radius;
      const b = width;
      const csa = 2 * height * (l + b);
      const tsa = 2 * (l * b + b * height + height * l);
      const vol = l * b * height;
      return {
        shape,
        curvedSurfaceArea: Number(csa.toFixed(2)),
        totalSurfaceArea: Number(tsa.toFixed(2)),
        volume: Number(vol.toFixed(2)),
        formulas: { csa: '2h(l + b)', tsa: '2(lb + bh + hl)', volume: 'l × b × h' },
      };
    }
  }
}

export interface StatisticsResult {
  count: number;
  sorted: number[];
  mean: number;
  median: number;
  mode: number[];
  range: number;
  min: number;
  max: number;
  standardDeviation: number;
}

export function calculateStatistics(values: number[]): StatisticsResult {
  const clean = values.filter((n) => Number.isFinite(n));
  if (clean.length === 0) {
    return {
      count: 0,
      sorted: [],
      mean: 0,
      median: 0,
      mode: [],
      range: 0,
      min: 0,
      max: 0,
      standardDeviation: 0,
    };
  }

  const sorted = [...clean].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = sum / count;

  const mid = Math.floor(count / 2);
  const median = count % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const freq = new Map<number, number>();
  let maxFreq = 0;
  for (const v of sorted) {
    const f = (freq.get(v) ?? 0) + 1;
    freq.set(v, f);
    if (f > maxFreq) maxFreq = f;
  }

  const mode = maxFreq > 1
    ? Array.from(freq.entries())
        .filter(([, f]) => f === maxFreq)
        .map(([val]) => val)
    : [];

  const variance = sorted.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / count;

  return {
    count,
    sorted,
    mean: Number(mean.toFixed(3)),
    median: Number(median.toFixed(3)),
    mode,
    range: Number((sorted[count - 1] - sorted[0]).toFixed(3)),
    min: sorted[0],
    max: sorted[count - 1],
    standardDeviation: Number(Math.sqrt(variance).toFixed(3)),
  };
}

export interface TriangleGeometryResult {
  valid: boolean;
  a: number;
  b: number;
  c: number;
  perimeter: number;
  area: number;
  anglesDeg: [number, number, number];
  classification: string;
}

export function calculateTriangle(a: number, b: number, c: number): TriangleGeometryResult {
  const valid = a + b > c && a + c > b && b + c > a && a > 0 && b > 0 && c > 0;
  if (!valid) {
    return {
      valid: false,
      a,
      b,
      c,
      perimeter: 0,
      area: 0,
      anglesDeg: [0, 0, 0],
      classification: 'Invalid Triangle (violates Triangle Inequality)',
    };
  }
  const s = (a + b + c) / 2;
  const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
  const A = (Math.acos((b * b + c * c - a * a) / (2 * b * c)) * 180) / Math.PI;
  const B = (Math.acos((a * a + c * c - b * b) / (2 * a * c)) * 180) / Math.PI;
  const C = 180 - A - B;

  let sideType = 'Scalene';
  if (Math.abs(a - b) < 1e-6 && Math.abs(b - c) < 1e-6) sideType = 'Equilateral';
  else if (Math.abs(a - b) < 1e-6 || Math.abs(b - c) < 1e-6 || Math.abs(a - c) < 1e-6) sideType = 'Isosceles';

  const maxAngle = Math.max(A, B, C);
  const angleType = Math.abs(maxAngle - 90) < 0.5 ? 'Right-angled' : maxAngle > 90 ? 'Obtuse-angled' : 'Acute-angled';

  return {
    valid: true,
    a,
    b,
    c,
    perimeter: Number((a + b + c).toFixed(2)),
    area: Number(area.toFixed(2)),
    anglesDeg: [Number(A.toFixed(1)), Number(B.toFixed(1)), Number(C.toFixed(1))],
    classification: `${sideType}, ${angleType}`,
  };
}
