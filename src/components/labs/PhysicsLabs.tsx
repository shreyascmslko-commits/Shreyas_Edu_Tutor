import React, { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import {
  CALORIMETRY_MATERIALS,
  calculateCalorimetry,
  calculateCircuit,
  calculateKinematics,
  calculatePlaneMirror,
  calculateRefraction,
  calculateSoundWave,
  calculateSphericalMirror,
  calculateThinLens,
  LensType,
  MirrorType,
} from '../../engines/physicsEngine';
import { LabFrame, LabeledSlider, ReadoutBox } from './LabFrame';

export function PhysicsLabRenderer({ labId }: { labId: string }) {
  switch (labId) {
    case 'phys-plane-mirror':
      return <PlaneMirrorLab />;
    case 'phys-spherical-mirror':
      return <SphericalMirrorLab />;
    case 'phys-refraction':
      return <RefractionLab />;
    case 'phys-lens':
      return <ThinLensLab />;
    case 'phys-circuit':
      return <ElectricityCircuitLab />;
    case 'phys-calorimetry':
      return <CalorimetryLab />;
    case 'phys-motion':
      return <MotionLab />;
    case 'phys-sound':
      return <SoundWaveLab />;
    default:
      return <SphericalMirrorLab />;
  }
}

function PlaneMirrorLab() {
  const [angle, setAngle] = useState(35);
  const [distance, setDistance] = useState(40);
  const res = calculatePlaneMirror(angle, distance);

  const rad = (res.angleOfIncidence * Math.PI) / 180;
  const cx = 260;
  const cy = 220;
  const rayLen = 175;
  const ix = cx - Math.sin(rad) * rayLen;
  const iy = cy - Math.cos(rad) * rayLen;
  const rx = cx + Math.sin(rad) * rayLen;
  const ry = cy - Math.cos(rad) * rayLen;

  return (
    <LabFrame
      title="Reflection in a Plane Mirror"
      discipline="Physics · Optics"
      level="Class 9 ICSE"
      objectives={[
        'Verify the Law of Reflection: angle of incidence equals angle of reflection (∠i = ∠r).',
        'Observe how virtual image distance behind the mirror equals real object distance.',
      ]}
      theory="When a ray of light strikes a polished plane mirror, it reflects symmetrically across the normal drawn perpendicular to the surface at the point of incidence."
      formula="∠i = ∠r  |  δ = 180° − 2i"
      apparatus={['Silvered Plane Mirror', 'Laser Ray Source', 'Normal Protractor', 'Virtual Object Pin']}
      guidedSteps={[
        'Adjust Incident Angle (∠i) from 20° to 60° and compare ∠r.',
        'Change Object Distance and confirm virtual image stays equidistant behind the mirror.',
        'Set ∠i = 0° (normal incidence) and observe the ray retracing its path.',
      ]}
      predictionPrompt="If you increase the angle of incidence from 30° to 50°, what happens to the angle between the incident ray and reflected ray?"
      predictionOptions={['Increases from 60° to 100°', 'Stays constant at 60°', 'Decreases to 40°']}
      predictionAnswerIndex={0}
      predictionFeedback="The total angle between incident and reflected rays is i + r = 2i, so doubling from 30° to 50° raises 2i from 60° to 100°."
      observationText={`At incident angle ${res.angleOfIncidence}°, the ray reflects at exactly ${res.angleOfReflection}° on the opposite side of the normal, making a ${res.angleWithMirror}° glancing angle with the mirror surface.`}
      conclusionText="Plane mirrors always form a virtual, erect, laterally inverted image of the exact same size at an equal distance behind the mirror."
      challenge={{
        question: 'A ray strikes a plane mirror making a 25° angle WITH THE MIRROR SURFACE. What is its angle of reflection?',
        options: ['65°', '25°', '50°', '90°'],
        correctIndex: 0,
        explanation: 'Angle of incidence is measured from the normal: i = 90° − 25° = 65°, so r = 65°.',
      }}
      onReset={() => {
        setAngle(35);
        setDistance(40);
      }}
      stage={
        <svg viewBox="0 0 520 290" className="w-full h-auto" role="img" aria-label="Plane mirror ray reflection diagram">
          <rect x="0" y="0" width="520" height="290" fill="transparent" />
          {/* Mirror surface */}
          <line x1="60" y1={cy} x2="460" y2={cy} stroke="#38bdf8" strokeWidth="4" />
          {Array.from({ length: 20 }).map((_, idx) => (
            <line key={idx} x1={70 + idx * 20} y1={cy} x2={60 + idx * 20} y2={cy + 12} stroke="#64748b" strokeWidth="1.5" />
          ))}
          {/* Normal line */}
          <line x1={cx} y1="30" x2={cx} y2={cy} stroke="#94a3b8" strokeDasharray="5 5" strokeWidth="1.5" />
          <text x={cx + 6} y="44" fill="#94a3b8" fontSize="11" fontFamily="monospace">Normal (90°)</text>
          {/* Incident Ray */}
          <line x1={ix} y1={iy} x2={cx} y2={cy} stroke="#f59e0b" strokeWidth="3" />
          <circle cx={ix} cy={iy} r="5" fill="#f59e0b" />
          <text x={Math.max(18, ix - 36)} y={Math.max(20, iy - 10)} fill="#f59e0b" fontSize="11" fontFamily="monospace">
            Incident (i={res.angleOfIncidence}°)
          </text>
          {/* Reflected Ray */}
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke="#38bdf8" strokeWidth="3" />
          <circle cx={rx} cy={ry} r="5" fill="#38bdf8" />
          <text x={Math.min(395, rx - 30)} y={Math.max(20, ry - 10)} fill="#38bdf8" fontSize="11" fontFamily="monospace">
            Reflected (r={res.angleOfReflection}°)
          </text>
          {/* Virtual extension */}
          <line
            x1={cx}
            y1={cy}
            x2={cx - Math.sin(rad) * 55}
            y2={cy + Math.cos(rad) * 55}
            stroke="#38bdf8"
            strokeDasharray="4 4"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <text x="68" y={cy + 36} fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Object Distance = {res.objectDistanceCm} cm  |  Virtual Image Distance = {res.imageDistanceCm} cm behind mirror
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider
            id="plane-angle"
            label="Angle of Incidence (∠i)"
            value={angle}
            unit="°"
            min={0}
            max={80}
            helper="Measured between the incident ray and the perpendicular normal."
            onChange={setAngle}
          />
          <LabeledSlider
            id="plane-dist"
            label="Object Distance from Mirror"
            value={distance}
            unit="cm"
            min={10}
            max={100}
            helper="Distance of real object in front of mirror."
            onChange={setDistance}
          />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Incident Angle (i)" value={res.angleOfIncidence} unit="°" />
          <ReadoutBox label="Reflected Angle (r)" value={res.angleOfReflection} unit="°" />
          <ReadoutBox label="Deviation (δ)" value={res.deviationAngle} unit="°" />
          <ReadoutBox label="Image Distance" value={res.imageDistanceCm} unit="cm" />
        </>
      }
    />
  );
}

function SphericalMirrorLab() {
  const [mirrorType, setMirrorType] = useState<MirrorType>('concave');
  const [objDist, setObjDist] = useState(35);
  const [focalLen, setFocalLen] = useState(15);

  const res = calculateSphericalMirror(mirrorType, objDist, focalLen, 4);

  const poleX = 330;
  const axisY = 155;
  const scale = 3.2; // px per cm
  const objX = poleX + res.u * scale;
  const focusX = poleX + res.f * scale;
  const centerX = poleX + res.R * scale;
  const objTopY = axisY - 46;

  const imgX = res.v !== null ? Math.max(20, Math.min(500, poleX + res.v * scale)) : null;
  const imgHeightPx = res.magnification !== null ? Math.max(-95, Math.min(95, res.magnification * 46)) : 0;
  const imgTipY = axisY - imgHeightPx;

  return (
    <LabFrame
      title="Spherical Mirrors (Concave & Convex)"
      discipline="Physics · Optics"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Apply the New Cartesian Sign Convention and Mirror Formula 1/v + 1/u = 1/f.',
        'Compare real inverted images vs virtual erect images as the object crosses F and C.',
      ]}
      theory="Concave mirrors converge parallel rays through a real focus (f < 0); convex mirrors diverge parallel rays as if coming from a virtual focus behind the mirror (f > 0)."
      formula="1/v + 1/u = 1/f  |  m = −v/u"
      apparatus={['Spherical Mirror', 'Optical Bench (cm)', 'Illuminated Arrow Object', 'Movable Screen']}
      guidedSteps={[
        'Start with Concave mirror (f = −15 cm) and place object at u = −30 cm (= 2f = C) to see same-size inverted image.',
        'Move object inside focus (|u| < 15 cm) to observe the switch to a Virtual, Erect, Magnified image.',
        'Switch to Convex mirror and verify images remain Virtual, Erect, and Diminished everywhere.',
      ]}
      predictionPrompt="When an object is placed between Pole (P) and Focus (F) of a concave mirror, what type of image forms?"
      predictionOptions={['Virtual, Erect, Magnified', 'Real, Inverted, Diminished', 'Image at Infinity']}
      predictionAnswerIndex={0}
      predictionFeedback="Inside the focal length, reflected rays diverge in front of the mirror and trace backwards behind the mirror to form an upright magnified virtual image."
      observationText={
        res.v === null
          ? 'Object is precisely at the Principal Focus (u = f): reflected rays emerge parallel and form a highly magnified image at infinity.'
          : `Image forms at v = ${res.v} cm (${res.v < 0 ? 'in front of mirror' : 'behind mirror'}). Nature: ${res.nature}, ${res.orientation}, ${res.size} (m = ${res.magnification}×).`
      }
      conclusionText="Concave mirrors can form real or virtual images depending on object position, whereas convex mirrors always form virtual, erect, diminished images—ideal for wide-angle rear-view mirrors."
      challenge={{
        question: 'An object is 20 cm in front of a concave mirror of focal length 10 cm. Where does the image form?',
        options: ['20 cm in front of mirror (same size, inverted)', '10 cm behind mirror', '40 cm in front of mirror', 'At infinity'],
        correctIndex: 0,
        explanation: 'Here u = −20 cm = 2f (at centre of curvature C), so v = −20 cm and m = −1.',
      }}
      onReset={() => {
        setMirrorType('concave');
        setObjDist(35);
        setFocalLen(15);
      }}
      stage={
        <svg viewBox="0 0 520 300" className="w-full h-auto" role="img" aria-label="Spherical mirror ray diagram">
          {/* Principal axis */}
          <line x1="15" y1={axisY} x2="505" y2={axisY} stroke="#64748b" strokeDasharray="4 4" strokeWidth="1.2" />
          {/* Mirror arc */}
          {mirrorType === 'concave' ? (
            <path d={`M ${poleX - 16} 45 Q ${poleX + 18} ${axisY} ${poleX - 16} 265`} fill="none" stroke="#38bdf8" strokeWidth="4" />
          ) : (
            <path d={`M ${poleX + 16} 45 Q ${poleX - 18} ${axisY} ${poleX + 16} 265`} fill="none" stroke="#38bdf8" strokeWidth="4" />
          )}
          {/* Pole, Focus, Center */}
          <circle cx={poleX} cy={axisY} r="3.5" fill="#e2e8f0" />
          <text x={poleX + 5} y={axisY + 16} fill="#94a3b8" fontSize="11" fontFamily="monospace">P</text>
          {focusX > 15 && focusX < 505 && (
            <>
              <circle cx={focusX} cy={axisY} r="3.5" fill="#f59e0b" />
              <text x={focusX - 4} y={axisY + 16} fill="#f59e0b" fontSize="11" fontFamily="monospace">F</text>
            </>
          )}
          {centerX > 15 && centerX < 505 && (
            <>
              <circle cx={centerX} cy={axisY} r="3.5" fill="#a855f7" />
              <text x={centerX - 4} y={axisY + 16} fill="#a855f7" fontSize="11" fontFamily="monospace">C</text>
            </>
          )}
          {/* Real Object Arrow */}
          <line x1={Math.max(25, objX)} y1={axisY} x2={Math.max(25, objX)} y2={objTopY} stroke="#10b981" strokeWidth="3.5" />
          <polygon points={`${Math.max(25, objX)},${objTopY - 8} ${Math.max(25, objX) - 5},${objTopY + 2} ${Math.max(25, objX) + 5},${objTopY + 2}`} fill="#10b981" />
          <text x={Math.max(20, objX - 16)} y={objTopY - 12} fill="#10b981" fontSize="11" fontFamily="monospace">Object</text>

          {/* Ray 1: Parallel to axis -> reflects via F */}
          <line x1={Math.max(25, objX)} y1={objTopY} x2={poleX} y2={objTopY} stroke="#f59e0b" strokeWidth="1.8" />
          {imgX !== null && (
            <line
              x1={poleX}
              y1={objTopY}
              x2={imgX}
              y2={imgTipY}
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeDasharray={res.nature === 'Virtual' ? '4 4' : undefined}
            />
          )}
          {/* Ray 2: Through Pole */}
          <line x1={Math.max(25, objX)} y1={objTopY} x2={poleX} y2={axisY} stroke="#38bdf8" strokeWidth="1.8" />
          {imgX !== null && (
            <line
              x1={poleX}
              y1={axisY}
              x2={imgX}
              y2={imgTipY}
              stroke="#38bdf8"
              strokeWidth="1.8"
              strokeDasharray={res.nature === 'Virtual' ? '4 4' : undefined}
            />
          )}

          {/* Formed Image */}
          {imgX !== null && (
            <>
              <line
                x1={imgX}
                y1={axisY}
                x2={imgX}
                y2={imgTipY}
                stroke="#f43f5e"
                strokeWidth="3.5"
                strokeDasharray={res.nature === 'Virtual' ? '5 3' : undefined}
              />
              <text x={Math.max(18, Math.min(445, imgX - 16))} y={imgTipY < axisY ? imgTipY - 10 : imgTipY + 16} fill="#f43f5e" fontSize="11" fontFamily="monospace">
                Image ({res.nature})
              </text>
            </>
          )}
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['concave', 'convex'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMirrorType(t)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors ${
                  mirrorType === t
                    ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t} Mirror
              </button>
            ))}
          </div>
          <LabeledSlider id="sm-u" label="Object Distance |u|" value={objDist} unit="cm" min={5} max={80} onChange={setObjDist} />
          <LabeledSlider id="sm-f" label="Focal Length |f|" value={focalLen} unit="cm" min={8} max={35} onChange={setFocalLen} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Image Distance (v)" value={res.v === null ? '∞' : res.v} unit={res.v === null ? '' : 'cm'} />
          <ReadoutBox label="Magnification (m)" value={res.magnification === null ? '∞' : `${res.magnification}×`} />
          <ReadoutBox label="Nature" value={res.nature} />
          <ReadoutBox label="Orientation" value={`${res.orientation} · ${res.size.split(' ')[0]}`} />
        </>
      }
    />
  );
}

function RefractionLab() {
  const [angle, setAngle] = useState(38);
  const [n1, setN1] = useState(1.5);
  const [n2, setN2] = useState(1.0);
  const res = calculateRefraction(angle, n1, n2);

  const cx = 260;
  const cy = 145;
  const len = 125;
  const iRad = (res.incidentAngleDeg * Math.PI) / 180;
  const ix = cx - Math.sin(iRad) * len;
  const iy = cy - Math.cos(iRad) * len;

  const rRad = res.refractedAngleDeg !== null ? (res.refractedAngleDeg * Math.PI) / 180 : iRad;
  const rx = cx + Math.sin(rRad) * len;
  const ry = res.isTotalInternalReflection ? cy - Math.cos(iRad) * len : cy + Math.cos(rRad) * len;

  const presets = [
    { label: 'Air → Glass', a: 1.0, b: 1.5 },
    { label: 'Glass → Air (TIR)', a: 1.5, b: 1.0 },
    { label: 'Water → Air', a: 1.33, b: 1.0 },
    { label: 'Air → Diamond', a: 1.0, b: 2.42 },
  ];

  return (
    <LabFrame
      title="Refraction & Snell’s Law Laboratory"
      discipline="Physics · Optics"
      level="Class 10 ICSE"
      objectives={[
        'Verify n₁ sin(i) = n₂ sin(r) across optical media boundaries.',
        'Discover the critical angle θc and observe Total Internal Reflection (TIR).',
      ]}
      theory="Light changes speed when crossing between media of different optical densities (n = c/v), causing the wavefront to bend towards or away from the normal."
      formula="n₁ sin i = n₂ sin r  |  sin θc = n₂ / n₁"
      apparatus={['Monochromatic Laser', 'Dual-Medium Optical Tank', 'Circular Protractor']}
      guidedSteps={[
        'Select "Glass → Air (TIR)" preset (n₁ = 1.50, n₂ = 1.00).',
        'Slowly increase Incident Angle past 41.8° (the critical angle).',
        'Watch the refracted ray vanish and reflect 100% internally inside glass.',
      ]}
      predictionPrompt="When light moves from Air (n = 1.0) into Water (n = 1.33), can Total Internal Reflection occur?"
      predictionOptions={['No, TIR only occurs from denser to rarer medium', 'Yes, at angles above 48°', 'Yes, at 90°']}
      predictionAnswerIndex={0}
      predictionFeedback="TIR requires light to bend AWAY from the normal (n₁ > n₂). Moving from air into water bends light towards the normal, so refraction always occurs."
      observationText={
        res.isTotalInternalReflection
          ? `Incident angle (${res.incidentAngleDeg}°) exceeds critical angle (${res.criticalAngleDeg}°). Total Internal Reflection occurs with zero refracted ray!`
          : `Light crosses from n₁ = ${res.n1} to n₂ = ${res.n2}, bending ${res.n2 > res.n1 ? 'towards' : res.n2 < res.n1 ? 'away from' : 'straight across'} the normal to r = ${res.refractedAngleDeg}°. Speed ratio v₁/v₂ = ${res.speedRatio}.`
      }
      conclusionText="Snell’s law governs lenses, prisms, apparent depth, and fibre-optic communications via Total Internal Reflection."
      challenge={{
        question: 'What is the approximate critical angle for glass (n = 1.5) in air (n = 1.0)?',
        options: ['41.8°', '90.0°', '24.4°', '60.0°'],
        correctIndex: 0,
        explanation: 'sin(θc) = 1.0 / 1.5 = 0.6667 → θc = arcsin(0.6667) ≈ 41.8°.',
      }}
      onReset={() => {
        setAngle(38);
        setN1(1.5);
        setN2(1.0);
      }}
      stage={
        <svg viewBox="0 0 520 290" className="w-full h-auto" role="img" aria-label="Snell law refraction simulation">
          <rect x="0" y="0" width="520" height={cy} fill="rgba(56, 189, 248, 0.08)" />
          <rect x="0" y={cy} width="520" height={290 - cy} fill="rgba(99, 102, 241, 0.14)" />
          <line x1="0" y1={cy} x2="520" y2={cy} stroke="#94a3b8" strokeWidth="2" />
          <line x1={cx} y1="12" x2={cx} y2="278" stroke="#64748b" strokeDasharray="5 5" strokeWidth="1.4" />
          <text x="16" y="24" fill="#94a3b8" fontSize="11" fontFamily="monospace">Medium 1 (n₁ = {res.n1})</text>
          <text x="16" y="274" fill="#94a3b8" fontSize="11" fontFamily="monospace">Medium 2 (n₂ = {res.n2})</text>
          <line x1={ix} y1={iy} x2={cx} y2={cy} stroke="#f59e0b" strokeWidth="3.2" />
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke={res.isTotalInternalReflection ? '#f43f5e' : '#38bdf8'} strokeWidth="3.2" />
          <text x={cx + 12} y={res.isTotalInternalReflection ? 50 : 255} fill={res.isTotalInternalReflection ? '#f43f5e' : '#38bdf8'} fontSize="12" fontFamily="monospace">
            {res.isTotalInternalReflection ? 'TOTAL INTERNAL REFLECTION' : `Refracted r = ${res.refractedAngleDeg}°`}
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1.5">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setN1(p.a);
                  setN2(p.b);
                }}
                className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-slate-700 dark:text-slate-300"
              >
                {p.label}
              </button>
            ))}
          </div>
          <LabeledSlider id="ref-i" label="Incident Angle (i)" value={angle} unit="°" min={0} max={85} onChange={setAngle} />
          <LabeledSlider id="ref-n1" label="Medium 1 Index (n₁)" value={n1} unit="" min={1.0} max={2.42} step={0.02} onChange={setN1} />
          <LabeledSlider id="ref-n2" label="Medium 2 Index (n₂)" value={n2} unit="" min={1.0} max={2.42} step={0.02} onChange={setN2} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Incident (i)" value={res.incidentAngleDeg} unit="°" />
          <ReadoutBox label="Refracted (r)" value={res.isTotalInternalReflection ? 'TIR' : (res.refractedAngleDeg ?? '-')} unit={res.isTotalInternalReflection ? '' : '°'} />
          <ReadoutBox label="Critical Angle (θc)" value={res.criticalAngleDeg ?? 'N/A'} unit={res.criticalAngleDeg ? '°' : ''} />
          <ReadoutBox label="Deviation" value={res.deviationDeg} unit="°" />
        </>
      }
    />
  );
}

function ThinLensLab() {
  const [lensType, setLensType] = useState<LensType>('convex');
  const [objDist, setObjDist] = useState(30);
  const [focalLen, setFocalLen] = useState(15);
  const res = calculateThinLens(lensType, objDist, focalLen);

  const lensX = 260;
  const axisY = 150;
  const scale = 3.0;
  const objX = Math.max(20, lensX + res.u * scale);
  const objTopY = axisY - 45;
  const imgX = res.v !== null ? Math.max(20, Math.min(500, lensX + res.v * scale)) : null;
  const imgH = res.magnification !== null ? Math.max(-90, Math.min(90, res.magnification * 45)) : 0;
  const imgTipY = axisY - imgH;

  return (
    <LabFrame
      title="Convex & Concave Thin Lenses"
      discipline="Physics · Optics"
      level="Class 10 ICSE"
      objectives={[
        'Apply the Thin Lens Formula 1/v − 1/u = 1/f and magnification m = v/u.',
        'Compute optical power P = 100/f(cm) in Dioptres (D).',
      ]}
      theory="Convex (converging) lenses have positive focal length and power; concave (diverging) lenses have negative focal length and power, always producing virtual erect diminished images."
      formula="1/v − 1/u = 1/f  |  P = 1/f(m) [D]"
      apparatus={['Thin Glass Lens', 'Optical Centre O', 'Focus Markers F₁ & F₂', 'Movable Object']}
      guidedSteps={[
        'Place object at u = −30 cm with convex lens f = +15 cm (= 2F₁) to obtain equal-sized real inverted image at +30 cm.',
        'Bring object closer than 15 cm to turn the convex lens into a magnifying glass.',
        'Switch to Concave lens and observe its negative power (used to correct myopia).',
      ]}
      predictionPrompt="What is the power of a convex lens of focal length +25 cm?"
      predictionOptions={['+4.0 D', '−4.0 D', '+0.25 D']}
      predictionAnswerIndex={0}
      predictionFeedback="P = 100 / f(cm) = 100 / (+25) = +4.0 Dioptres."
      observationText={
        res.v === null
          ? 'Object at F₁ produces parallel emergent rays (image at infinity).'
          : `Image forms at v = ${res.v} cm (${res.nature}, ${res.orientation}, ${res.size}), Magnification = ${res.magnification}×, Lens Power = ${res.powerDioptre > 0 ? '+' : ''}${res.powerDioptre} D.`
      }
      conclusionText="Convex lenses converge light (positive D, hypermetropia correction) while concave lenses diverge light (negative D, myopia correction)."
      challenge={{
        question: 'A concave lens of focal length 20 cm forms an image of an object placed 20 cm away. Where is the image?',
        options: ['10 cm on the same side as object (virtual)', '20 cm on the other side', 'At infinity', '40 cm on same side'],
        correctIndex: 0,
        explanation: '1/v = 1/f + 1/u = 1/(−20) + 1/(−20) = −2/20 = −1/10 → v = −10 cm.',
      }}
      onReset={() => {
        setLensType('convex');
        setObjDist(30);
        setFocalLen(15);
      }}
      stage={
        <svg viewBox="0 0 520 300" className="w-full h-auto" role="img" aria-label="Thin lens ray tracing diagram">
          <line x1="12" y1={axisY} x2="508" y2={axisY} stroke="#64748b" strokeDasharray="4 4" />
          {/* Lens outline */}
          {lensType === 'convex' ? (
            <path d={`M ${lensX} 45 Q ${lensX + 20} ${axisY} ${lensX} 255 Q ${lensX - 20} ${axisY} ${lensX} 45 Z`} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
          ) : (
            <path d={`M ${lensX - 14} 45 L ${lensX + 14} 45 Q ${lensX + 4} ${axisY} ${lensX + 14} 255 L ${lensX - 14} 255 Q ${lensX - 4} ${axisY} ${lensX - 14} 45 Z`} fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2.5" />
          )}
          <circle cx={lensX - focalLen * scale} cy={axisY} r="3.5" fill="#f59e0b" />
          <text x={lensX - focalLen * scale - 6} y={axisY + 16} fill="#f59e0b" fontSize="11" fontFamily="monospace">F₁</text>
          <circle cx={lensX + focalLen * scale} cy={axisY} r="3.5" fill="#f59e0b" />
          <text x={lensX + focalLen * scale - 6} y={axisY + 16} fill="#f59e0b" fontSize="11" fontFamily="monospace">F₂</text>
          {/* Object */}
          <line x1={objX} y1={axisY} x2={objX} y2={objTopY} stroke="#10b981" strokeWidth="3.5" />
          <text x={objX - 16} y={objTopY - 10} fill="#10b981" fontSize="11" fontFamily="monospace">Object</text>
          {/* Rays */}
          <line x1={objX} y1={objTopY} x2={lensX} y2={objTopY} stroke="#f59e0b" strokeWidth="1.8" />
          {imgX !== null && (
            <>
              <line x1={lensX} y1={objTopY} x2={imgX} y2={imgTipY} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray={res.nature === 'Virtual' ? '4 4' : undefined} />
              <line x1={objX} y1={objTopY} x2={imgX} y2={imgTipY} stroke="#38bdf8" strokeWidth="1.8" />
              <line x1={imgX} y1={axisY} x2={imgX} y2={imgTipY} stroke="#f43f5e" strokeWidth="3.5" strokeDasharray={res.nature === 'Virtual' ? '5 3' : undefined} />
              <text x={Math.max(15, Math.min(440, imgX - 16))} y={imgTipY < axisY ? imgTipY - 10 : imgTipY + 16} fill="#f43f5e" fontSize="11" fontFamily="monospace">
                Image ({res.nature})
              </text>
            </>
          )}
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['convex', 'concave'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setLensType(t)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize ${
                  lensType === t ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t} Lens
              </button>
            ))}
          </div>
          <LabeledSlider id="lens-u" label="Object Distance |u|" value={objDist} unit="cm" min={6} max={75} onChange={setObjDist} />
          <LabeledSlider id="lens-f" label="Focal Length |f|" value={focalLen} unit="cm" min={8} max={35} onChange={setFocalLen} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Image Distance (v)" value={res.v === null ? '∞' : res.v} unit={res.v === null ? '' : 'cm'} />
          <ReadoutBox label="Magnification" value={res.magnification === null ? '∞' : `${res.magnification}×`} />
          <ReadoutBox label="Power (P)" value={`${res.powerDioptre > 0 ? '+' : ''}${res.powerDioptre}`} unit="D" />
          <ReadoutBox label="Image Nature" value={`${res.nature} · ${res.orientation}`} />
        </>
      }
    />
  );
}

function ElectricityCircuitLab() {
  const [mode, setMode] = useState<'series' | 'parallel'>('parallel');
  const [voltage, setVoltage] = useState(12);
  const [r1, setR1] = useState(6);
  const [r2, setR2] = useState(3);
  const [closed, setClosed] = useState(true);

  const res = calculateCircuit(mode, voltage, r1, r2, closed);
  const bulbGlow = Math.min(1, res.totalPowerW / 45);

  return (
    <LabFrame
      title="Electricity Circuit & Ohm’s Law Lab"
      discipline="Physics · Electricity"
      level="Class 10 ICSE"
      objectives={[
        'Compare equivalent resistance, current division, and voltage drops in series vs parallel circuits.',
        'Observe how opening the key switch drops current and power immediately to zero.',
      ]}
      theory="In series, current is identical everywhere and resistances add (Rs = R₁ + R₂). In parallel, voltage across every branch equals battery EMF and 1/Rp = 1/R₁ + 1/R₂."
      formula="V = I·R  |  Rs = R₁+R₂  |  1/Rp = 1/R₁+1/R₂"
      apparatus={['DC Battery Cell', 'Key Switch', 'Resistors R₁ & R₂', 'Ammeter (A)', 'Voltmeter (V)']}
      guidedSteps={[
        'Start in Parallel mode with V = 12 V, R₁ = 6 Ω, R₂ = 3 Ω → verify Rp = 2 Ω and I = 6 A.',
        'Switch to Series mode with the same resistors → observe Rp jump to 9 Ω and current drop to 1.33 A.',
        'Toggle the Circuit Switch Open and confirm current drops cleanly to 0 A.',
      ]}
      predictionPrompt="If you connect a 6 Ω and a 3 Ω resistor in parallel, will the equivalent resistance be greater or smaller than 3 Ω?"
      predictionOptions={['Smaller than 3 Ω (exactly 2 Ω)', 'Between 3 Ω and 6 Ω (4.5 Ω)', 'Equal to 9 Ω']}
      predictionAnswerIndex={0}
      predictionFeedback="Adding a parallel branch opens an additional path for charge flow, reducing equivalent resistance below the smallest individual resistor: (6×3)/(6+3) = 2 Ω."
      observationText={
        !res.switchClosed
          ? 'Switch is OPEN: infinite break resistance prevents charge flow (I = 0 A, P = 0 W).'
          : `${mode === 'series' ? 'Series' : 'Parallel'} closed circuit draws ${res.totalCurrentA} A through Req = ${res.equivalentResistanceOhm} Ω. Branch readings: R₁ (${res.v1V} V, ${res.i1A} A), R₂ (${res.v2V} V, ${res.i2A} A).`
      }
      conclusionText="Parallel circuits deliver full supply voltage to every load independently, explaining why household wiring is always parallel."
      challenge={{
        question: 'In a series circuit with 12 V supply, R₁ = 4 Ω, and R₂ = 8 Ω, what is the voltage drop across R₂?',
        options: ['8 V', '4 V', '12 V', '6 V'],
        correctIndex: 0,
        explanation: 'Total R = 12 Ω → I = 1 A → V₂ = I × R₂ = 1 A × 8 Ω = 8 V.',
      }}
      onReset={() => {
        setMode('parallel');
        setVoltage(12);
        setR1(6);
        setR2(3);
        setClosed(true);
      }}
      stage={
        <svg viewBox="0 0 520 270" className="w-full h-auto" role="img" aria-label="Interactive series and parallel electric circuit diagram">
          {/* Outer loop wires */}
          <rect x="75" y="45" width="370" height="180" rx="8" fill="none" stroke={res.switchClosed ? '#38bdf8' : '#64748b'} strokeWidth="3" />
          {/* Battery on left */}
          <rect x="60" y="105" width="30" height="58" fill="#0D1322" />
          <line x1="60" y1="118" x2="90" y2="118" stroke="#f59e0b" strokeWidth="4" />
          <line x1="67" y1="130" x2="83" y2="130" stroke="#f59e0b" strokeWidth="2.5" />
          <line x1="60" y1="142" x2="90" y2="142" stroke="#f59e0b" strokeWidth="4" />
          <line x1="67" y1="154" x2="83" y2="154" stroke="#f59e0b" strokeWidth="2.5" />
          <text x="15" y="138" fill="#f59e0b" fontSize="12" fontFamily="monospace">{res.voltageV}V</text>

          {/* Switch at bottom */}
          <rect x="220" y="210" width="76" height="30" fill="#0D1322" />
          <circle cx="228" cy="225" r="4" fill="#e2e8f0" />
          <circle cx="288" cy="225" r="4" fill="#e2e8f0" />
          <line
            x1="228"
            y1="225"
            x2={res.switchClosed ? 288 : 278}
            y2={res.switchClosed ? 225 : 200}
            stroke={res.switchClosed ? '#10b981' : '#f43f5e'}
            strokeWidth="3.5"
          />
          <text x="222" y="254" fill={res.switchClosed ? '#10b981' : '#f43f5e'} fontSize="11" fontFamily="monospace">
            Switch: {res.switchClosed ? 'CLOSED' : 'OPEN'}
          </text>

          {/* Ammeter on right */}
          <circle cx="445" cy="135" r="24" fill="#0D1322" stroke="#38bdf8" strokeWidth="2.5" />
          <text x="445" y="132" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">A</text>
          <text x="445" y="146" textAnchor="middle" fill="#ffffff" fontSize="10" fontFamily="monospace">{res.totalCurrentA}A</text>

          {/* Resistors configuration */}
          {mode === 'series' ? (
            <>
              <rect x="145" y="30" width="84" height="30" rx="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="187" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">R₁={res.r1Ohm}Ω</text>
              <rect x="285" y="30" width="84" height="30" rx="6" fill="#1e293b" stroke="#a855f7" strokeWidth="2" />
              <text x="327" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">R₂={res.r2Ohm}Ω</text>
            </>
          ) : (
            <>
              <line x1="155" y1="45" x2="155" y2="120" stroke={res.switchClosed ? '#38bdf8' : '#64748b'} strokeWidth="2.5" />
              <line x1="365" y1="45" x2="365" y2="120" stroke={res.switchClosed ? '#38bdf8' : '#64748b'} strokeWidth="2.5" />
              <line x1="155" y1="120" x2="365" y2="120" stroke={res.switchClosed ? '#38bdf8' : '#64748b'} strokeWidth="2.5" />
              <rect x="215" y="30" width="90" height="30" rx="6" fill="#1e293b" stroke="#f59e0b" strokeWidth="2" />
              <text x="260" y="49" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">R₁={res.r1Ohm}Ω ({res.i1A}A)</text>
              <rect x="215" y="105" width="90" height="30" rx="6" fill="#1e293b" stroke="#a855f7" strokeWidth="2" />
              <text x="260" y="124" textAnchor="middle" fill="#f8fafc" fontSize="11" fontFamily="monospace">R₂={res.r2Ohm}Ω ({res.i2A}A)</text>
            </>
          )}

          {/* Power Indicator Lamp */}
          <circle cx="260" cy="172" r="16" fill={res.switchClosed ? `rgba(250, 204, 21, ${0.25 + bulbGlow * 0.75})` : '#1e293b'} stroke="#facc15" strokeWidth="2" />
          <text x="260" y="176" textAnchor="middle" fill={res.switchClosed ? '#0f172a' : '#94a3b8'} fontSize="10" fontFamily="monospace">
            {res.totalPowerW}W
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['series', 'parallel'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize ${
                  mode === m ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setClosed((c) => !c)}
            className={`w-full py-2 text-xs font-semibold rounded-lg transition-colors ${
              closed ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {closed ? 'Switch is CLOSED — Click to Open' : 'Switch is OPEN — Click to Close'}
          </button>
          <LabeledSlider id="ckt-v" label="Battery Voltage (V)" value={voltage} unit="V" min={2} max={24} onChange={setVoltage} />
          <LabeledSlider id="ckt-r1" label="Resistor R₁" value={r1} unit="Ω" min={1} max={30} onChange={setR1} />
          <LabeledSlider id="ckt-r2" label="Resistor R₂" value={r2} unit="Ω" min={1} max={30} onChange={setR2} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Equivalent R" value={res.equivalentResistanceOhm} unit="Ω" />
          <ReadoutBox label="Total Current (I)" value={res.totalCurrentA} unit="A" />
          <ReadoutBox label="Voltage Drops" value={`${res.v1V} / ${res.v2V}`} unit="V" />
          <ReadoutBox label="Total Power (P)" value={res.totalPowerW} unit="W" />
        </>
      }
    />
  );
}

function CalorimetryLab() {
  const [hotMatId, setHotMatId] = useState('copper');
  const [hotMass, setHotMass] = useState(0.4);
  const [hotTemp, setHotTemp] = useState(95);
  const [coldMass, setColdMass] = useState(0.3);
  const [coldTemp, setColdTemp] = useState(20);

  const hotMat = CALORIMETRY_MATERIALS.find((m) => m.id === hotMatId) ?? CALORIMETRY_MATERIALS[4];
  const water = CALORIMETRY_MATERIALS[0];
  const res = calculateCalorimetry(hotMass, hotMat.specificHeatJPerKgK, hotTemp, coldMass, water.specificHeatJPerKgK, coldTemp);

  return (
    <LabFrame
      title="Heat Transfer & Calorimetry Lab"
      discipline="Physics · Thermal"
      level="Class 10 ICSE"
      objectives={[
        'Verify the Principle of Mixtures: Heat lost by hot body = Heat gained by cold body.',
        'Compare how specific heat capacities govern final equilibrium temperature.',
      ]}
      theory="Inside an insulated calorimeter with no state change, thermal energy flows from the hotter object to the cooler water until both reach a common equilibrium temperature Tf."
      formula="m₁c₁(T₁ − Tf) = m₂c₂(Tf − T₂)"
      apparatus={['Insulated Copper Calorimeter', 'Metal Specimen Block', 'Measured Cold Water', 'Digital Thermometer']}
      guidedSteps={[
        'Compare Copper (c = 390) vs Aluminium (c = 900) at the same mass and 95°C dropped into 20°C water.',
        'Notice Aluminium raises the water temperature noticeably higher because it stores more thermal energy per °C.',
      ]}
      predictionPrompt="Equal masses of Copper (c = 390 J/kg·K) and Aluminium (c = 900 J/kg·K) at 100°C are dropped into identical cups of 20°C water. Which raises water temperature more?"
      predictionOptions={['Aluminium (higher specific heat capacity)', 'Copper', 'Both give identical temperature']}
      predictionAnswerIndex={0}
      predictionFeedback="Aluminium has more than double Copper’s specific heat capacity, releasing over twice as much thermal energy per degree cooled."
      observationText={`Mixing ${hotMass} kg of ${hotMat.name} (c = ${hotMat.specificHeatJPerKgK} J/kg·K) at ${hotTemp}°C into ${coldMass} kg of Water at ${coldTemp}°C transfers ${res.heatTransferredJ} J, settling at Tf = ${res.equilibriumTempC}°C.`}
      conclusionText="Water’s remarkably high specific heat (4200 J/kg·K) makes it ideal for cooling radiators and moderating coastal climates."
      challenge={{
        question: 'How much heat energy is needed to raise 0.5 kg of water (c = 4200 J/kg·K) by 10°C?',
        options: ['21,000 J', '4,200 J', '2,100 J', '42,000 J'],
        correctIndex: 0,
        explanation: 'Q = m·c·ΔT = 0.5 × 4200 × 10 = 21,000 J (21 kJ).',
      }}
      onReset={() => {
        setHotMatId('copper');
        setHotMass(0.4);
        setHotTemp(95);
        setColdMass(0.3);
        setColdTemp(20);
      }}
      stage={
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
              <p className="text-xs text-rose-400">Hot {hotMat.name}</p>
              <p className="font-mono text-2xl font-bold text-rose-500 mt-1">{hotTemp}°C</p>
              <p className="text-[11px] text-slate-400 mt-1">{hotMass} kg · c={hotMat.specificHeatJPerKgK}</p>
            </div>
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-xs text-emerald-400">Equilibrium Tf</p>
              <p className="font-mono text-2xl font-bold text-emerald-500 mt-1">{res.equilibriumTempC}°C</p>
              <p className="text-[11px] text-slate-400 mt-1">Q = {res.heatTransferredJ} J</p>
            </div>
            <div className="p-4 rounded-lg bg-sky-500/10 border border-sky-500/30">
              <p className="text-xs text-sky-400">Cold Water</p>
              <p className="font-mono text-2xl font-bold text-sky-500 mt-1">{coldTemp}°C</p>
              <p className="text-[11px] text-slate-400 mt-1">{coldMass} kg · c=4200</p>
            </div>
          </div>
          {/* Temperature scale bar */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-[11px] font-mono text-slate-400">
              <span>0°C</span>
              <span>Equilibrium Position ({res.equilibriumTempC}°C)</span>
              <span>100°C</span>
            </div>
            <div className="relative h-5 rounded-full bg-gradient-to-r from-sky-500 via-amber-400 to-rose-500">
              <div
                className="absolute top-1/2 -translate-y-1/2 w-4 h-7 rounded bg-white border-2 border-slate-900 shadow"
                style={{ left: `calc(${Math.min(98, Math.max(2, res.equilibriumTempC))}% - 8px)` }}
              />
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="cal-mat" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Hot Specimen Material
            </label>
            <select
              id="cal-mat"
              value={hotMatId}
              onChange={(e) => setHotMatId(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              {CALORIMETRY_MATERIALS.filter((m) => m.id !== 'water').map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} (c = {m.specificHeatJPerKgK} J/kg·K)
                </option>
              ))}
            </select>
          </div>
          <LabeledSlider id="cal-m1" label="Hot Body Mass (m₁)" value={hotMass} unit="kg" min={0.1} max={2.0} step={0.1} onChange={setHotMass} />
          <LabeledSlider id="cal-t1" label="Hot Initial Temp (T₁)" value={hotTemp} unit="°C" min={40} max={100} onChange={setHotTemp} />
          <LabeledSlider id="cal-m2" label="Cold Water Mass (m₂)" value={coldMass} unit="kg" min={0.1} max={2.0} step={0.1} onChange={setColdMass} />
          <LabeledSlider id="cal-t2" label="Water Initial Temp (T₂)" value={coldTemp} unit="°C" min={5} max={35} onChange={setColdTemp} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Final Temp (Tf)" value={res.equilibriumTempC} unit="°C" />
          <ReadoutBox label="Heat Exchanged (Q)" value={res.heatTransferredJ} unit="J" />
          <ReadoutBox label="Hot Body Drop" value={res.hotDeltaTC} unit="°C" />
          <ReadoutBox label="Water Rise" value={res.coldDeltaTC} unit="°C" />
        </>
      }
    />
  );
}

function MotionLab() {
  const [u, setU] = useState(4);
  const [a, setA] = useState(2);
  const [duration, setDuration] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const res = calculateKinematics(u, a, duration);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev >= duration) {
          setPlaying(false);
          return duration;
        }
        return Number((prev + 0.1).toFixed(2));
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [playing, duration]);

  const maxS = Math.max(10, ...res.points.map((p) => Math.abs(p.s)));
  const maxV = Math.max(10, ...res.points.map((p) => Math.abs(p.v)));
  const curS = u * elapsed + 0.5 * a * elapsed * elapsed;
  const trackPct = Math.max(0, Math.min(92, (curS / maxS) * 92));

  const sPolyline = res.points
    .map((p) => `${30 + (p.t / duration) * 200},${130 - (Math.max(0, p.s) / maxS) * 105}`)
    .join(' ');
  const vPolyline = res.points
    .map((p) => `${290 + (p.t / duration) * 200},${130 - (Math.max(0, p.v) / maxV) * 105}`)
    .join(' ');

  return (
    <LabFrame
      title="Kinematics & Motion Graphs Laboratory"
      discipline="Physics · Mechanics"
      level="Class 9 ICSE"
      objectives={[
        'Connect equations of motion (v = u + at, s = ut + ½at²) to live distance-time and velocity-time graphs.',
        'Interpret slope of v–t graph as acceleration and area under v–t graph as displacement.',
      ]}
      theory="Uniform acceleration produces a straight-line velocity-time graph (constant slope = a) and a parabolic displacement-time graph."
      formula="v = u + at  |  s = ut + ½at²"
      apparatus={['Linear Track Trolley', 'Motion Sensor', 'Live s–t & v–t Plotters']}
      guidedSteps={[
        'Set a = 0 m/s² to confirm constant velocity yields a straight-line s–t graph and horizontal v–t graph.',
        'Increase a to 3 m/s² and press Play to watch the trolley accelerate along the parabolic curve.',
      ]}
      predictionPrompt="What physical quantity does the AREA under a velocity-time graph represent?"
      predictionOptions={['Displacement (distance in straight line)', 'Acceleration', 'Force']}
      predictionAnswerIndex={0}
      predictionFeedback="Velocity × time = displacement; for uniformly accelerated motion, the trapezoidal area ½(u+v)t equals s = ut + ½at²."
      observationText={`Starting at u = ${res.initialVelocityMs} m/s with acceleration a = ${res.accelerationMs2} m/s² for ${res.durationS} s gives final velocity v = ${res.finalVelocityMs} m/s and displacement s = ${res.displacementM} m.`}
      conclusionText="Graphs turn motion equations into visual geometry: slope reveals rate of change, while enclosed area reveals accumulated displacement."
      challenge={{
        question: 'A car starts from rest (u = 0) and accelerates uniformly at 4 m/s² for 5 seconds. How far does it travel?',
        options: ['50 m', '20 m', '100 m', '10 m'],
        correctIndex: 0,
        explanation: 's = ut + ½at² = 0 + 0.5 × 4 × 25 = 50 m.',
      }}
      onReset={() => {
        setU(4);
        setA(2);
        setDuration(8);
        setElapsed(0);
        setPlaying(false);
      }}
      stage={
        <div className="space-y-4">
          {/* Animated Track */}
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-900 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-600 dark:text-slate-300">
                Track Position: {curS.toFixed(1)} m at t = {elapsed.toFixed(1)} s
              </span>
              <button
                type="button"
                onClick={() => {
                  if (elapsed >= duration) setElapsed(0);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-sky-600 text-white text-xs font-semibold"
              >
                {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {playing ? 'Pause' : 'Animate Trolley'}
              </button>
            </div>
            <div className="relative h-8 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="absolute top-1.5 h-5 w-10 rounded bg-sky-500 transition-transform duration-75"
                style={{ left: `${trackPct}%` }}
              />
            </div>
          </div>

          <svg viewBox="0 0 520 160" className="w-full h-auto" role="img" aria-label="Distance-time and Velocity-time graphs">
            {/* s-t graph */}
            <line x1="30" y1="20" x2="30" y2="130" stroke="#64748b" />
            <line x1="30" y1="130" x2="235" y2="130" stroke="#64748b" />
            <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={sPolyline} />
            <text x="36" y="18" fill="#10b981" fontSize="11" fontFamily="monospace">Distance–Time (s–t)</text>
            <text x="195" y="148" fill="#94a3b8" fontSize="10" fontFamily="monospace">t (s)</text>

            {/* v-t graph */}
            <line x1="290" y1="20" x2="290" y2="130" stroke="#64748b" />
            <line x1="290" y1="130" x2="495" y2="130" stroke="#64748b" />
            <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={vPolyline} />
            <text x="296" y="18" fill="#38bdf8" fontSize="11" fontFamily="monospace">Velocity–Time (v–t, slope={a})</text>
            <text x="455" y="148" fill="#94a3b8" fontSize="10" fontFamily="monospace">t (s)</text>
          </svg>
        </div>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="mot-u" label="Initial Velocity (u)" value={u} unit="m/s" min={0} max={25} onChange={setU} />
          <LabeledSlider id="mot-a" label="Acceleration (a)" value={a} unit="m/s²" min={0} max={10} step={0.5} onChange={setA} />
          <LabeledSlider id="mot-t" label="Duration (t)" value={duration} unit="s" min={2} max={16} onChange={(v) => { setDuration(v); setElapsed(0); }} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Final Velocity (v)" value={res.finalVelocityMs} unit="m/s" />
          <ReadoutBox label="Displacement (s)" value={res.displacementM} unit="m" />
          <ReadoutBox label="Average Velocity" value={res.averageVelocityMs} unit="m/s" />
          <ReadoutBox label="v–t Slope (a)" value={res.accelerationMs2} unit="m/s²" />
        </>
      }
    />
  );
}

function SoundWaveLab() {
  const [freq, setFreq] = useState(440);
  const [amp, setAmp] = useState(6);
  const [speed, setSpeed] = useState(343);
  const res = calculateSoundWave(freq, amp, speed);

  const wavePoints = Array.from({ length: 120 }, (_, i) => {
    const x = 16 + (i / 119) * 488;
    const cycles = Math.max(1.5, Math.min(12, freq / 180));
    const y = 110 - Math.sin((i / 119) * Math.PI * 2 * cycles) * (amp * 8.5);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <LabFrame
      title="Sound Wave & Acoustics Laboratory"
      discipline="Physics · Waves"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Relate frequency to pitch, amplitude to loudness, and wavelength to speed via v = fλ.',
        'Compare sound propagation speed in Air (343 m/s), Water (1480 m/s), and Steel (5960 m/s).',
      ]}
      theory="Sound is a longitudinal mechanical wave. Frequency depends strictly on the vibrating source, while wave speed depends on the elasticity and density of the medium."
      formula="v = f × λ  |  T = 1 / f"
      apparatus={['Signal Generator', 'Cathode-Ray Oscilloscope Display', 'Acoustic Medium Selector']}
      guidedSteps={[
        'Double frequency from 440 Hz to 880 Hz and confirm wavelength λ halves.',
        'Switch medium from Air to Water keeping f = 440 Hz → watch λ expand over 4×!',
      ]}
      predictionPrompt="When a 500 Hz sound wave enters water from air, which quantity stays completely unchanged?"
      predictionOptions={['Frequency (500 Hz)', 'Wavelength', 'Wave Speed']}
      predictionAnswerIndex={0}
      predictionFeedback="Frequency is determined solely by the vibrating source; speed increases in water, so wavelength increases proportionally."
      observationText={`At f = ${res.frequencyHz} Hz and medium speed ${res.speedMs} m/s, wavelength λ = ${res.wavelengthM} m and time period T = ${res.timePeriodMs} ms (${res.pitchLabel}, ${res.loudnessLabel}).`}
      conclusionText="Pitch increases with frequency; loudness increases with amplitude squared; audible human hearing spans ~20 Hz to 20,000 Hz."
      challenge={{
        question: 'A sound wave travels at 340 m/s with frequency 170 Hz. What is its wavelength?',
        options: ['2.0 m', '0.5 m', '170 m', '5.0 m'],
        correctIndex: 0,
        explanation: 'λ = v / f = 340 / 170 = 2.0 m.',
      }}
      onReset={() => {
        setFreq(440);
        setAmp(6);
        setSpeed(343);
      }}
      stage={
        <svg viewBox="0 0 520 220" className="w-full h-auto" role="img" aria-label="Animated oscilloscope sound waveform">
          <line x1="16" y1="110" x2="504" y2="110" stroke="#64748b" strokeDasharray="4 4" />
          <polyline fill="none" stroke="#38bdf8" strokeWidth="3" points={wavePoints} />
          <text x="20" y="24" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            Oscilloscope Trace · {res.pitchLabel} · {res.loudnessLabel}
          </text>
          <text x="20" y="206" fill="#94a3b8" fontSize="11" fontFamily="monospace">
            λ = {res.wavelengthM} m  |  T = {res.timePeriodMs} ms
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { name: 'Air', v: 343 },
              { name: 'Water', v: 1480 },
              { name: 'Steel', v: 5960 },
            ].map((m) => (
              <button
                key={m.name}
                type="button"
                onClick={() => setSpeed(m.v)}
                className={`py-1.5 text-xs font-semibold rounded-md border ${
                  speed === m.v
                    ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.name}
              </button>
            ))}
          </div>
          <LabeledSlider id="snd-f" label="Frequency (f)" value={freq} unit="Hz" min={100} max={2400} step={20} onChange={setFreq} />
          <LabeledSlider id="snd-a" label="Amplitude (A)" value={amp} unit="mm" min={1} max={10} onChange={setAmp} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Wavelength (λ)" value={res.wavelengthM} unit="m" />
          <ReadoutBox label="Time Period (T)" value={res.timePeriodMs} unit="ms" />
          <ReadoutBox label="Speed (v)" value={res.speedMs} unit="m/s" />
          <ReadoutBox label="Classification" value={`${res.pitchLabel.split(' ')[0]} · ${res.loudnessLabel}`} />
        </>
      }
    />
  );
}
