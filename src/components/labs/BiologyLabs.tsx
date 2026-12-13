import React, { useState } from 'react';
import {
  calculateMicroscope,
  calculatePhotosynthesis,
  CELL_ORGANELLES,
  SKIN_STRUCTURES,
} from '../../engines/biologyEngine';
import { LabFrame, LabeledSlider, ReadoutBox } from './LabFrame';

export function BiologyLabRenderer({ labId }: { labId: string }) {
  switch (labId) {
    case 'bio-cell':
      return <CellExplorerLab />;
    case 'bio-systems':
      return <HumanSystemsLab />;
    case 'bio-photosynthesis':
      return <PhotosynthesisLab />;
    case 'bio-skin':
      return <SkinExplorerLab />;
    case 'bio-microscope':
      return <MicroscopeLab />;
    default:
      return <CellExplorerLab />;
  }
}

function CellExplorerLab() {
  const [cellType, setCellType] = useState<'plant' | 'animal'>('plant');
  const [selectedId, setSelectedId] = useState('chloroplast');

  const visibleOrganelles = CELL_ORGANELLES.filter(
    (o) => o.presentIn === 'both' || o.presentIn === cellType
  );
  const activeOrg = visibleOrganelles.find((o) => o.id === selectedId) ?? visibleOrganelles[0];

  return (
    <LabFrame
      title="Eukaryotic Plant & Animal Cell Explorer"
      discipline="Biology · Cell Structure"
      level="Class 9 ICSE"
      objectives={[
        'Identify organelles unique to plant cells vs animal cells.',
        'Link structural adaptations (cristae, chlorophyll grana, cellulose wall) to cellular functions.',
      ]}
      theory="Cells are the structural and functional units of life. Plant cells feature rigid cellulose walls, chloroplasts, and a large central vacuole, while animal cells contain centrosomes with centrioles."
      formula="Plant = Cell Wall + Chloroplast + Large Vacuole"
      apparatus={['Interactive Organelle Cross-Section', 'Plant / Animal Toggle']}
      guidedSteps={[
        'Click Chloroplast and Cell Wall in Plant mode to study photosynthetic and structural roles.',
        'Switch to Animal mode and inspect Centrosome and Lysosome.',
      ]}
      predictionPrompt="Which pair of structures is found in plant cells but ABSENT in animal cells?"
      predictionOptions={['Cell wall and Chloroplasts', 'Nucleus and Mitochondria', 'Ribosomes and Plasma membrane']}
      predictionAnswerIndex={0}
      predictionFeedback="Animal cells lack a cellulose cell wall and plastids (chloroplasts), relying instead on flexible membranes and heterotrophic nutrition."
      observationText={`${activeOrg.name} (${activeOrg.presentIn === 'both' ? 'Plant & Animal' : activeOrg.presentIn === 'plant' ? 'Plant Only' : 'Animal Only'}): ${activeOrg.icseFunction}`}
      conclusionText="Every organelle performs a specialised role—collectively forming a self-sustaining division of labour inside the cell."
      challenge={{
        question: 'Which organelle is the primary site of aerobic respiration and ATP generation?',
        options: ['Mitochondria', 'Golgi apparatus', 'Cell wall', 'Centrosome'],
        correctIndex: 0,
        explanation: 'Mitochondria oxidise glucose derivatives across their folded cristae to synthesise ATP.',
      }}
      onReset={() => {
        setCellType('plant');
        setSelectedId('chloroplast');
      }}
      stage={
        <svg viewBox="0 0 500 280" className="w-full h-auto" role="img" aria-label={`Interactive ${cellType} cell diagram`}>
          {cellType === 'plant' ? (
            <>
              <rect x="45" y="25" width="410" height="230" rx="28" fill="rgba(16,185,129,0.12)" stroke="#059669" strokeWidth="8" onClick={() => setSelectedId('cell_wall')} className="cursor-pointer" />
              <rect x="57" y="37" width="386" height="206" rx="20" fill="rgba(15,23,42,0.55)" stroke="#34d399" strokeWidth="2" />
              {/* Large central vacuole */}
              <ellipse cx="165" cy="145" rx="76" ry="62" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" strokeWidth={activeOrg.id === 'vacuole' ? 4 : 2} onClick={() => setSelectedId('vacuole')} className="cursor-pointer" />
              <text x="165" y="149" textAnchor="middle" fill="#bae6fd" fontSize="11" fontFamily="monospace">Vacuole</text>
              {/* Chloroplasts */}
              {[
                { cx: 120, cy: 64 },
                { cx: 365, cy: 76 },
                { cx: 385, cy: 195 },
              ].map((c, i) => (
                <ellipse key={i} cx={c.cx} cy={c.cy} rx="28" ry="14" fill="#10b981" stroke={activeOrg.id === 'chloroplast' ? '#ffffff' : '#065f46'} strokeWidth={activeOrg.id === 'chloroplast' ? 3 : 1.5} onClick={() => setSelectedId('chloroplast')} className="cursor-pointer" />
              ))}
            </>
          ) : (
            <>
              <ellipse cx="250" cy="140" rx="195" ry="112" fill="rgba(56,189,248,0.1)" stroke="#38bdf8" strokeWidth="3.5" />
              {/* Centrosome */}
              <circle cx="150" cy="95" r="14" fill="#f59e0b" stroke={activeOrg.id === 'centrosome' ? '#ffffff' : '#92400e'} strokeWidth={activeOrg.id === 'centrosome' ? 3 : 1.5} onClick={() => setSelectedId('centrosome')} className="cursor-pointer" />
              <text x="150" y="122" textAnchor="middle" fill="#fcd34d" fontSize="10" fontFamily="monospace">Centrosome</text>
              {/* Lysosome */}
              <circle cx="165" cy="195" r="16" fill="#ef4444" stroke={activeOrg.id === 'lysosome' ? '#ffffff' : '#7f1d1d'} strokeWidth={activeOrg.id === 'lysosome' ? 3 : 1.5} onClick={() => setSelectedId('lysosome')} className="cursor-pointer" />
              <text x="165" y="224" textAnchor="middle" fill="#fca5a5" fontSize="10" fontFamily="monospace">Lysosome</text>
            </>
          )}

          {/* Shared Organelles: Nucleus, Mitochondria, ER, Golgi */}
          <circle cx={cellType === 'plant' ? 315 : 250} cy="135" r="36" fill="#7c3aed" stroke={activeOrg.id === 'nucleus' ? '#ffffff' : '#c4b5fd'} strokeWidth={activeOrg.id === 'nucleus' ? 3.5 : 2} onClick={() => setSelectedId('nucleus')} className="cursor-pointer" />
          <text x={cellType === 'plant' ? 315 : 250} y="139" textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="monospace">Nucleus</text>

          <ellipse cx="345" cy="208" rx="28" ry="14" fill="#0284c7" stroke={activeOrg.id === 'mitochondria' ? '#ffffff' : '#bae6fd'} strokeWidth={activeOrg.id === 'mitochondria' ? 3 : 1.5} onClick={() => setSelectedId('mitochondria')} className="cursor-pointer" />
          <text x="345" y="212" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="monospace">Mito</text>

          <rect x="242" y="185" width="54" height="22" rx="8" fill="#14b8a6" stroke={activeOrg.id === 'golgi' ? '#ffffff' : '#0f766e'} strokeWidth={activeOrg.id === 'golgi' ? 3 : 1.5} onClick={() => setSelectedId('golgi')} className="cursor-pointer" />
          <text x="269" y="199" textAnchor="middle" fill="#042f2e" fontSize="9" fontWeight="bold" fontFamily="monospace">Golgi</text>

          <rect x="235" y="64" width="66" height="22" rx="6" fill="#6366f1" stroke={activeOrg.id === 'er' ? '#ffffff' : '#312e81'} strokeWidth={activeOrg.id === 'er' ? 3 : 1.5} onClick={() => setSelectedId('er')} className="cursor-pointer" />
          <text x="268" y="79" textAnchor="middle" fill="#ffffff" fontSize="9" fontFamily="monospace">Rough ER</text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            {(['plant', 'animal'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setCellType(t);
                  setSelectedId(t === 'plant' ? 'chloroplast' : 'centrosome');
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md capitalize ${cellType === t ? 'bg-white dark:bg-slate-800 text-slate-950 dark:text-white' : 'text-slate-500'}`}
              >
                {t} Cell
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">Select Organelle to Inspect</p>
            <div className="grid grid-cols-2 gap-1.5">
              {visibleOrganelles.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => setSelectedId(org.id)}
                  className={`px-2.5 py-1.5 text-left text-xs rounded-lg border ${
                    activeOrg.id === org.id
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {org.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Specimen" value={cellType === 'plant' ? 'Plant Cell' : 'Animal Cell'} />
          <ReadoutBox label="Selected" value={activeOrg.name} />
          <ReadoutBox label="Presence" value={activeOrg.presentIn} />
          <ReadoutBox label="Organelles Listed" value={visibleOrganelles.length} />
        </>
      }
    />
  );
}

function HumanSystemsLab() {
  const [sys, setSys] = useState<'circulation' | 'respiration' | 'excretion' | 'nervous'>('circulation');
  const systems = {
    circulation: {
      title: 'Double Circulation (Heart & Vessels)',
      nodes: ['Right Ventricle (Deoxygenated)', 'Pulmonary Artery → Lungs (Gas Exchange)', 'Pulmonary Vein → Left Atrium', 'Left Ventricle → Aorta → Body'],
      fact: 'Blood passes through the heart TWICE per full body circuit, separating oxygen-rich systemic blood from deoxygenated pulmonary blood.',
    },
    respiration: {
      title: 'Human Respiratory Pathway',
      nodes: ['Nasal Cavity (Warms & Filters)', 'Trachea & Bronchi (Cartilage Rings)', 'Alveoli (Moist, Thin, Rich Capillaries)', 'O₂ Binds Haemoglobin; CO₂ Exhaled'],
      fact: 'Millions of alveoli provide vast surface area for rapid O₂ / CO₂ diffusion along partial-pressure gradients.',
    },
    excretion: {
      title: 'Nephron & Urine Formation',
      nodes: ['Glomerulus (Ultrafiltration under pressure)', 'Bowman’s Capsule', 'Renal Tubule (Selective Reabsorption)', 'Collecting Duct → Ureter → Bladder'],
      fact: 'Ultrafiltration separates water, urea, glucose, and salts; healthy tubules reabsorb 100% of glucose back into blood.',
    },
    nervous: {
      title: 'Spinal Reflex Arc',
      nodes: ['Skin Heat Receptor', 'Sensory (Afferent) Neuron', 'Spinal Cord Interneuron', 'Motor (Efferent) Neuron → Hand Muscle'],
      fact: 'Reflex actions route directly through the spinal cord for split-second protection before conscious brain awareness arrives.',
    },
  }[sys];

  return (
    <LabFrame
      title="Human Body Systems Pathway Explorer"
      discipline="Biology · Human Physiology"
      level="Class 10 ICSE"
      objectives={[
        'Trace sequential physiological pathways for circulation, respiration, excretion, and reflex coordination.',
        'Explain how each organ system maintains whole-body homeostasis.',
      ]}
      theory="Complex multicellular organisms coordinate gas exchange, nutrient delivery, waste filtration, and rapid neural responses through dedicated organ systems."
      formula="Receptor → Sensory → CNS → Motor → Effector"
      apparatus={['Interactive Pathway Diagram', 'System Switcher']}
      guidedSteps={[
        'Step through Double Circulation and note why the Left Ventricle has the thickest muscular wall.',
        'Switch to Nephron Excretion and trace Ultrafiltration vs Selective Reabsorption.',
      ]}
      predictionPrompt="Which blood vessel carries OXYGENATED blood from the lungs back to the left atrium of the heart?"
      predictionOptions={['Pulmonary Vein', 'Pulmonary Artery', 'Vena Cava']}
      predictionAnswerIndex={0}
      predictionFeedback="Pulmonary veins are the unique veins carrying oxygen-rich blood back from the lungs into the left atrium."
      observationText={`${systems.title}: ${systems.fact}`}
      conclusionText="Structure matches function across every human organ system—from single-cell-thick alveoli to high-pressure ventricular walls."
      challenge={{
        question: 'In a healthy human kidney nephron, where does ultrafiltration take place?',
        options: ['Glomerulus / Bowman’s capsule', 'Ureter', 'Urinary bladder', 'Alveoli'],
        correctIndex: 0,
        explanation: 'High hydrostatic blood pressure inside the glomerulus filters plasma fluid into Bowman’s capsule.',
      }}
      onReset={() => setSys('circulation')}
      stage={
        <div className="space-y-4 py-2">
          <p className="font-display text-lg font-semibold text-slate-950 dark:text-white">{systems.title}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {systems.nodes.map((node, i) => (
              <div key={node} className="p-4 rounded-lg border border-sky-500/30 bg-sky-500/10 flex items-center gap-3">
                <span className="font-mono text-sm font-bold text-sky-500">0{i + 1}</span>
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{node}</span>
              </div>
            ))}
          </div>
        </div>
      }
      controls={
        <div className="space-y-2">
          {([
            ['circulation', 'Circulatory System'],
            ['respiration', 'Respiratory System'],
            ['excretion', 'Excretory (Nephron)'],
            ['nervous', 'Nervous Reflex Arc'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSys(key)}
              className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold rounded-lg border ${
                sys === key ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Active System" value={sys} />
          <ReadoutBox label="Pathway Stages" value={systems.nodes.length} />
          <ReadoutBox label="Core Temp" value="37.0" unit="°C" />
          <ReadoutBox label="Syllabus" value="Class 10 ICSE" />
        </>
      }
    />
  );
}

function PhotosynthesisLab() {
  const [light, setLight] = useState(70);
  const [co2, setCo2] = useState(450);
  const [temp, setTemp] = useState(28);
  const res = calculatePhotosynthesis(light, co2, temp);

  return (
    <LabFrame
      title="Photosynthesis & Plant Respiration Lab"
      discipline="Biology · Plant Physiology"
      level="Class 10 ICSE"
      objectives={[
        'Identify Blackman’s limiting factor among Light Intensity, CO₂ concentration, and Temperature.',
        'Observe high-temperature enzyme denaturation (> 41°C) and net oxygen compensation.',
      ]}
      theory="Chloroplasts fix CO₂ and H₂O into glucose using solar energy while plant mitochondria respire continuously. Net O₂ release equals Photosynthesis Rate minus Respiration Rate."
      formula="6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂"
      apparatus={['Aquatic Hydrilla Beaker', 'Variable Lamp', 'CO₂ Bubbler', 'Water Bath Heater']}
      guidedSteps={[
        'Drop Light Intensity to 0% and confirm net O₂ turns negative (plant still respires!).',
        'Raise Temperature to 46°C even at 100% light and observe enzyme denaturation collapse photosynthesis.',
      ]}
      predictionPrompt="What happens to photosynthesis rate when temperature climbs from 30°C to 47°C?"
      predictionOptions={['Drops sharply due to enzyme denaturation', 'Keeps doubling indefinitely', 'Stays unchanged']}
      predictionAnswerIndex={0}
      predictionFeedback="Photosynthetic enzymes (such as RuBisCO) denature above ~41–42°C, collapsing carbon fixation."
      observationText={`Photosynthesis rate: ${res.photosynthesisRate} units, Respiration: ${res.respirationRate} units → Net O₂ Output: ${res.netOxygenOutput > 0 ? '+' : ''}${res.netOxygenOutput}. Limiting factor: ${res.limitingFactor}. Stomata: ${res.stomaState}.`}
      conclusionText="A plant’s growth rate is throttled by whichever essential factor is furthest below its optimum (Law of Limiting Factors)."
      challenge={{
        question: 'At the light compensation point, what is the net oxygen exchange of a green leaf?',
        options: ['Zero (Photosynthesis O₂ equals Respiration O₂)', 'Maximum oxygen release', 'Only CO₂ is released', 'Photosynthesis stops completely'],
        correctIndex: 0,
        explanation: 'At the compensation point, oxygen produced by photosynthesis exactly matches oxygen consumed by cellular respiration.',
      }}
      onReset={() => {
        setLight(70);
        setCo2(450);
        setTemp(28);
      }}
      stage={
        <div className="space-y-4 py-2">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
              <p className="text-xs text-emerald-400">Photosynthesis</p>
              <p className="font-mono text-2xl font-bold text-emerald-500 mt-1">{res.photosynthesisRate}</p>
            </div>
            <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <p className="text-xs text-amber-400">Respiration</p>
              <p className="font-mono text-2xl font-bold text-amber-500 mt-1">{res.respirationRate}</p>
            </div>
            <div className={`p-4 rounded-lg border ${res.netOxygenOutput >= 0 ? 'bg-sky-500/10 border-sky-500/30' : 'bg-rose-500/10 border-rose-500/30'}`}>
              <p className="text-xs text-slate-400">Net O₂ Output</p>
              <p className={`font-mono text-2xl font-bold mt-1 ${res.netOxygenOutput >= 0 ? 'text-sky-500' : 'text-rose-500'}`}>
                {res.netOxygenOutput > 0 ? '+' : ''}{res.netOxygenOutput}
              </p>
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Active Limiting Factor</span>
              <span className="font-semibold text-slate-900 dark:text-white">{res.limitingFactor}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-emerald-500 transition-all duration-200" style={{ width: `${res.photosynthesisRate}%` }} />
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="pho-l" label="Light Intensity" value={light} unit="%" min={0} max={100} onChange={setLight} />
          <LabeledSlider id="pho-c" label="CO₂ Concentration" value={co2} unit="ppm" min={50} max={1000} step={25} onChange={setCo2} />
          <LabeledSlider id="pho-t" label="Temperature" value={temp} unit="°C" min={5} max={50} onChange={setTemp} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Photosynthesis" value={res.photosynthesisRate} unit="u" />
          <ReadoutBox label="Net O₂" value={res.netOxygenOutput} unit="u" />
          <ReadoutBox label="Stomata" value={res.stomaState.split(' ')[0]} />
          <ReadoutBox label="Limiting" value={res.limitingFactor.split(' ')[0]} />
        </>
      }
    />
  );
}

function SkinExplorerLab() {
  const [selectedId, setSelectedId] = useState('sweat_gland');
  const [climate, setClimate] = useState<'hot' | 'cold'>('hot');
  const struct = SKIN_STRUCTURES.find((s) => s.id === selectedId) ?? SKIN_STRUCTURES[0];

  return (
    <LabFrame
      title="Human Skin & Thermoregulation Explorer"
      discipline="Biology · Human Anatomy"
      level="Class 9 ICSE"
      objectives={[
        'Locate Epidermis, Dermis, Sweat Glands, Sebaceous Glands, Hair Follicles, and Adipose Tissue.',
        'Compare skin responses in hot vs cold ambient conditions.',
      ]}
      theory="Human skin is the body’s largest organ, providing mechanical protection, sensory perception, vitamin D synthesis, and active temperature homeostasis."
      formula="Hot → Vasodilation + Sweat | Cold → Vasoconstriction"
      apparatus={['Cross-Sectional Skin Model', 'Ambient Temperature Toggle']}
      guidedSteps={[
        'Click each layer and gland in the diagram to read its exact ICSE function.',
        'Toggle between Hot Summer (38°C) and Cold Winter (8°C) to observe blood vessel diameter and sweat activity.',
      ]}
      predictionPrompt="During hot weather, how do dermal blood capillaries help cool the human body?"
      predictionOptions={['They dilate (vasodilation) to radiate more heat at the surface', 'They narrow (vasoconstriction)', 'They stop blood flow']}
      predictionAnswerIndex={0}
      predictionFeedback="Vasodilation brings more warm blood near the skin surface, accelerating radiative and convective heat loss."
      observationText={`${struct.name} (${struct.layer}): ${struct.role} Thermoregulation role: ${struct.thermoregulation}`}
      conclusionText="Skin coordinates vascular blood flow, evaporative sweat cooling, and subcutaneous fat insulation to keep core temperature near 37°C."
      challenge={{
        question: 'Which epidermal layer contains melanin pigment that protects against UV rays?',
        options: ['Malpighian (germinative) layer', 'Cornified dead layer', 'Adipose layer', 'Sweat pore'],
        correctIndex: 0,
        explanation: 'The basal Malpighian layer contains actively dividing cells and melanin-producing melanocytes.',
      }}
      onReset={() => {
        setSelectedId('sweat_gland');
        setClimate('hot');
      }}
      stage={
        <svg viewBox="0 0 500 260" className="w-full h-auto" role="img" aria-label="Human skin cross section">
          {/* Epidermis */}
          <rect x="20" y="30" width="460" height="42" fill="#d97706" opacity="0.35" stroke="#f59e0b" onClick={() => setSelectedId('stratum_corneum')} className="cursor-pointer" />
          <text x="30" y="54" fill="#fde68a" fontSize="11" fontFamily="monospace">Epidermis (Cornified + Malpighian)</text>
          {/* Dermis */}
          <rect x="20" y="72" width="460" height="120" fill="#be123c" opacity="0.18" stroke="#fb7185" />
          <text x="30" y="92" fill="#fda4af" fontSize="11" fontFamily="monospace">Dermis</text>
          {/* Subcutaneous fat */}
          <rect x="20" y="192" width="460" height="50" fill="#eab308" opacity="0.22" stroke="#facc15" onClick={() => setSelectedId('adipose')} className="cursor-pointer" />
          <text x="30" y="220" fill="#fef08a" fontSize="11" fontFamily="monospace">Subcutaneous Adipose Tissue (Insulation)</text>

          {/* Sweat gland */}
          <path d="M 140 30 L 140 155 Q 125 170 150 175 Q 165 162 140 155" fill="none" stroke="#38bdf8" strokeWidth={climate === 'hot' ? 4.5 : 2.5} onClick={() => setSelectedId('sweat_gland')} className="cursor-pointer" />
          <text x="95" y="148" fill="#38bdf8" fontSize="10" fontFamily="monospace">Sweat Gland</text>

          {/* Hair Follicle + Sebaceous */}
          <line x1="270" y1="8" x2="295" y2="175" stroke="#e2e8f0" strokeWidth="5" onClick={() => setSelectedId('hair_follicle')} className="cursor-pointer" />
          <ellipse cx="305" cy="112" rx="18" ry="11" fill="#f59e0b" onClick={() => setSelectedId('sebaceous')} className="cursor-pointer" />
          <text x="328" y="116" fill="#fcd34d" fontSize="10" fontFamily="monospace">Sebaceous</text>

          {/* Dermal capillaries showing dilation vs constriction */}
          <path d="M 370 185 Q 410 120 445 185" fill="none" stroke="#ef4444" strokeWidth={climate === 'hot' ? 8 : 3} onClick={() => setSelectedId('capillaries')} className="cursor-pointer" />
          <text x="360" y="106" fill="#fca5a5" fontSize="10" fontFamily="monospace">
            Capillaries ({climate === 'hot' ? 'Dilated' : 'Constricted'})
          </text>
        </svg>
      }
      controls={
        <div className="space-y-4">
          <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setClimate('hot')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${climate === 'hot' ? 'bg-rose-600 text-white' : 'text-slate-500'}`}
            >
              Hot (38°C)
            </button>
            <button
              type="button"
              onClick={() => setClimate('cold')}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-md ${climate === 'cold' ? 'bg-sky-600 text-white' : 'text-slate-500'}`}
            >
              Cold (8°C)
            </button>
          </div>
          <div className="space-y-1.5">
            {SKIN_STRUCTURES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`w-full text-left px-3 py-1.5 text-xs rounded-lg border ${
                  selectedId === s.id ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 font-semibold' : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                {s.name} · {s.layer}
              </button>
            ))}
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Active Layer" value={struct.layer} />
          <ReadoutBox label="Ambient Mode" value={climate === 'hot' ? 'Hot (38°C)' : 'Cold (8°C)'} />
          <ReadoutBox label="Blood Vessels" value={climate === 'hot' ? 'Vasodilation' : 'Vasoconstriction'} />
          <ReadoutBox label="Sweat Rate" value={climate === 'hot' ? 'High' : 'Minimal'} />
        </>
      }
    />
  );
}

function MicroscopeLab() {
  const [eyepiece, setEyepiece] = useState(10);
  const [objective, setObjective] = useState(40);
  const [focus, setFocus] = useState(50);
  const [specimen, setSpecimen] = useState<'onion' | 'stomata' | 'blood'>('onion');
  const res = calculateMicroscope(eyepiece, objective);

  const blurPx = Math.abs(focus - 50) * 0.16;
  const zoomScale = Math.min(2.4, 0.7 + res.totalMagnification / 350);

  return (
    <LabFrame
      title="Compound Microscope & Prepared Slides Lab"
      discipline="Biology · Practical Microscopy"
      level="Class 9 ICSE"
      objectives={[
        'Calculate total magnification by multiplying eyepiece and objective powers.',
        'Practise fine-focus adjustment and recognise plant epidermis, stomata, and blood cells.',
      ]}
      theory="A compound light microscope uses two converging lens systems: the objective lens forms a real magnified image, which the eyepiece further magnifies into a virtual image."
      formula="M_total = M_eyepiece × M_objective"
      apparatus={['10×/15× Eyepiece', '4×/10×/40×/100× Nosepiece Objectives', 'Fine Focus Knob', 'Prepared Slides']}
      guidedSteps={[
        'Start at 10× objective (100× total) and tune Fine Focus to 50 for a razor-sharp image.',
        'Switch to 40× objective (400× total) and observe the narrower Field of View.',
      ]}
      predictionPrompt="A student switches from a 10× objective to a 40× objective (keeping a 10× eyepiece). What happens to total magnification?"
      predictionOptions={['Increases from 100× to 400×', 'Increases from 20× to 50×', 'Decreases to 4×']}
      predictionAnswerIndex={0}
      predictionFeedback="Total magnification multiplies both lens powers: 10×10 = 100× → 10×40 = 400×."
      observationText={`Viewing ${specimen === 'onion' ? 'Onion Peel Epidermal Cells (rectangular walls & nuclei)' : specimen === 'stomata' ? 'Leaf Stomata (bean-shaped guard cells & pore)' : 'Human Blood Smear (biconcave RBCs & nucleated WBC)'} at ${res.totalMagnification}× magnification. ${res.resolutionNote}`}
      conclusionText="Higher magnification reveals finer intracellular details while narrowing the visible field of view."
      challenge={{
        question: 'Which stain is commonly used in school biology labs to highlight nuclei in an onion peel slide?',
        options: ['Safranin or Iodine solution', 'Hydrochloric acid', 'Limewater', 'Benedict’s solution'],
        correctIndex: 0,
        explanation: 'Safranin/iodine stains cell walls and nuclei cleanly for brightfield microscopy.',
      }}
      onReset={() => {
        setEyepiece(10);
        setObjective(40);
        setFocus(50);
        setSpecimen('onion');
      }}
      stage={
        <div className="flex justify-center py-2">
          <div className="relative w-64 h-64 rounded-full border-4 border-slate-700 bg-slate-950 overflow-hidden flex items-center justify-center">
            <svg
              viewBox="0 0 200 200"
              className="w-full h-full transition-transform duration-200"
              style={{ transform: `scale(${zoomScale})`, filter: `blur(${blurPx.toFixed(1)}px)` }}
              role="img"
              aria-label="Microscope eyepiece view"
            >
              {specimen === 'onion' && (
                <g stroke="#f472b6" strokeWidth="2" fill="rgba(244,114,182,0.12)">
                  {[0, 1, 2].map((r) =>
                    [0, 1].map((c) => (
                      <g key={`${r}-${c}`}>
                        <rect x={20 + c * 80} y={25 + r * 50} width="78" height="48" />
                        <circle cx={45 + c * 80} cy={49 + r * 50} r="6" fill="#be185d" />
                      </g>
                    ))
                  )}
                </g>
              )}
              {specimen === 'stomata' && (
                <g>
                  <path d="M 96 65 C 68 75, 68 125, 96 135 C 88 115, 88 85, 96 65 Z" fill="#10b981" stroke="#065f46" strokeWidth="2" />
                  <path d="M 104 65 C 132 75, 132 125, 104 135 C 112 115, 112 85, 104 65 Z" fill="#10b981" stroke="#065f46" strokeWidth="2" />
                  <ellipse cx="100" cy="100" rx="5" ry="22" fill="#0f172a" />
                </g>
              )}
              {specimen === 'blood' && (
                <g>
                  {[
                    [55, 65], [120, 58], [85, 120], [140, 135], [50, 145],
                  ].map(([cx, cy], i) => (
                    <circle key={i} cx={cx} cy={cy} r="15" fill="rgba(239,68,68,0.65)" stroke="#f87171" strokeWidth="3" />
                  ))}
                  <circle cx="115" cy="95" r="20" fill="rgba(139,92,246,0.45)" stroke="#c4b5fd" strokeWidth="2" />
                  <circle cx="115" cy="95" r="9" fill="#6d28d9" />
                </g>
              )}
            </svg>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5">
            {([['onion', 'Onion Peel'], ['stomata', 'Stomata'], ['blood', 'Blood Smear']] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSpecimen(id)}
                className={`py-1.5 text-xs font-semibold rounded-md border ${specimen === id ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300' : 'border-slate-200 dark:border-slate-800 text-slate-500'}`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Objective Lens</p>
            <div className="grid grid-cols-4 gap-1.5">
              {[4, 10, 40, 100].map((obj) => (
                <button
                  key={obj}
                  type="button"
                  onClick={() => setObjective(obj)}
                  className={`py-1.5 text-xs font-mono font-semibold rounded-md border ${objective === obj ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-200 dark:border-slate-800'}`}
                >
                  {obj}×
                </button>
              ))}
            </div>
          </div>
          <LabeledSlider id="mic-eye" label="Eyepiece Lens" value={eyepiece} unit="×" min={5} max={15} step={5} onChange={setEyepiece} />
          <LabeledSlider id="mic-foc" label="Fine Focus Knob (Optimal = 50)" value={focus} unit="" min={10} max={90} onChange={setFocus} />
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Total Magnification" value={`${res.totalMagnification}×`} />
          <ReadoutBox label="Field of View" value={res.fieldOfViewMm} unit="mm" />
          <ReadoutBox label="Focus Sharpness" value={`${Math.max(0, 100 - Math.abs(focus - 50) * 2)}%`} />
          <ReadoutBox label="Specimen" value={specimen} />
        </>
      }
    />
  );
}
