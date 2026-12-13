import React, { useState } from 'react';
import { Play, Plus, Trash2 } from 'lucide-react';
import {
  convertNumberBase,
  evaluateArduinoLogic,
  evaluateLogicGate,
  LOGIC_GATES,
  LogicGateType,
  runRestrictedPython,
} from '../../engines/csRoboticsEngine';
import { LabFrame, LabeledSlider, ReadoutBox } from './LabFrame';

export function CsRoboticsLabRenderer({ labId }: { labId: string }) {
  switch (labId) {
    case 'cs-python':
      return <PythonPlaygroundLab />;
    case 'cs-flowchart':
      return <FlowchartBuilderLab />;
    case 'cs-logic':
      return <LogicGatesLab />;
    case 'cs-binary':
      return <BinaryExplorerLab />;
    case 'cs-arduino':
      return <ArduinoEsp32Lab />;
    default:
      return <PythonPlaygroundLab />;
  }
}

const PYTHON_TEMPLATES = [
  {
    name: 'Sum of Even Numbers',
    code: '# Sum even numbers from 2 to 10\ntotal = 0\nfor n in range(2, 11, 2):\n    total += n\n    print("Added:", n, "Running total:", total)\nprint("Final Sum:", total)',
  },
  {
    name: 'Ohm’s Law Calculator',
    code: '# Compute current I = V / R\nvoltage = 12\nresistance = 4\ncurrent = voltage / resistance\npower = voltage * current\nprint("Current (A):", current)\nprint("Power (W):", power)',
  },
  {
    name: 'Sensor Threshold Check',
    code: 'distance_cm = 18\nif distance_cm < 25:\n    print("Obstacle ahead! Slow down robot.")\nelse:\n    print("Path is clear.")',
  },
  {
    name: 'List Statistics',
    code: 'marks = [84, 91, 78, 95, 88]\nprint("Subjects:", len(marks))\nprint("Total:", sum(marks))\nprint("Average:", sum(marks) / len(marks))\nprint("Highest:", max(marks))',
  },
];

function PythonPlaygroundLab() {
  const [code, setCode] = useState(PYTHON_TEMPLATES[0].code);
  const [result, setResult] = useState(() => runRestrictedPython(PYTHON_TEMPLATES[0].code));

  const execute = (source: string = code) => {
    setResult(runRestrictedPython(source));
  };

  return (
    <LabFrame
      title="Restricted Educational Python Playground"
      discipline="Computer Science · Python"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Write and trace deterministic Python variables, arithmetic, conditionals, for-loops, and list helpers.',
        'Inspect live variable memory states after execution inside a 100% browser-sandboxed educational interpreter.',
      ]}
      theory="This restricted client-side educational interpreter safely parses variables, arithmetic, if/else branches, for-in-range loops, and print() without executing arbitrary server code or unsafe eval()."
      formula="Variables + Control Flow (if / for) → Deterministic Output"
      apparatus={['Safe Client-Side Educational Interpreter', 'Console Output', 'Live Variable Inspector']}
      guidedSteps={[
        'Run the default "Sum of Even Numbers" script and inspect the console trace.',
        'Modify range(2, 11, 2) to range(1, 10, 2) and click Run Code to sum odd numbers instead.',
      ]}
      predictionPrompt="How many times does `for i in range(1, 5):` execute its loop body?"
      predictionOptions={['4 times (i = 1, 2, 3, 4)', '5 times (i = 1, 2, 3, 4, 5)', '3 times']}
      predictionAnswerIndex={0}
      predictionFeedback="Python’s range(start, stop) stops strictly before `stop`, iterating 1, 2, 3, 4."
      observationText={
        result.error
          ? `Syntax/Runtime notice: ${result.error}`
          : `Executed cleanly in ${result.stepsExecuted} deterministic steps producing ${result.output.length} console line(s).`
      }
      conclusionText="Tracing variable updates line-by-line is the fastest way to debug algorithmic logic."
      challenge={{
        question: 'In Python, what does `17 // 5` evaluate to?',
        options: ['3 (floor integer division)', '3.4', '2', '85'],
        correctIndex: 0,
        explanation: '// performs floor division (17 ÷ 5 = 3 remainder 2), while % gives the remainder 2.',
      }}
      onReset={() => {
        setCode(PYTHON_TEMPLATES[0].code);
        execute(PYTHON_TEMPLATES[0].code);
      }}
      stage={
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-500">Restricted Client-Side Python Sandbox (400-step safety guard)</span>
            <button
              type="button"
              onClick={() => execute(code)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <Play className="w-3.5 h-3.5" /> Run Code
            </button>
          </div>
          <textarea
            aria-label="Python code editor"
            rows={8}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="w-full p-4 font-mono text-xs sm:text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-950 text-sky-200 leading-relaxed"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <p className="text-[11px] font-mono text-emerald-400">Console Output</p>
              {result.error ? (
                <p className="font-mono text-xs text-rose-400">{result.error}</p>
              ) : result.output.length === 0 ? (
                <p className="font-mono text-xs text-slate-500">(No print output)</p>
              ) : (
                <pre className="font-mono text-xs text-slate-100 whitespace-pre-wrap">{result.output.join('\n')}</pre>
              )}
            </div>
            <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5">
              <p className="text-[11px] font-mono text-sky-400">Variable Memory Inspector</p>
              <div className="space-y-1">
                {Object.entries(result.variables).length === 0 ? (
                  <p className="font-mono text-xs text-slate-500">(No variables defined)</p>
                ) : (
                  Object.entries(result.variables).map(([k, v]) => (
                    <div key={k} className="flex justify-between font-mono text-xs text-slate-200">
                      <span className="text-amber-300">{k}</span>
                      <span>{Array.isArray(v) ? `[${v.join(', ')}]` : String(v)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-3">
          <p className="text-xs font-medium text-slate-700 dark:text-slate-300">Guided Starter Exercises</p>
          <div className="space-y-1.5">
            {PYTHON_TEMPLATES.map((tpl) => (
              <button
                key={tpl.name}
                type="button"
                onClick={() => {
                  setCode(tpl.code);
                  execute(tpl.code);
                }}
                className="w-full text-left px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 hover:border-sky-500 text-slate-700 dark:text-slate-300"
              >
                {tpl.name}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Supported: assignments (`=`, `+=`, `-=`), arithmetic (`+ - * / // % **`), lists, `len()`, `sum()`, `max()`, `min()`, `if/else`, `for ... in range(...)`, and `print()`.
          </p>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Status" value={result.error ? 'Error' : 'Success'} />
          <ReadoutBox label="Steps Executed" value={result.stepsExecuted} />
          <ReadoutBox label="Output Lines" value={result.output.length} />
          <ReadoutBox label="Variables" value={Object.keys(result.variables).length} />
        </>
      }
    />
  );
}

interface FlowNode {
  id: string;
  kind: 'Start' | 'Input' | 'Process' | 'Decision' | 'Output' | 'End';
  label: string;
}

const DEFAULT_FLOW: FlowNode[] = [
  { id: 'f1', kind: 'Start', label: 'Start Algorithm' },
  { id: 'f2', kind: 'Input', label: 'Read temperature_C' },
  { id: 'f3', kind: 'Decision', label: 'Is temperature_C > 28?' },
  { id: 'f4', kind: 'Process', label: 'Set Cooling Fan = ON' },
  { id: 'f5', kind: 'Output', label: 'Display Fan Status' },
  { id: 'f6', kind: 'End', label: 'Stop' },
];

function FlowchartBuilderLab() {
  const [nodes, setNodes] = useState<FlowNode[]>(DEFAULT_FLOW);
  const [newKind, setNewKind] = useState<FlowNode['kind']>('Process');
  const [newLabel, setNewLabel] = useState('');
  const [testInput, setTestInput] = useState(32);
  const [activeStep, setActiveStep] = useState<number>(-1);

  const hasStart = nodes[0]?.kind === 'Start';
  const hasEnd = nodes[nodes.length - 1]?.kind === 'End';
  const isValid = hasStart && hasEnd && nodes.length >= 3;

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    const item: FlowNode = { id: `fn-${Date.now()}`, kind: newKind, label: newLabel.trim() };
    setNodes((prev) => {
      const idx = prev.length > 0 && prev[prev.length - 1].kind === 'End' ? prev.length - 1 : prev.length;
      const next = [...prev];
      next.splice(idx, 0, item);
      return next;
    });
    setNewLabel('');
  };

  const stepSimulate = () => {
    setActiveStep((prev) => (prev + 1 >= nodes.length ? 0 : prev + 1));
  };

  return (
    <LabFrame
      title="Interactive Flowchart Builder & Step Simulator"
      discipline="Computer Science · Algorithms"
      level="Class 9 ICSE"
      objectives={[
        'Assemble valid flowcharts using standard Oval (Start/End), Parallelogram (Input/Output), Rectangle (Process), and Diamond (Decision) blocks.',
        'Validate Start→End path connectivity and step through simulated execution.',
      ]}
      theory="Flowcharts visualise control flow before coding so logical gaps and missing exit paths are caught early."
      formula="Start (Oval) → Input → Process / Decision → Output → End"
      apparatus={['Block Composer', 'Path Validator', 'Step-Through Tracer']}
      guidedSteps={[
        'Click "Step Execution" repeatedly to trace how each flowchart node activates in order.',
        'Add a new Process or Output block and verify the Start-to-End validator remains green.',
      ]}
      predictionPrompt="Which standard geometric shape represents a Decision (Yes/No branch) in a flowchart?"
      predictionOptions={['Diamond', 'Oval', 'Rectangle']}
      predictionAnswerIndex={0}
      predictionFeedback="Diamonds denote conditional branching (True/False), while rectangles represent processing steps."
      observationText={
        isValid
          ? `Valid Start → End flowchart with ${nodes.length} connected blocks. Test input = ${testInput}°C (${testInput > 28 ? 'Decision TRUE branch active' : 'Decision FALSE branch active'}).`
          : 'Validation Warning: A valid flowchart must begin with a Start block and terminate with an End block.'
      }
      conclusionText="Standardised flowchart shapes let any engineer or student read algorithmic logic independent of programming language."
      challenge={{
        question: 'Which flowchart symbol is used for reading user input or printing output?',
        options: ['Parallelogram', 'Diamond', 'Circle', 'Triangle'],
        correctIndex: 0,
        explanation: 'Parallelograms represent Input/Output operations in ISO flowchart standards.',
      }}
      onReset={() => {
        setNodes(DEFAULT_FLOW);
        setActiveStep(-1);
        setTestInput(32);
      }}
      stage={
        <div className="space-y-3 py-2 flex flex-col items-center">
          {nodes.map((node, i) => {
            const isActive = i === activeStep;
            const shapeStyle =
              node.kind === 'Start' || node.kind === 'End'
                ? 'rounded-full'
                : node.kind === 'Decision'
                  ? 'rounded-xl border-amber-500/60'
                  : node.kind === 'Input' || node.kind === 'Output'
                    ? '-skew-x-6 rounded-md border-violet-500/60'
                    : 'rounded-md border-sky-500/60';
            return (
              <React.Fragment key={node.id}>
                <div
                  className={`w-full max-w-sm px-4 py-2.5 border-2 flex items-center justify-between gap-2 transition-colors ${shapeStyle} ${
                    isActive
                      ? 'bg-sky-500/20 border-sky-400 text-slate-950 dark:text-white'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className={node.kind === 'Input' || node.kind === 'Output' ? 'skew-x-6' : ''}>
                    <span className="text-[10px] font-mono text-slate-500 block">{node.kind}</span>
                    <span className="text-xs sm:text-sm font-medium">{node.label}</span>
                  </div>
                  {node.kind !== 'Start' && node.kind !== 'End' && (
                    <button
                      type="button"
                      aria-label="Remove block"
                      onClick={() => setNodes((prev) => prev.filter((n) => n.id !== node.id))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                {i < nodes.length - 1 && <span className="text-slate-400 text-xs" aria-hidden="true">↓</span>}
              </React.Fragment>
            );
          })}
        </div>
      }
      controls={
        <div className="space-y-4">
          <button
            type="button"
            onClick={stepSimulate}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white"
          >
            <Play className="w-3.5 h-3.5" /> Step Execution ({activeStep < 0 ? 'Start' : `Step ${activeStep + 1}/${nodes.length}`})
          </button>
          <LabeledSlider id="fl-in" label="Simulated Input Temp" value={testInput} unit="°C" min={15} max={45} onChange={setTestInput} />
          <form onSubmit={addBlock} className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Insert New Block</p>
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as FlowNode['kind'])}
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            >
              <option value="Input">Input (Parallelogram)</option>
              <option value="Process">Process (Rectangle)</option>
              <option value="Decision">Decision (Diamond)</option>
              <option value="Output">Output (Parallelogram)</option>
            </select>
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              placeholder="Step description..."
              className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
            <button type="submit" className="w-full inline-flex items-center justify-center gap-1 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:border-sky-500">
              <Plus className="w-3.5 h-3.5" /> Add Block
            </button>
          </form>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Path Validity" value={isValid ? 'Valid' : 'Incomplete'} />
          <ReadoutBox label="Total Blocks" value={nodes.length} />
          <ReadoutBox label="Active Step" value={activeStep >= 0 ? `#${activeStep + 1}` : 'Idle'} />
          <ReadoutBox label="Condition" value={testInput > 28 ? 'TRUE' : 'FALSE'} />
        </>
      }
    />
  );
}

function LogicGatesLab() {
  const [gate, setGate] = useState<LogicGateType>('XOR');
  const [inA, setInA] = useState<0 | 1>(1);
  const [inB, setInB] = useState<0 | 1>(0);

  const info = LOGIC_GATES[gate];
  const out = evaluateLogicGate(gate, inA, inB);
  const rows: Array<[0 | 1, 0 | 1]> = info.unary ? [[0, 0], [1, 0]] : [[0, 0], [0, 1], [1, 0], [1, 1]];

  return (
    <LabFrame
      title="Digital Logic Gates & Truth Tables Lab"
      discipline="Computer Science · Digital Electronics"
      level="Class 9 & 10 ICSE"
      objectives={[
        'Verify Boolean outputs for AND, OR, NOT, NAND, NOR, XOR, and XNOR gates.',
        'Connect live binary voltage states (0 = LOW, 1 = HIGH) to complete truth tables.',
      ]}
      theory="Digital processors perform all arithmetic and memory operations by combining millions of transistor logic gates operating on binary 0 and 1 states."
      formula={info.expression}
      apparatus={['Interactive Binary Input Switches', 'IEEE Gate Symbol', 'Live Truth Table']}
      guidedSteps={[
        'Select XOR and test all 4 input combinations—notice output is 1 only when A and B differ (used in binary half-adders!).',
        'Switch to NAND and verify it produces the exact opposite of AND.',
      ]}
      predictionPrompt="For a 2-input NOR gate, which input pair gives an output of 1?"
      predictionOptions={['A = 0 and B = 0 only', 'A = 1 and B = 1 only', 'Any pair with at least one 1']}
      predictionAnswerIndex={0}
      predictionFeedback="NOR is inverted OR: since OR outputs 0 only when both inputs are 0, NOR outputs 1 strictly for (0, 0)."
      observationText={`${gate} Gate (${info.expression}): ${info.description} Current state → Input A = ${inA}${info.unary ? '' : `, Input B = ${inB}`} ⇒ Output Y = ${out}.`}
      conclusionText="Boolean algebra turns logical rules into physical electronic circuits—and NAND/NOR universal gates can construct any logic function."
      challenge={{
        question: 'What is the output of an XNOR gate when A = 1 and B = 1?',
        options: ['1', '0', '2', 'Undefined'],
        correctIndex: 0,
        explanation: 'XNOR (equivalence) outputs 1 whenever both inputs are identical (0,0 or 1,1).',
      }}
      onReset={() => {
        setGate('XOR');
        setInA(1);
        setInB(0);
      }}
      stage={
        <div className="space-y-5">
          <svg viewBox="0 0 460 175" className="w-full h-auto" role="img" aria-label={`${gate} logic gate diagram`}>
            {/* Input wires */}
            <line x1="55" y1={info.unary ? 88 : 60} x2="175" y2={info.unary ? 88 : 60} stroke={inA ? '#10b981' : '#64748b'} strokeWidth="4" />
            <text x="20" y={info.unary ? 92 : 64} fill={inA ? '#10b981' : '#94a3b8'} fontSize="13" fontFamily="monospace">A={inA}</text>
            {!info.unary && (
              <>
                <line x1="55" y1="115" x2="175" y2="115" stroke={inB ? '#10b981' : '#64748b'} strokeWidth="4" />
                <text x="20" y="119" fill={inB ? '#10b981' : '#94a3b8'} fontSize="13" fontFamily="monospace">B={inB}</text>
              </>
            )}
            {/* Gate block */}
            <rect x="175" y="42" width="110" height="92" rx="16" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
            <text x="230" y="85" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="bold" fontFamily="monospace">{gate}</text>
            <text x="230" y="106" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">{info.expression}</text>
            {/* Output wire & LED */}
            <line x1="285" y1="88" x2="380" y2="88" stroke={out ? '#facc15' : '#64748b'} strokeWidth="4" />
            <circle cx="400" cy="88" r="18" fill={out ? '#facc15' : '#1e293b'} stroke={out ? '#fef08a' : '#64748b'} strokeWidth="3" />
            <text x="400" y="93" textAnchor="middle" fill={out ? '#0f172a' : '#94a3b8'} fontSize="14" fontWeight="bold" fontFamily="monospace">
              {out}
            </text>
          </svg>

          {/* Truth Table */}
          <table className="w-full text-center font-mono text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2">Input A</th>
                {!info.unary && <th className="py-2">Input B</th>}
                <th className="py-2">Output Y ({gate})</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([aVal, bVal]) => {
                const rowOut = evaluateLogicGate(gate, aVal, bVal);
                const activeRow = aVal === inA && (info.unary || bVal === inB);
                return (
                  <tr
                    key={`${aVal}-${bVal}`}
                    className={`border-b border-slate-100 dark:border-slate-900 ${
                      activeRow ? 'bg-sky-500/15 font-bold text-sky-600 dark:text-sky-300' : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <td className="py-2">{aVal}</td>
                    {!info.unary && <td className="py-2">{bVal}</td>}
                    <td className="py-2">{rowOut}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      }
      controls={
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5">
            {(Object.keys(LOGIC_GATES) as LogicGateType[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGate(g)}
                className={`py-1.5 text-xs font-mono font-semibold rounded-md border ${gate === g ? 'border-sky-500 bg-sky-600 text-white' : 'border-slate-200 dark:border-slate-800'}`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setInA((v) => (v === 1 ? 0 : 1))}
              className={`w-full py-2.5 text-xs font-mono font-semibold rounded-lg ${inA ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'}`}
            >
              Toggle Input A → Currently {inA} ({inA ? 'HIGH' : 'LOW'})
            </button>
            {!info.unary && (
              <button
                type="button"
                onClick={() => setInB((v) => (v === 1 ? 0 : 1))}
                className={`w-full py-2.5 text-xs font-mono font-semibold rounded-lg ${inB ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'}`}
              >
                Toggle Input B → Currently {inB} ({inB ? 'HIGH' : 'LOW'})
              </button>
            )}
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Active Gate" value={gate} />
          <ReadoutBox label="Boolean Rule" value={info.expression} />
          <ReadoutBox label="Output Y" value={out} unit={out ? 'HIGH' : 'LOW'} />
          <ReadoutBox label="Universal?" value={gate === 'NAND' || gate === 'NOR' ? 'Yes' : 'No'} />
        </>
      }
    />
  );
}

function BinaryExplorerLab() {
  const [decimal, setDecimal] = useState(42);
  const res = convertNumberBase(decimal);

  const toggleBit = (power: number) => {
    setDecimal((prev) => prev ^ (1 << power));
  };

  return (
    <LabFrame
      title="Binary, Decimal & Hexadecimal Explorer"
      discipline="Computer Science · Number Systems"
      level="Class 9 ICSE"
      objectives={[
        'Convert decimal integers to base-2 (Binary), base-8 (Octal), and base-16 (Hexadecimal).',
        'Verify positional powers of 2 by toggling individual 8-bit switches.',
      ]}
      theory="Computers represent all numbers in base-2 using bit weights 128, 64, 32, 16, 8, 4, 2, 1. Hexadecimal packs 4 bits cleanly into a single digit (0–9, A–F)."
      formula="Decimal = Σ (bit_i × 2^i)"
      apparatus={['8-Bit Interactive Switch Bank', 'Successive Division-by-2 Stepper']}
      guidedSteps={[
        'Inspect decimal 42 = 32 + 8 + 2 = 101010₂ = 2A₁₆.',
        'Click the 8 bit switches below to construct decimal 255 (11111111₂ = FF₁₆).',
      ]}
      predictionPrompt="What is the hexadecimal equivalent of decimal 255 (binary 11111111)?"
      predictionOptions={['FF', '100', 'FE']}
      predictionAnswerIndex={0}
      predictionFeedback="Each 4-bit nibble 1111 equals 15 = F in hexadecimal, so 1111 1111₂ = FF₁₆."
      observationText={`Decimal ${res.decimal} = Binary ${res.binary}₂ = Octal ${res.octal}₈ = Hexadecimal 0x${res.hexadecimal}. Read successive division remainders bottom-to-top to obtain binary.`}
      conclusionText="Base conversion simply regroups the exact same quantity into powers of 2, 8, 10, or 16."
      challenge={{
        question: 'Convert binary 10110₂ into decimal:',
        options: ['22', '18', '26', '14'],
        correctIndex: 0,
        explanation: '1×16 + 0×8 + 1×4 + 1×2 + 0×1 = 16 + 4 + 2 = 22.',
      }}
      onReset={() => setDecimal(42)}
      stage={
        <div className="space-y-5 py-2">
          <div>
            <p className="text-xs font-mono text-slate-500 mb-2">Interactive 8-Bit Positional Switch Bank (Click any bit to flip)</p>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {[7, 6, 5, 4, 3, 2, 1, 0].map((power) => {
                const isOn = ((decimal >> power) & 1) === 1;
                return (
                  <button
                    key={power}
                    type="button"
                    onClick={() => toggleBit(power)}
                    className={`p-2.5 rounded-lg border text-center transition-colors ${
                      isOn
                        ? 'border-sky-500 bg-sky-600 text-white'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-500'
                    }`}
                  >
                    <p className="text-[10px] font-mono opacity-80">2^{power}</p>
                    <p className="font-mono text-lg font-bold">{isOn ? '1' : '0'}</p>
                    <p className="text-[10px] font-mono opacity-80">{Math.pow(2, power)}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-100 dark:bg-slate-900 space-y-1.5">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Successive Division by 2 (Read Remainders Bottom → Top)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-xs">
              {res.binarySteps.map((s, idx) => (
                <div key={idx} className="px-2.5 py-1.5 rounded bg-white dark:bg-[#0D1322] border border-slate-200 dark:border-slate-800">
                  {s.dividend} ÷ 2 = {s.quotient} <span className="text-sky-600 dark:text-sky-400 font-bold">R {s.remainder}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      controls={
        <div className="space-y-4">
          <LabeledSlider id="bin-dec" label="Decimal Value (0–255)" value={decimal} unit="₁₀" min={0} max={255} onChange={setDecimal} />
          <div className="flex flex-wrap gap-1.5">
            {[10, 42, 128, 173, 255].map((n) => (
              <button key={n} type="button" onClick={() => setDecimal(n)} className="px-2.5 py-1 text-xs font-mono rounded border border-slate-200 dark:border-slate-800 hover:border-sky-500">
                {n}
              </button>
            ))}
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Decimal (Base 10)" value={res.decimal} />
          <ReadoutBox label="Binary (Base 2)" value={res.binary} />
          <ReadoutBox label="Hexadecimal (Base 16)" value={`0x${res.hexadecimal}`} />
          <ReadoutBox label="Octal (Base 8)" value={res.octal} />
        </>
      }
    />
  );
}

function ArduinoEsp32Lab() {
  const [distanceCm, setDistanceCm] = useState(22);
  const [tempC, setTempC] = useState(31);
  const [lux, setLux] = useState(240);
  const [distThresh, setDistThresh] = useState(30);
  const [tempThresh, setTempThresh] = useState(28);
  const [luxThresh, setLuxThresh] = useState(300);

  const out = evaluateArduinoLogic({
    distanceCm,
    temperatureC: tempC,
    lightLux: lux,
    distanceThresholdCm: distThresh,
    tempThresholdC: tempThresh,
    lightThresholdLux: luxThresh,
  });

  return (
    <LabFrame
      title="Arduino & ESP32 Virtual Sensor Logic Lab"
      discipline="Robotics & Embedded Systems"
      level="Class 9 & 10 ICSE + Maker Track"
      objectives={[
        'Design Sense → Think → Act microcontroller logic with HC-SR04 ultrasonic, DHT11 temp, and LDR light sensors.',
        'Understand PWM actuator output and safe low-voltage (3.3 V–5 V) prototyping practices.',
      ]}
      theory="Microcontrollers continuously poll sensor pins inside loop(), compare values against thresholds, and drive digital/PWM output pins. Note: This is a pure virtual educational simulation—no physical USB hardware is connected."
      formula="Ultrasonic d = (0.0343 cm/µs × echo_us) / 2"
      apparatus={['Virtual ESP32 (3.3 V)', 'HC-SR04 Ultrasonic', 'DHT11 Sensor', 'LDR + 220 Ω LED + Servo']}
      guidedSteps={[
        'Move the virtual obstacle closer than 30 cm to trigger the Red Alert LED and rotate the Servo to 90°.',
        'Raise ambient temperature above 28°C and watch the Cooling Fan PWM ramp smoothly from 0 to 255.',
      ]}
      predictionPrompt="Why must a 220 Ω–330 Ω resistor be placed in series with an LED on an Arduino/ESP32 GPIO pin?"
      predictionOptions={['To limit current and protect both the LED and GPIO pin', 'To increase battery voltage', 'To convert DC into AC']}
      predictionAnswerIndex={0}
      predictionFeedback="Without a series resistor, excess current can burn out the LED and damage the microcontroller output pin."
      observationText={`Virtual ESP32 Serial Monitor: ${out.serialLog.join(' | ')}`}
      conclusionText="Safe robotics starts by testing thresholds and actuator states in simulation before wiring a physical 3.3 V/5 V breadboard."
      challenge={{
        question: 'An HC-SR04 ultrasonic sensor measures a round-trip echo time of 2000 µs. Roughly how far away is the obstacle?',
        options: ['34.3 cm', '68.6 cm', '17.1 cm', '100 cm'],
        correctIndex: 0,
        explanation: 'd = (0.0343 cm/µs × 2000 µs) / 2 = 68.6 / 2 = 34.3 cm.',
      }}
      onReset={() => {
        setDistanceCm(22);
        setTempC(31);
        setLux(240);
        setDistThresh(30);
        setTempThresh(28);
        setLuxThresh(300);
      }}
      stage={
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className={`p-3.5 rounded-lg border text-center ${out.obstacleLedOn ? 'border-rose-500 bg-rose-500/15' : 'border-slate-200 dark:border-slate-800'}`}>
              <p className="text-[11px] text-slate-400">Obstacle LED (GPIO 2)</p>
              <p className={`font-mono text-sm font-bold mt-1 ${out.obstacleLedOn ? 'text-rose-500' : 'text-slate-500'}`}>
                {out.obstacleLedOn ? 'HIGH (ON)' : 'LOW (OFF)'}
              </p>
            </div>
            <div className={`p-3.5 rounded-lg border text-center ${out.servoAngleDeg > 0 ? 'border-sky-500 bg-sky-500/15' : 'border-slate-200 dark:border-slate-800'}`}>
              <p className="text-[11px] text-slate-400">Servo Gate (GPIO 13)</p>
              <p className="font-mono text-sm font-bold text-sky-500 mt-1">{out.servoAngleDeg}°</p>
            </div>
            <div className={`p-3.5 rounded-lg border text-center ${out.coolingFanPwm > 0 ? 'border-emerald-500 bg-emerald-500/15' : 'border-slate-200 dark:border-slate-800'}`}>
              <p className="text-[11px] text-slate-400">Cooling Fan PWM</p>
              <p className="font-mono text-sm font-bold text-emerald-500 mt-1">{out.coolingFanPwm} / 255</p>
            </div>
            <div className={`p-3.5 rounded-lg border text-center ${out.streetLightOn ? 'border-amber-500 bg-amber-500/15' : 'border-slate-200 dark:border-slate-800'}`}>
              <p className="text-[11px] text-slate-400">Auto Street Lamp</p>
              <p className={`font-mono text-sm font-bold mt-1 ${out.streetLightOn ? 'text-amber-500' : 'text-slate-500'}`}>
                {out.streetLightOn ? 'ON (Dark)' : 'OFF (Bright)'}
              </p>
            </div>
          </div>

          {/* Generated Educational Firmware */}
          <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
            <p className="text-[11px] font-mono text-sky-400">Simulated ESP32 / Arduino Loop Logic (Educational Reference Only)</p>
            <pre className="font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">{`void loop() {
  if (distanceCm < ${distThresh}) { digitalWrite(LED_PIN, HIGH); servo.write(90); }
  else { digitalWrite(LED_PIN, LOW); servo.write(0); }

  int fanPwm = (tempC > ${tempThresh}) ? map(tempC, ${tempThresh}, ${tempThresh + 15}, 0, 255) : 0;
  analogWrite(FAN_PIN, constrain(fanPwm, 0, 255));

  digitalWrite(LAMP_PIN, (lightLux < ${luxThresh}) ? HIGH : LOW);
}`}</pre>
          </div>
        </div>
      }
      controls={
        <div className="space-y-3.5">
          <LabeledSlider id="ard-d" label="HC-SR04 Obstacle Distance" value={distanceCm} unit="cm" min={5} max={100} onChange={setDistanceCm} />
          <LabeledSlider id="ard-t" label="DHT11 Ambient Temp" value={tempC} unit="°C" min={15} max={45} onChange={setTempC} />
          <LabeledSlider id="ard-l" label="LDR Ambient Light" value={lux} unit="lux" min={20} max={800} step={20} onChange={setLux} />
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Controller Thresholds</p>
            <LabeledSlider id="ard-dt" label="Alert Distance Cutoff" value={distThresh} unit="cm" min={10} max={60} onChange={setDistThresh} />
            <LabeledSlider id="ard-tt" label="Fan Activation Temp" value={tempThresh} unit="°C" min={20} max={36} onChange={setTempThresh} />
            <LabeledSlider id="ard-lt" label="Auto-Lamp Darkness Cutoff" value={luxThresh} unit="lux" min={100} max={600} step={20} onChange={setLuxThresh} />
          </div>
        </div>
      }
      readouts={
        <>
          <ReadoutBox label="Obstacle Alert" value={out.obstacleLedOn ? 'Triggered' : 'Clear'} />
          <ReadoutBox label="Servo Position" value={out.servoAngleDeg} unit="°" />
          <ReadoutBox label="Fan Duty Cycle" value={`${Math.round((out.coolingFanPwm / 255) * 100)}%`} />
          <ReadoutBox label="Hardware Mode" value="Virtual Sim" />
        </>
      }
    />
  );
}
