import React, { useState } from 'react';
import {
  calculateCoordinateGeometry,
  calculateMensuration,
  calculateQuadratic,
  calculateStatistics,
  calculateTriangle,
  calculateTrigonometry,
  SolidShape,
} from '../../engines/mathEngine';
import { LabFrame, LabeledSlider, ReadoutBox } from './LabFrame';

export function MathLabRenderer({ labId }: { labId: string }) {
  switch (labId) {
    case 'math-coordinate':
      return <CoordinateGeometryLab />;
    case 'math-geometry':
      return <TriangleGeometryLab />;
    case 'math-graph':
      return <GraphPlotterLab />;
    case 'math-trig':
      return <TrigonometryLab />;
    case 'math-mensuration':
      return <MensurationLab />;
    case 'math-probability':
      return <ProbabilityLab />;
    case 'math-stats':
      return <StatisticsLab />;
    default:
      return <CoordinateGeometryLab />;
  }
}

function CoordinateGeometryLab() {
  const [x1, setX1] = useState(-4);
  const [y1, setY1] = useState(-2);
  const [x2, setX2] = useState(4);
  const [y2, setY2] = useState(4);
  const [mRatio, setMRatio] = useState(1);
  const [nRatio, setNRatio] = useState(2);

  const res = calculateCoordinateGeometry(x1, y1, x2, y2, mRatio, nRatio);

  const toSvgX = (x: number) => 240 + x * 22;
  const toSvgY = (y: number) => 140 - y * 14;

  return (
    <LabFrame
      title="Coordinate Geometry & Section Plotter"
      discipline="Mathematics · Coordinate Geometry"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Compute exact distance, midpoint, internal section division point, and gradient of AB.',
        'Derive the equation of the straight line y = mx + c directly from two movable points.',
      ]}
      theory="Every pair of Cartesian points defines a unique line segment whose length obeys Pythagoras’s theorem and whose steepness is the slope m = (y₂ − y₁)/(x₂ − x₁)."
      formula="d = √[(x₂−x₁)² + (y₂−y₁)²]  |  m = (y₂−y₁)/(x₂−x₁)"
      apparatus={['Interactive Cartesian Grid', 'Movable Points A & B', 'Section Ratio Control']}
      guidedSteps={[
        'Set A(−4, −2) and B(4, 4) → confirm Δx = 8, Δy = 6, giving an exact 6-8-10 distance of 10 units!',
        'Adjust ratio m : n = 1 : 1 and confirm the Section Point lands directly on the Midpoint.',
      ]}
      predictionPrompt="If Point A is (−3, 0) and Point B is (3, 8), what is the exact distance AB?"
      predictionOptions={['10 units', '14 units', '7 units']}
      predictionAnswerIndex={0}
      predictionFeedback="Δx = 6, Δy = 8 → d = √(6² + 8²) = √100 = 10 units."
      observationText={`Segment from A(${x1}, ${y1}) to B(${x2}, ${y2}) has length ${res.distance} units, slope ${res.slopeText}, Midpoint (${res.midpoint.x}, ${res.midpoint.y}), and ${mRatio}:${nRatio} Section Point (${res.sectionPoint.x}, ${res.sectionPoint.y}). Line equation: ${res.equation}.`}
      conclusionText="Coordinate geometry unites algebraic equations and geometric figures on a single visual grid."
      challenge={{
        question: 'What is the midpoint of A(−2, 6) and B(8, −2)?',
        options: ['(3, 2)', '(5, 4)', '(3, −2)', '(6, 4)'],
        correctIndex: 0,
        explanation: 'Midpoint = ((−2+8)/2, (6−2)/2) = (6/2, 4/2) = (3, 2).',
      }}
      onReset={() => {
        setX1(-4);
        setY1(-2);
        setX2(4);
        setY2(4);
        setMRatio(1);
        setNRatio(2);
      }}
      stage={
        <svg viewBox="0 0 480 280" className="w-full h-auto" role="img" aria-label="Cartesian coordinate plane">
          {Array.from({ length: 19 }, (_, i) => i - 9).map((gx) => (
            <line key={`gx-${gx}`} x1={toSvgX(gx)} y1="10" x2={toSvgX(gx)} y2="270" stroke="#1e293b" strokeWidth="1" />
          ))}
          {Array.from({ length: 17 }, (_, i) => i - 8).map((gy) => (
            <line key={`gy-${gy}`} x1="20" y1={toSvgY(gy)} x2="460" y2={toSvgY(gy)} stroke="#1e293b" strokeWidth="1" />
          ))}
          <line x1="20" y1="140" x2="460" y2="140" stroke="#64748b" strokeWidth="2" />
          <line x1="240" y1="10" x2="240" y2="270" stroke="#64748b" strokeWidth="2" />
          <line x1={toSvgX(x1)} y1={toSvgY(y1)} x2={toSvgX(x2)} y2={toSvgY(y2)} stroke="#38bdf8" strokeWidth="3" />
          <circle cx={toSvgX(x1)} cy={toSvgY(y1)} r="6" fill="#10b981" />
          <text x={toSvgX(x1) + 8} y={toSvgY(y1) - 6} fill="#10b981" fontSize="11" fontFamily="monospace">A({x1},{y1})</text>
          <circle cx={toSvgX(x2)} cy={toSvgY(y2)} r="6" fill="#f59e0b" />
          <text x={toSvgX(x2) + 8} y={toSvgY(y2) - 6} fill="#f59e0b" fontSize="11" fontFamily="monospace">B({x2},{y2})</text>
          <circle cx={toSvgX(res.sectionPoint.x)} cy={toSvgY(res.sectionPoint.y)} r="5.5" fill="#f43f5e" />
          <text x={toSvgX(res.sectionPoint.x) + 8} y={toSvgY(res.sectionPoint.y) + 14} fill="#f43f5e" fontSize="10" fontFamily="monospace">
            P({res.sectionPoint.x},{res.sectionPoint.y})
          </text>
        </svg>
      }
      controls={
        <div className="space-y-3">
          <LabeledSlider id="cg-x1" label="Point A — x₁" value={x1} unit="" min={-8} max={8} onChange={setX1} />
          <LabeledSlider id="cg-y1" label="Point A — y₁" value={y1} unit="" min={-7} max={7} onChange={setY1} />
          <LabeledSlider id="cg-x2" label="Point B — x₂" value={x2} unit="" min={-8} max={8} onChange={setX2} />
          <LabeledSlider id="cg-y2" label="Point B — y₂" value={y2} unit="" min={-7} max={7} onChange={setY2} />
          <div className="grid grid-cols-2 gap-3 pt-1">
            <LabeledSlider id="cg-m" label="Ratio m" value={mRatio} unit="" min={1} max={5} onChange={setMRatio} />
            <LabeledSlider id="cg-n" label="Ratio n" value={nRatio} unit="" min={1} max={5} onChange={setNRatio} />
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Distance AB" value={res.distance} unit="u" />
          <ReadoutBox label="Slope (m)" value={res.slopeText} />
          <ReadoutBox label="Midpoint" value={`(${res.midpoint.x}, ${res.midpoint.y})`} />
          <ReadoutBox label="Line Equation" value={res.equation} />
        </>
      }
    />
  );
}

function TriangleGeometryLab() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(8);
  const [c, setC] = useState(10);
  const res = calculateTriangle(a, b, c);

  // Place side c horizontally along base, compute top vertex C via Law of Cosines
  const scale = 22;
  const xA = 120;
  const yA = 210;
  const xB = xA + c * scale;
  const yB = yA;
  let xC = 220;
  let yC = 80;
  if (res.valid) {
    const cosA = (b * b + c * c - a * a) / (2 * b * c);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    xC = xA + b * cosA * scale;
    yC = yA - b * sinA * scale;
  }

  return (
    <LabFrame
      title="Triangle Construction, Congruence & Heron’s Area Lab"
      discipline="Mathematics · Geometry"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Verify the Triangle Inequality Theorem (sum of any two sides > third side).',
        'Calculate interior angles (Law of Cosines) and exact area via Heron’s Formula.',
      ]}
      theory="Three side lengths determine a unique triangle up to SSS congruence whenever a + b > c, a + c > b, and b + c > a. Its semi-perimeter s = (a+b+c)/2 yields Area = √[s(s−a)(s−b)(s−c)]."
      formula="Area = √[s(s−a)(s−b)(s−c)]  |  ∠A + ∠B + ∠C = 180°"
      apparatus={['Dynamic SSS Compass Construction', 'Angle Protractor']}
      guidedSteps={[
        'Test a = 6, b = 8, c = 10 to construct a classic 3-4-5 scaled right triangle (Area = 24 sq u).',
        'Try a = 3, b = 4, c = 9 to see the Triangle Inequality violation.',
      ]}
      predictionPrompt="Can side lengths 4 cm, 5 cm, and 10 cm form a closed triangle?"
      predictionOptions={['No, because 4 + 5 < 10', 'Yes, an obtuse triangle', 'Yes, a right triangle']}
      predictionAnswerIndex={0}
      predictionFeedback="The two shorter sides together (9 cm) cannot even bridge the 10 cm base."
      observationText={
        res.valid
          ? `Valid ${res.classification} triangle! Interior angles: ${res.anglesDeg[0]}°, ${res.anglesDeg[1]}°, ${res.anglesDeg[2]}° (sum = 180°). Perimeter = ${res.perimeter} u, Area = ${res.area} sq u.`
          : 'Invalid triangle: adjust side lengths so that the sum of every pair of sides strictly exceeds the third side.'
      }
      conclusionText="SSS side lengths fix all three interior angles rigidly—making triangles the strongest load-bearing truss unit in bridge engineering."
      challenge={{
        question: 'What is the area of a triangle with sides 5 cm, 12 cm, and 13 cm?',
        options: ['30 cm²', '60 cm²', '78 cm²', '15 cm²'],
        correctIndex: 0,
        explanation: '5² + 12² = 13² (right triangle), so Area = ½ × 5 × 12 = 30 cm² (Heron’s formula gives the same).',
      }}
      onReset={() => {
        setA(6);
        setB(8);
        setC(10);
      }}
      stage={
        <svg viewBox="0 0 480 250" className="w-full h-auto" role="img" aria-label="Dynamic SSS triangle geometry">
          {res.valid ? (
            <>
              <polygon points={`${xA},${yA} ${xB},${yB} ${xC},${yC}`} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="3" />
              <text x={(xA + xB) / 2} y={yA + 18} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">c = {c}</text>
              <text x={(xA + xC) / 2 - 18} y={(yA + yC) / 2} fill="#10b981" fontSize="11" fontFamily="monospace">b = {b}</text>
              <text x={(xB + xC) / 2 + 12} y={(yB + yC) / 2} fill="#f59e0b" fontSize="11" fontFamily="monospace">a = {a}</text>
              <text x="16" y="24" fill="#38bdf8" fontSize="12" fontFamily="monospace">{res.classification}</text>
            </>
          ) : (
            <text x="240" y="130" textAnchor="middle" fill="#f43f5e" fontSize="14" fontFamily="monospace">
              Cannot close triangle: sum of two sides must exceed third side
            </text>
          )}
        </svg>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="tri-a" label="Side a" value={a} unit="u" min={2} max={12} step={0.5} onChange={setA} />
          <LabeledSlider id="tri-b" label="Side b" value={b} unit="u" min={2} max={12} step={0.5} onChange={setB} />
          <LabeledSlider id="tri-c" label="Base Side c" value={c} unit="u" min={2} max={12} step={0.5} onChange={setC} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Area (Heron)" value={res.area} unit="u²" />
          <ReadoutBox label="Perimeter" value={res.perimeter} unit="u" />
          <ReadoutBox label="Angles" value={res.valid ? `${res.anglesDeg[0]}°/${res.anglesDeg[1]}°` : 'N/A'} />
          <ReadoutBox label="Type" value={res.valid ? res.classification.split(',')[0] : 'Invalid'} />
        </>
      }
    />
  );
}

function GraphPlotterLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(-3);
  const res = calculateQuadratic(a, b, c);

  const toX = (x: number) => 240 + x * 24;
  const toY = (y: number) => 140 - y * 14;

  const curvePts: string[] = [];
  for (let x = -9; x <= 9; x += 0.25) {
    const y = a * x * x + b * x + c;
    if (y >= -10 && y <= 10) {
      curvePts.push(`${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
  }

  return (
    <LabFrame
      title="Linear & Quadratic Function Graph Plotter"
      discipline="Mathematics · Algebra"
      level="Class 10 ICSE"
      objectives={[
        'Visualise how coefficients a, b, and c transform y = ax² + bx + c.',
        'Link the algebraic discriminant Δ = b² − 4ac directly to x-axis root crossings.',
      ]}
      theory="Setting a = 0 turns y = ax² + bx + c into a straight line. When a ≠ 0, the sign of a controls upward vs downward opening and Δ determines real roots."
      formula="y = ax² + bx + c  |  Δ = b² − 4ac"
      apparatus={['Live Cartesian Plotter', 'Vertex & Root Marker']}
      guidedSteps={[
        'Start with y = x² − 2x − 3 and see two distinct roots at x = −1 and x = 3.',
        'Raise c to +1 (y = x² − 2x + 1) to make Δ = 0 (parabola just kisses x = 1).',
        'Set a = 0 to switch cleanly into a linear graph y = bx + c.',
      ]}
      predictionPrompt="If a > 0 and discriminant Δ < 0, how many times does the parabola touch the x-axis?"
      predictionOptions={['Zero times (stays strictly above x-axis)', 'Once at the vertex', 'Twice']}
      predictionAnswerIndex={0}
      predictionFeedback="Negative discriminant means no real solutions to f(x) = 0, so the curve never touches or crosses the x-axis."
      observationText={`Equation: y = ${a}x² + (${b})x + (${c}). Discriminant Δ = ${res.discriminant} → ${res.natureOfRoots}. Real roots: ${res.roots.length ? res.roots.join(', ') : 'None'}. y-intercept: (0, ${res.yIntercept}).`}
      conclusionText="Algebraic solutions of f(x) = 0 are geometrically the exact x-intercepts of the graph y = f(x)."
      challenge={{
        question: 'Where is the vertex (minimum point) of y = x² − 4x + 5?',
        options: ['(2, 1)', '(−2, 1)', '(4, 5)', '(0, 5)'],
        correctIndex: 0,
        explanation: 'x = −b/(2a) = 4/2 = 2; y = 2² − 4(2) + 5 = 1 → Vertex (2, 1).',
      }}
      onReset={() => {
        setA(1);
        setB(-2);
        setC(-3);
      }}
      stage={
        <svg viewBox="0 0 480 280" className="w-full h-auto" role="img" aria-label="Quadratic and linear graph plotter">
          <line x1="20" y1="140" x2="460" y2="140" stroke="#64748b" strokeWidth="1.8" />
          <line x1="240" y1="10" x2="240" y2="270" stroke="#64748b" strokeWidth="1.8" />
          <polyline fill="none" stroke="#38bdf8" strokeWidth="3" points={curvePts.join(' ')} />
          {res.roots.map((r) => (
            <circle key={r} cx={toX(r)} cy={140} r="5.5" fill="#10b981" />
          ))}
          {res.vertex && Math.abs(res.vertex.y) <= 9 && (
            <circle cx={toX(res.vertex.x)} cy={toY(res.vertex.y)} r="5.5" fill="#f59e0b" />
          )}
          <text x="16" y="24" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            y = {a}x² + ({b})x + ({c}) · Δ = {res.discriminant}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="gr-a" label="Coefficient a (x²)" value={a} unit="" min={-3} max={3} step={0.5} onChange={setA} />
          <LabeledSlider id="gr-b" label="Coefficient b (x)" value={b} unit="" min={-6} max={6} step={0.5} onChange={setB} />
          <LabeledSlider id="gr-c" label="Constant c (y-int)" value={c} unit="" min={-6} max={6} step={0.5} onChange={setC} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Discriminant (Δ)" value={res.discriminant} />
          <ReadoutBox label="Real Roots" value={res.roots.length ? res.roots.join(', ') : 'None'} />
          <ReadoutBox label="Vertex" value={res.vertex ? `(${res.vertex.x}, ${res.vertex.y})` : 'Linear'} />
          <ReadoutBox label="y-Intercept" value={`(0, ${res.yIntercept})`} />
        </>
      }
    />
  );
}

function TrigonometryLab() {
  const [angle, setAngle] = useState(30);
  const [hyp, setHyp] = useState(10);
  const res = calculateTrigonometry(angle, hyp);

  const scale = 18;
  const x0 = 90;
  const y0 = 215;
  const adjPx = res.adjacent * scale;
  const oppPx = res.opposite * scale;

  return (
    <LabFrame
      title="Trigonometry Right-Triangle Explorer"
      discipline="Mathematics · Trigonometry"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Verify sin θ, cos θ, and tan θ remain invariant when the hypotenuse scales.',
        'Confirm the fundamental Pythagorean identity sin²θ + cos²θ = 1 for every acute angle.',
      ]}
      theory="Because all right triangles sharing an acute angle θ are AA-similar, ratios of their side lengths depend solely on θ."
      formula="sin θ = Opp/Hyp  |  cos θ = Adj/Hyp  |  sin²θ + cos²θ = 1"
      apparatus={['Scalable Right Triangle', 'Live Trigonometric Table']}
      guidedSteps={[
        'Set θ = 30° and verify sin 30° = 0.5000 regardless of whether Hypotenuse is 6 or 14.',
        'Set θ = 45° and observe Opposite = Adjacent, giving tan 45° = 1.0000.',
      ]}
      predictionPrompt="If you double the hypotenuse of a 30°-60°-90° triangle from 10 cm to 20 cm, what happens to sin 30°?"
      predictionOptions={['Stays exactly 0.5000', 'Doubles to 1.0000', 'Halves to 0.2500']}
      predictionAnswerIndex={0}
      predictionFeedback="Both Opposite and Hypotenuse double together, so their ratio Opp/Hyp remains identically 0.5."
      observationText={`For θ = ${res.angleDeg}° and Hypotenuse = ${res.hypotenuse}: Opposite = ${res.opposite}, Adjacent = ${res.adjacent}. sin²θ + cos²θ = ${res.identityCheck}.`}
      conclusionText="Trigonometry connects angles directly to distances—essential in surveying, navigation, optics, and robotics."
      challenge={{
        question: 'At which acute angle θ is sin θ equal to cos θ?',
        options: ['45°', '30°', '60°', '0°'],
        correctIndex: 0,
        explanation: 'At 45°, Opposite = Adjacent, so sin 45° = cos 45° = 1/√2 ≈ 0.7071.',
      }}
      onReset={() => {
        setAngle(30);
        setHyp(10);
      }}
      stage={
        <svg viewBox="0 0 460 250" className="w-full h-auto" role="img" aria-label="Interactive right triangle for trigonometry">
          <polygon points={`${x0},${y0} ${x0 + adjPx},${y0} ${x0 + adjPx},${y0 - oppPx}`} fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="3" />
          {/* Right angle square */}
          <rect x={x0 + adjPx - 14} y={y0 - 14} width="14" height="14" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          <text x={x0 + 26} y={y0 - 8} fill="#f59e0b" fontSize="12" fontFamily="monospace">θ={res.angleDeg}°</text>
          <text x={x0 + adjPx / 2} y={y0 + 18} textAnchor="middle" fill="#94a3b8" fontSize="11" fontFamily="monospace">Adj = {res.adjacent}</text>
          <text x={x0 + adjPx + 10} y={y0 - oppPx / 2} fill="#10b981" fontSize="11" fontFamily="monospace">Opp = {res.opposite}</text>
          <text x={x0 + adjPx / 2 - 28} y={y0 - oppPx / 2 - 10} fill="#38bdf8" fontSize="11" fontFamily="monospace">Hyp = {res.hypotenuse}</text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-1.5">
            {[30, 45, 60].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAngle(preset)}
                className="flex-1 py-1.5 text-xs font-mono font-semibold rounded-md border border-slate-200 dark:border-slate-800 hover:border-sky-500"
              >
                {preset}°
              </button>
            ))}
          </div>
          <LabeledSlider id="tr-ang" label="Angle θ" value={angle} unit="°" min={5} max={85} onChange={setAngle} />
          <LabeledSlider id="tr-hyp" label="Hypotenuse" value={hyp} unit="u" min={4} max={12} onChange={setHyp} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="sin θ" value={res.sin} />
          <ReadoutBox label="cos θ" value={res.cos} />
          <ReadoutBox label="tan θ" value={res.tan ?? '∞'} />
          <ReadoutBox label="sin²θ + cos²θ" value={res.identityCheck} />
        </>
      }
    />
  );
}

function MensurationLab() {
  const [shape, setShape] = useState<SolidShape>('cone');
  const [r, setR] = useState(6);
  const [h, setH] = useState(8);
  const [w, setW] = useState(5);
  const res = calculateMensuration(shape, r, h, w);

  return (
    <LabFrame
      title="2D & 3D Mensuration Explorer"
      discipline="Mathematics · Mensuration"
      level="Class 10 ICSE"
      objectives={[
        'Compare Curved Surface Area (CSA), Total Surface Area (TSA), and Volume across 3D solids.',
        'Observe cubic volume scaling (r³) vs quadratic surface-area scaling (r²).',
      ]}
      theory="Curved surface area covers only lateral faces, whereas Total Surface Area includes flat circular or rectangular end caps."
      formula={`CSA = ${res.formulas.csa}  |  TSA = ${res.formulas.tsa}  |  V = ${res.formulas.volume}`}
      apparatus={['3D Solid Parameterizer', 'Live Exact π Calculator']}
      guidedSteps={[
        'Select Cone with r = 6 cm, h = 8 cm and check slant height l = √(6² + 8²) = 10 cm.',
        'Switch to Sphere and double radius from 3 cm to 6 cm → observe Volume multiply by 8×!',
      ]}
      predictionPrompt="Why is the Total Surface Area of a solid hemisphere 3πr² rather than 2πr²?"
      predictionOptions={['2πr² curved dome + πr² flat circular base = 3πr²', 'Because π = 3', 'Hemispheres have two bases']}
      predictionAnswerIndex={0}
      predictionFeedback="Cutting a sphere in half exposes a flat circular disc of area πr² in addition to the 2πr² curved shell."
      observationText={`${shape.toUpperCase()}: CSA = ${res.curvedSurfaceArea} cm², TSA = ${res.totalSurfaceArea} cm², Volume = ${res.volume} cm³${res.slantHeight ? `, Slant Height l = ${res.slantHeight} cm` : ''}.`}
      conclusionText="Doubling all linear dimensions multiplies surface area by 4× and volume by 8×."
      challenge={{
        question: 'A cylinder and a cone share the exact same radius r and height h. What is the ratio of Volume(Cylinder) : Volume(Cone)?',
        options: ['3 : 1', '2 : 1', '1 : 3', '4 : 1'],
        correctIndex: 0,
        explanation: 'Cylinder volume is πr²h while cone volume is ⅓πr²h, giving a 3 : 1 ratio.',
      }}
      onReset={() => {
        setShape('cone');
        setR(6);
        setH(8);
        setW(5);
      }}
      stage={
        <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label={`3D solid diagram of ${shape}`}>
          {shape === 'cone' && (
            <g>
              <polygon points="230,30 150,185 310,185" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2.5" />
              <ellipse cx="230" cy="185" rx="80" ry="18" fill="rgba(56,189,248,0.28)" stroke="#38bdf8" strokeWidth="2.5" />
              <line x1="230" y1="30" x2="230" y2="185" stroke="#f59e0b" strokeDasharray="4 4" strokeWidth="2" />
              <text x="236" y="115" fill="#f59e0b" fontSize="12" fontFamily="monospace">h={h}</text>
              <text x="268" y="182" fill="#10b981" fontSize="12" fontFamily="monospace">r={r}</text>
              <text x="155" y="102" fill="#38bdf8" fontSize="12" fontFamily="monospace">l={res.slantHeight}</text>
            </g>
          )}
          {shape === 'cylinder' && (
            <g>
              <rect x="160" y="50" width="140" height="135" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2.5" />
              <ellipse cx="230" cy="50" rx="70" ry="16" fill="rgba(56,189,248,0.3)" stroke="#38bdf8" strokeWidth="2.5" />
              <ellipse cx="230" cy="185" rx="70" ry="16" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth="2.5" />
              <text x="312" y="122" fill="#f59e0b" fontSize="12" fontFamily="monospace">h={h}</text>
              <text x="235" y="54" fill="#10b981" fontSize="12" fontFamily="monospace">r={r}</text>
            </g>
          )}
          {(shape === 'sphere' || shape === 'hemisphere') && (
            <g>
              {shape === 'sphere' ? (
                <circle cx="230" cy="115" r="76" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
              ) : (
                <path d="M 154 130 A 76 76 0 0 1 306 130 Z" fill="rgba(56,189,248,0.2)" stroke="#38bdf8" strokeWidth="2.5" />
              )}
              <ellipse cx="230" cy={shape === 'sphere' ? 115 : 130} rx="76" ry="18" fill="none" stroke="#38bdf8" strokeDasharray="4 4" strokeWidth="1.5" />
              <line x1="230" y1={shape === 'sphere' ? 115 : 130} x2="306" y2={shape === 'sphere' ? 115 : 130} stroke="#10b981" strokeWidth="2" />
              <text x="256" y={shape === 'sphere' ? 108 : 124} fill="#10b981" fontSize="12" fontFamily="monospace">r={r}</text>
            </g>
          )}
          {shape === 'cuboid' && (
            <g>
              <rect x="145" y="75" width="145" height="105" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
              <polygon points="145,75 185,45 330,45 290,75" fill="rgba(56,189,248,0.26)" stroke="#38bdf8" strokeWidth="2" />
              <polygon points="290,75 330,45 330,150 290,180" fill="rgba(56,189,248,0.12)" stroke="#38bdf8" strokeWidth="2" />
              <text x="200" y="198" fill="#10b981" fontSize="12" fontFamily="monospace">l={r}, b={w}, h={h}</text>
            </g>
          )}
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {(['cone', 'cylinder', 'sphere', 'hemisphere', 'cuboid'] as SolidShape[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setShape(s)}
                className={`py-1.5 text-xs font-semibold rounded-md border capitalize ${shape === s ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' : 'border-slate-200 dark:border-slate-800 text-slate-500'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <LabeledSlider id="mn-r" label={shape === 'cuboid' ? 'Length (l)' : 'Radius (r)'} value={r} unit="cm" min={1} max={20} onChange={setR} />
          {shape !== 'sphere' && shape !== 'hemisphere' && (
            <LabeledSlider id="mn-h" label="Height (h)" value={h} unit="cm" min={1} max={20} onChange={setH} />
          )}
          {shape === 'cuboid' && (
            <LabeledSlider id="mn-w" label="Breadth (b)" value={w} unit="cm" min={1} max={20} onChange={setW} />
          )}
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="CSA / Lateral" value={res.curvedSurfaceArea} unit="cm²" />
          <ReadoutBox label="Total Surface Area" value={res.totalSurfaceArea} unit="cm²" />
          <ReadoutBox label="Volume" value={res.volume} unit="cm³" />
          <ReadoutBox label="Formula (Vol)" value={res.formulas.volume} />
        </>
      }
    />
  );
}

function ProbabilityLab() {
  const [experiment, setExperiment] = useState<'coin' | 'die'>('die');
  const [counts, setCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);

  const outcomes = experiment === 'coin' ? ['Heads', 'Tails'] : ['1', '2', '3', '4', '5', '6'];
  const activeCounts = experiment === 'coin' ? counts.slice(0, 2) : counts;
  const totalTrials = activeCounts.reduce((a, b) => a + b, 0);
  const theoreticalPct = Number((100 / outcomes.length).toFixed(1));

  const runTrials = (n: number) => {
    setCounts((prev) => {
      const next = [...prev];
      const sides = experiment === 'coin' ? 2 : 6;
      for (let i = 0; i < n; i++) {
        const roll = Math.floor(Math.random() * sides);
        next[roll] += 1;
      }
      return next;
    });
  };

  const resetTrials = (nextExp = experiment) => {
    setExperiment(nextExp);
    setCounts([0, 0, 0, 0, 0, 0]);
  };

  return (
    <LabFrame
      title="Experimental vs Theoretical Probability Simulator"
      discipline="Mathematics · Probability"
      level="Class 10 ICSE"
      objectives={[
        'Compare empirical relative frequency against theoretical probability P(E) = Favourable / Total.',
        'Observe the Law of Large Numbers as trials climb from 10 to 1,000.',
      ]}
      theory="For equally likely outcomes, theoretical probability is 1/2 (50%) for a fair coin and 1/6 (16.7%) per face for a fair die. Empirical results fluctuate in small samples and converge toward theory at high N."
      formula="P(E) = n(E) / n(S)  |  0 ≤ P(E) ≤ 1"
      apparatus={['Virtual Fair Coin', 'Virtual 6-Sided Die', 'Live Frequency Histogram']}
      guidedSteps={[
        'Run 10 trials and notice uneven frequencies.',
        'Click +500 Trials twice and watch every bar settle right beside the theoretical line!',
      ]}
      predictionPrompt="If you toss a fair coin 1,000 times, what happens to the experimental proportion of Heads?"
      predictionOptions={['Approaches 50% closely', 'Always equals exactly 500 every single time', 'Approaches 100%']}
      predictionAnswerIndex={0}
      predictionFeedback="By the Law of Large Numbers, relative frequency converges toward 0.5, though exact 500/500 splits are not guaranteed."
      observationText={`Total trials run: ${totalTrials}. Theoretical expectation per outcome: ${theoreticalPct}%. Compare each outcome bar against the dashed theoretical line.`}
      conclusionText="Probability predicts long-run proportions reliably even though individual random events remain unpredictable."
      challenge={{
        question: 'A single fair 6-sided die is rolled. What is the probability of rolling a prime number (2, 3, or 5)?',
        options: ['1/2 (0.50)', '1/3', '2/3', '1/6'],
        correctIndex: 0,
        explanation: 'There are 3 prime outcomes {2, 3, 5} out of 6 equally likely faces → 3/6 = 1/2.',
      }}
      onReset={() => resetTrials(experiment)}
      stage={
        <div className="space-y-4 py-2">
          <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${outcomes.length}, minmax(0, 1fr))` }}>
            {outcomes.map((label, idx) => {
              const count = activeCounts[idx] ?? 0;
              const pct = totalTrials > 0 ? (count / totalTrials) * 100 : 0;
              return (
                <div key={label} className="flex flex-col items-center gap-2">
                  <div className="w-full h-40 rounded-lg bg-slate-100 dark:bg-slate-900 relative flex items-end overflow-hidden p-1">
                    <div
                      className="w-full rounded bg-sky-500 transition-all duration-200"
                      style={{ height: `${Math.min(100, pct * (experiment === 'coin' ? 1.2 : 3.2))}%` }}
                    />
                  </div>
                  <p className="font-mono text-xs font-bold text-slate-900 dark:text-white">{label}</p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {count} ({pct.toFixed(1)}%)
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => resetTrials('die')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${experiment === 'die' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              6-Sided Die
            </button>
            <button
              type="button"
              onClick={() => resetTrials('coin')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${experiment === 'coin' ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
            >
              Fair Coin
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[1, 10, 100, 500].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => runTrials(n)}
                className="py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
              >
                + {n} {n === 1 ? 'Trial' : 'Trials'}
              </button>
            ))}
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Total Trials" value={totalTrials} />
          <ReadoutBox label="Theoretical P" value={`${theoreticalPct}%`} />
          <ReadoutBox label="Outcomes" value={outcomes.length} />
          <ReadoutBox label="Mode" value={experiment === 'die' ? 'Fair Die' : 'Fair Coin'} />
        </>
      }
    />
  );
}

function StatisticsLab() {
  const [rawInput, setRawInput] = useState('12, 15, 18, 18, 22, 25, 30, 32');
  const values = rawInput
    .split(/[,\s]+/)
    .map((s) => Number(s.trim()))
    .filter((n) => !Number.isNaN(n) && Number.isFinite(n));
  const res = calculateStatistics(values);
  const maxVal = Math.max(1, ...res.sorted);

  return (
    <LabFrame
      title="Statistics & Data Distribution Laboratory"
      discipline="Mathematics · Statistics"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Compute exact Mean, Median, Mode, Range, and Standard Deviation from custom datasets.',
        'See how an extreme outlier shifts Mean dramatically while leaving Median robust.',
      ]}
      theory="Measures of central tendency summarise data: Mean is the arithmetic average, Median is the middle sorted value, and Mode is the most frequent observation."
      formula="Mean = (Σx) / n  |  Range = Max − Min"
      apparatus={['Custom Dataset Input', 'Live Sorted Bar Chart']}
      guidedSteps={[
        'Inspect the default test-score dataset (Mean = 21.5, Median = 20, Mode = 18).',
        'Append an outlier like ", 95" and compare how much Mean jumps versus Median.',
      ]}
      predictionPrompt="If you add one very high outlier (e.g., 100) to {10, 12, 14, 16, 18}, which average jumps more?"
      predictionOptions={['Mean increases sharply; Median shifts only slightly', 'Median jumps sharply; Mean stays fixed', 'Both stay identical']}
      predictionAnswerIndex={0}
      predictionFeedback="Mean sums every value directly, while Median only looks at the central rank."
      observationText={`Count n = ${res.count}. Sorted data: [${res.sorted.join(', ')}]. Mean = ${res.mean}, Median = ${res.median}, Mode = ${res.mode.length ? res.mode.join(', ') : 'No repeated value'}, Range = ${res.range}.`}
      conclusionText="Always inspect both Mean and Median alongside spread (Range/SD) before interpreting any real-world dataset."
      challenge={{
        question: 'Find the median of the dataset: 9, 3, 7, 5, 11.',
        options: ['7', '9', '5', '35'],
        correctIndex: 0,
        explanation: 'Sort ascending first: 3, 5, 7, 9, 11 → middle (3rd) observation is 7.',
      }}
      onReset={() => setRawInput('12, 15, 18, 18, 22, 25, 30, 32')}
      stage={
        <div className="space-y-3 py-2">
          <p className="text-xs font-mono text-slate-500">Sorted Observations Visualisation (n = {res.count})</p>
          <div className="h-44 flex items-end gap-2 p-3 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto">
            {res.sorted.map((v, i) => (
              <div key={`${i}-${v}`} className="flex-1 min-w-[26px] flex flex-col items-center gap-1 h-full justify-end">
                <span className="font-mono text-[10px] text-slate-500">{v}</span>
                <div
                  className="w-full rounded-t bg-sky-500 transition-all duration-200"
                  style={{ height: `${Math.max(8, (Math.max(0, v) / maxVal) * 100)}%` }}
                />
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <div className="space-y-3">
          <label htmlFor="stats-data" className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
            Enter comma-separated numbers
          </label>
          <textarea
            id="stats-data"
            rows={3}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          />
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => setRawInput('12, 15, 18, 18, 22, 25, 30, 32')} className="px-2.5 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-800">Balanced</button>
            <button type="button" onClick={() => setRawInput('10, 12, 14, 15, 16, 18, 95')} className="px-2.5 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-800">With Outlier</button>
            <button type="button" onClick={() => setRawInput('65, 70, 75, 75, 80, 85, 90')} className="px-2.5 py-1 text-[11px] rounded border border-slate-200 dark:border-slate-800">Exam Marks</button>
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Mean" value={res.mean} />
          <ReadoutBox label="Median" value={res.median} />
          <ReadoutBox label="Mode" value={res.mode.length ? res.mode.join(', ') : 'None'} />
          <ReadoutBox label="Std Dev / Range" value={`${res.standardDeviation} / ${res.range}`} />
        </>
      }
    />
  );
}
