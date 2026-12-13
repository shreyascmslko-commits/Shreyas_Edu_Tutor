// Deterministic Computer Science, Logic Gates, Number Bases & Restricted Educational Python Engine

export type LogicGateType = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

export interface LogicGateInfo {
  type: LogicGateType;
  expression: string;
  description: string;
  unary: boolean;
}

export const LOGIC_GATES: Record<LogicGateType, LogicGateInfo> = {
  AND: { type: 'AND', expression: 'Y = A · B', description: 'Output is 1 only when BOTH inputs are 1.', unary: false },
  OR: { type: 'OR', expression: 'Y = A + B', description: 'Output is 1 when AT LEAST ONE input is 1.', unary: false },
  NOT: { type: 'NOT', expression: 'Y = Ā', description: 'Inverts input A (0 becomes 1, 1 becomes 0).', unary: true },
  NAND: { type: 'NAND', expression: 'Y = (A · B)̄', description: 'Universal gate: inverted AND. Output is 0 only when both inputs are 1.', unary: false },
  NOR: { type: 'NOR', expression: 'Y = (A + B)̄', description: 'Universal gate: inverted OR. Output is 1 only when both inputs are 0.', unary: false },
  XOR: { type: 'XOR', expression: 'Y = A ⊕ B', description: 'Exclusive OR: output is 1 when inputs differ.', unary: false },
  XNOR: { type: 'XNOR', expression: 'Y = (A ⊕ B)̄', description: 'Equivalence gate: output is 1 when inputs are equal.', unary: false },
};

export function evaluateLogicGate(type: LogicGateType, a: 0 | 1, b: 0 | 1): 0 | 1 {
  switch (type) {
    case 'AND': return a === 1 && b === 1 ? 1 : 0;
    case 'OR': return a === 1 || b === 1 ? 1 : 0;
    case 'NOT': return a === 1 ? 0 : 1;
    case 'NAND': return a === 1 && b === 1 ? 0 : 1;
    case 'NOR': return a === 0 && b === 0 ? 1 : 0;
    case 'XOR': return a !== b ? 1 : 0;
    case 'XNOR': return a === b ? 1 : 0;
  }
}

export interface NumberBaseResult {
  decimal: number;
  binary: string;
  octal: string;
  hexadecimal: string;
  binarySteps: Array<{ dividend: number; quotient: number; remainder: number }>;
  bitWeights: Array<{ bit: string; power: number; value: number }>;
}

export function convertNumberBase(decimalInput: number): NumberBaseResult {
  const n = Math.max(0, Math.min(65535, Math.floor(decimalInput)));
  const binary = n.toString(2);
  const octal = n.toString(8);
  const hexadecimal = n.toString(16).toUpperCase();

  const binarySteps: NumberBaseResult['binarySteps'] = [];
  if (n === 0) {
    binarySteps.push({ dividend: 0, quotient: 0, remainder: 0 });
  } else {
    let cur = n;
    while (cur > 0) {
      binarySteps.push({ dividend: cur, quotient: Math.floor(cur / 2), remainder: cur % 2 });
      cur = Math.floor(cur / 2);
    }
  }

  const bitWeights = binary.split('').map((bit, index) => {
    const power = binary.length - 1 - index;
    return { bit, power, value: bit === '1' ? Math.pow(2, power) : 0 };
  });

  return { decimal: n, binary, octal, hexadecimal, binarySteps, bitWeights };
}

export interface ArduinoSimulationState {
  distanceCm: number;
  temperatureC: number;
  lightLux: number;
  distanceThresholdCm: number;
  tempThresholdC: number;
  lightThresholdLux: number;
}

export interface ArduinoSimulationOutput {
  obstacleLedOn: boolean;
  buzzerOn: boolean;
  coolingFanPwm: number; // 0..255
  streetLightOn: boolean;
  servoAngleDeg: number;
  serialLog: string[];
}

export function evaluateArduinoLogic(state: ArduinoSimulationState): ArduinoSimulationOutput {
  const obstacleLedOn = state.distanceCm < state.distanceThresholdCm;
  const buzzerOn = state.distanceCm < Math.max(5, state.distanceThresholdCm * 0.5);
  const coolingFanPwm = state.temperatureC > state.tempThresholdC
    ? Math.min(255, Math.round(((state.temperatureC - state.tempThresholdC) / 15) * 255))
    : 0;
  const streetLightOn = state.lightLux < state.lightThresholdLux;
  const servoAngleDeg = obstacleLedOn ? 90 : 0;

  const serialLog = [
    `HC-SR04 Ultrasonic: ${state.distanceCm} cm -> ${obstacleLedOn ? 'OBSTACLE DETECTED (LED HIGH, Servo 90°)' : 'PATH CLEAR (Servo 0°)'}`,
    `DHT11 Temp: ${state.temperatureC}°C -> Fan PWM: ${coolingFanPwm}/255`,
    `LDR Light: ${state.lightLux} lux -> Auto Lamp: ${streetLightOn ? 'ON' : 'OFF'}`,
  ];

  return {
    obstacleLedOn,
    buzzerOn,
    coolingFanPwm,
    streetLightOn,
    servoAngleDeg,
    serialLog,
  };
}

// Safe Restricted Educational Python Interpreter (100% client-side, NO eval/Function, bounded execution)
export interface PythonRunResult {
  output: string[];
  variables: Record<string, string | number | boolean | number[]>;
  error: string | null;
  stepsExecuted: number;
}

function tokenizeArithmetic(expr: string): string[] {
  const tokens: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = quote;
      i++;
      while (i < expr.length && expr[i] !== quote) {
        str += expr[i++];
      }
      if (i < expr.length) str += expr[i++];
      tokens.push(str);
      continue;
    }
    const twoChar = expr.slice(i, i + 2);
    if (['==', '!=', '<=', '>=', '//', '**'].includes(twoChar)) {
      tokens.push(twoChar);
      i += 2;
      continue;
    }
    if ('+-*/%()<>[]{},'.includes(ch)) {
      tokens.push(ch);
      i++;
      continue;
    }
    let word = '';
    while (i < expr.length && /[A-Za-z0-9_.]/.test(expr[i])) {
      word += expr[i++];
    }
    if (word) {
      tokens.push(word);
    } else {
      throw new Error(`Unexpected character '${ch}'`);
    }
  }
  return tokens;
}

function evaluateSimpleExpr(
  rawExpr: string,
  env: Record<string, string | number | boolean | number[]>
): string | number | boolean | number[] {
  const expr = rawExpr.trim();
  if (!expr) return '';

  // String literal
  if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
    return expr.slice(1, -1);
  }

  // List literal of numbers
  if (expr.startsWith('[') && expr.endsWith(']')) {
    const inner = expr.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((part) => Number(evaluateSimpleExpr(part, env)));
  }

  // Built-in functions: len, sum, max, min, abs, round
  const fnMatch = expr.match(/^(len|sum|max|min|abs|round)\((.+)\)$/);
  if (fnMatch) {
    const fn = fnMatch[1];
    const arg = evaluateSimpleExpr(fnMatch[2], env);
    if (fn === 'len') {
      if (Array.isArray(arg) || typeof arg === 'string') return arg.length;
      throw new Error('len() expects a list or string');
    }
    if (fn === 'abs') return Math.abs(Number(arg));
    if (fn === 'round') return Math.round(Number(arg));
    if (Array.isArray(arg)) {
      if (fn === 'sum') return arg.reduce((a, b) => a + b, 0);
      if (fn === 'max') return Math.max(...arg);
      if (fn === 'min') return Math.min(...arg);
    }
    throw new Error(`${fn}() expects a numeric list`);
  }

  // Boolean / Comparison operators
  for (const op of ['==', '!=', '<=', '>=', '<', '>']) {
    const idx = expr.indexOf(op);
    if (idx > 0) {
      const left = evaluateSimpleExpr(expr.slice(0, idx), env);
      const right = evaluateSimpleExpr(expr.slice(idx + op.length), env);
      switch (op) {
        case '==': return left === right;
        case '!=': return left !== right;
        case '<=': return Number(left) <= Number(right);
        case '>=': return Number(left) >= Number(right);
        case '<': return Number(left) < Number(right);
        case '>': return Number(left) > Number(right);
      }
    }
  }

  // Recursive descent arithmetic parser
  const tokens = tokenizeArithmetic(expr);
  let pos = 0;

  function parseAddSub(): number | string {
    let left = parseMulDiv();
    while (pos < tokens.length && (tokens[pos] === '+' || tokens[pos] === '-')) {
      const op = tokens[pos++];
      const right = parseMulDiv();
      if (op === '+') {
        if (typeof left === 'string' || typeof right === 'string') {
          left = String(left) + String(right);
        } else {
          left = Number(left) + Number(right);
        }
      } else {
        left = Number(left) - Number(right);
      }
    }
    return left;
  }

  function parseMulDiv(): number | string {
    let left = parsePower();
    while (pos < tokens.length && ['*', '/', '//', '%'].includes(tokens[pos])) {
      const op = tokens[pos++];
      const right = parsePower();
      const l = Number(left);
      const r = Number(right);
      if ((op === '/' || op === '//' || op === '%') && r === 0) {
        throw new Error('ZeroDivisionError: division by zero');
      }
      if (op === '*') left = l * r;
      else if (op === '/') left = l / r;
      else if (op === '//') left = Math.floor(l / r);
      else left = l % r;
    }
    return left;
  }

  function parsePower(): number | string {
    let left = parsePrimary();
    while (pos < tokens.length && tokens[pos] === '**') {
      pos++;
      const right = parsePrimary();
      left = Math.pow(Number(left), Number(right));
    }
    return left;
  }

  function parsePrimary(): number | string {
    const tok = tokens[pos++];
    if (tok === undefined) throw new Error('Incomplete expression');
    if (tok === '-') {
      return -Number(parsePrimary());
    }
    if (tok === '(') {
      const val = parseAddSub();
      if (tokens[pos] !== ')') throw new Error('Missing closing parenthesis');
      pos++;
      return val;
    }
    if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
      return tok.slice(1, -1);
    }
    if (/^\d+(\.\d+)?$/.test(tok)) {
      return Number(tok);
    }
    if (tok === 'True') return 1;
    if (tok === 'False') return 0;
    if (tok in env) {
      const val = env[tok];
      if (Array.isArray(val)) return JSON.stringify(val);
      if (typeof val === 'boolean') return val ? 1 : 0;
      return val;
    }
    throw new Error(`NameError: '${tok}' is not defined`);
  }

  return parseAddSub();
}

function splitPrintArgs(inner: string): string[] {
  const args: string[] = [];
  let current = '';
  let inQuote: string | null = null;
  let depth = 0;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (inQuote) {
      current += ch;
      if (ch === inQuote) inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
      current += ch;
    } else if (ch === '(' || ch === '[') {
      depth++;
      current += ch;
    } else if (ch === ')' || ch === ']') {
      depth--;
      current += ch;
    } else if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

export function runRestrictedPython(code: string): PythonRunResult {
  const lines = code.split('\n');
  const env: Record<string, string | number | boolean | number[]> = {};
  const output: string[] = [];
  let stepsExecuted = 0;
  const MAX_STEPS = 400;

  function execBlock(blockLines: Array<{ indent: number; text: string; lineNo: number }>) {
    let i = 0;
    while (i < blockLines.length) {
      if (++stepsExecuted > MAX_STEPS) {
        throw new Error('Execution limit reached (400 steps). Check for infinite loops.');
      }
      const { indent, text, lineNo } = blockLines[i];
      const trimmed = text.trim();
      if (!trimmed || trimmed.startsWith('#')) {
        i++;
        continue;
      }

      // for var in range(...)
      const forMatch = trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\((.+)\):$/);
      if (forMatch) {
        const varName = forMatch[1];
        const rangeArgs = splitPrintArgs(forMatch[2]).map((a) => Number(evaluateSimpleExpr(a, env)));
        let start = 0;
        let stop = 0;
        let step = 1;
        if (rangeArgs.length === 1) {
          stop = rangeArgs[0];
        } else if (rangeArgs.length === 2) {
          [start, stop] = rangeArgs;
        } else if (rangeArgs.length === 3) {
          [start, stop, step] = rangeArgs;
        } else {
          throw new Error(`Line ${lineNo}: range() takes 1 to 3 arguments`);
        }
        if (step === 0) throw new Error(`Line ${lineNo}: range() step cannot be 0`);

        const body: Array<{ indent: number; text: string; lineNo: number }> = [];
        let j = i + 1;
        while (j < blockLines.length && blockLines[j].indent > indent) {
          body.push(blockLines[j]);
          j++;
        }

        for (let val = start; step > 0 ? val < stop : val > stop; val += step) {
          env[varName] = val;
          execBlock(body);
        }
        i = j;
        continue;
      }

      // if / else
      const ifMatch = trimmed.match(/^if\s+(.+):$/);
      if (ifMatch) {
        const cond = Boolean(evaluateSimpleExpr(ifMatch[1], env));
        const ifBody: Array<{ indent: number; text: string; lineNo: number }> = [];
        const elseBody: Array<{ indent: number; text: string; lineNo: number }> = [];
        let j = i + 1;
        while (j < blockLines.length && blockLines[j].indent > indent) {
          ifBody.push(blockLines[j]);
          j++;
        }
        if (j < blockLines.length && blockLines[j].indent === indent && blockLines[j].text.trim() === 'else:') {
          j++;
          while (j < blockLines.length && blockLines[j].indent > indent) {
            elseBody.push(blockLines[j]);
            j++;
          }
        }
        if (cond) execBlock(ifBody);
        else execBlock(elseBody);
        i = j;
        continue;
      }

      // print(...)
      const printMatch = trimmed.match(/^print\((.*)\)$/);
      if (printMatch) {
        const args = splitPrintArgs(printMatch[1]);
        const rendered = args
          .map((a) => {
            const v = evaluateSimpleExpr(a, env);
            return Array.isArray(v) ? `[${v.join(', ')}]` : String(v);
          })
          .join(' ');
        output.push(rendered);
        i++;
        continue;
      }

      // Assignment: x = expr or x += expr
      const augMatch = trimmed.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=)\s*(.+)$/);
      if (augMatch) {
        const [, name, op, rhs] = augMatch;
        const cur = Number(env[name] ?? 0);
        const val = Number(evaluateSimpleExpr(rhs, env));
        env[name] = op === '+=' ? cur + val : op === '-=' ? cur - val : cur * val;
        i++;
        continue;
      }

      const assignMatch = trimmed.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch) {
        const [, name, rhs] = assignMatch;
        env[name] = evaluateSimpleExpr(rhs, env);
        i++;
        continue;
      }

      throw new Error(`Line ${lineNo}: Unsupported statement '${trimmed}' in restricted educational interpreter.`);
    }
  }

  try {
    const parsed = lines
      .map((line, idx) => ({
        indent: line.search(/\S|$/),
        text: line,
        lineNo: idx + 1,
      }))
      .filter((l) => l.text.trim().length > 0 && !l.text.trim().startsWith('#'));

    execBlock(parsed);
    return { output, variables: env, error: null, stepsExecuted };
  } catch (err) {
    return {
      output,
      variables: env,
      error: err instanceof Error ? err.message : 'Execution error',
      stepsExecuted,
    };
  }
}
