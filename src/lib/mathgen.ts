import type { SatTopic } from './plan';

export interface Question {
  id: string;
  subject: 'Math' | 'R&W';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  desmosTrick?: string;
}

const ri = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = <T,>(arr: T[]): T => arr[ri(0, arr.length - 1)]!;
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = ri(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
};

function buildChoices(correct: number, distractors: number[]): { choices: string[]; answerIndex: number } {
  const set = new Set<string>([String(correct)]);
  for (const d of distractors) {
    if (set.size >= 4) break;
    set.add(String(d));
  }
  let guard = 0;
  while (set.size < 4 && guard++ < 50) set.add(String(correct + ri(-12, 12)));
  const choices = shuffle([...set]);
  return { choices, answerIndex: choices.indexOf(String(correct)) };
}

type Gen = (difficulty: 'Easy' | 'Medium' | 'Hard') => Question;

// ---- Linear equations: solve ax + b = c ----
const genLinear: Gen = (difficulty) => {
  const a = ri(2, difficulty === 'Easy' ? 6 : 12);
  const b = ri(-9, 9);
  const x = ri(-8, 9);
  const c = a * x + b;
  const showB = b === 0 ? '' : ` ${b > 0 ? '+ ' + b : '− ' + Math.abs(b)}`;
  const distractors = [x + 1, x - 1, -x, x + ri(2, 5)];
  const { choices, answerIndex } = buildChoices(x, distractors);
  return {
    id: '',
    subject: 'Math',
    topic: 'Linear Equations',
    difficulty,
    prompt: `If ${a}x${showB} = ${c}, what is the value of x?`,
    choices,
    answerIndex,
    explanation: `${b >= 0 ? 'Subtract' : 'Add'} ${Math.abs(b)} on both sides: ${a}x = ${c - b}.\nDivide by ${a} to get x = ${x}.`,
    desmosTrick: 'Type the left side minus the right side, or solve with a table of y-values.',
  };
};

// ---- Systems of equations ----
const genSystems: Gen = (difficulty) => {
  const x = ri(-5, 6);
  const y = ri(-5, 6);
  const a = ri(1, 4);
  const b = ri(1, 4);
  let coefficient = ri(1, 3);
  // Determinant a*b - coefficient must be nonzero for a unique solution.
  while (a * b === coefficient) coefficient = ri(1, 3);
  const c1 = a * x + y * coefficient;
  const c2 = b * y + x;
  const { choices, answerIndex } = buildChoices(x, [y, x + y, x - 1]);
  return {
    id: '',
    subject: 'Math',
    topic: 'Systems of Equations',
    difficulty,
    prompt: `In the system below, what is the value of x?\n${a}x + ${coefficient}y = ${c1}\nx + ${b}y = ${c2}\n(One ordered pair (x, y) satisfies both equations.)`,
    choices,
    answerIndex,
    explanation: `Multiply the second equation so the y-coefficients match, subtract to eliminate y, then solve the one-variable equation for x = ${x}. Back-substitute to check the pair.`,
    desmosTrick: 'Graph both equations and click the intersection point — Desmos prints (x, y) exactly.',
  };
};

// ---- Quadratics: vertex ----
const genQuadratic: Gen = (difficulty) => {
  const h = ri(-6, 6);
  const k = ri(-8, 8);
  const a = pick([-2, -1, 1, 2, 3]);
  const { choices, answerIndex } = buildChoices(k, [a * h * h + k, -k, k + a]);
  return {
    id: '',
    subject: 'Math',
    topic: 'Quadratics & Vertex',
    difficulty,
    prompt: `The function f is defined by f(x) = ${a === 1 ? '' : a}(x ${h >= 0 ? '− ' + h : '+ ' + Math.abs(h)})² ${k >= 0 ? '+ ' + k : '− ' + Math.abs(k)}. What is the y-coordinate of the vertex of the graph of y = f(x) in the xy-plane?`,
    choices,
    answerIndex,
    explanation: `Vertex form a(x − h)² + k puts the vertex at (h, k). Here h = ${h} and k = ${k}, so the y-coordinate is ${k}.`,
    desmosTrick: 'Type the function, then tap the highlighted vertex point to read its coordinates.',
  };
};

// ---- Ratios & percents ----
const genRatio: Gen = (difficulty) => {
  const total = pick([40, 60, 80, 120, 200, 300]);
  const pct = pick([15, 20, 25, 30, 35, 40, 60, 65, 75, 80]);
  const part = Math.round((total * pct) / 100);
  const { choices, answerIndex } = buildChoices(pct, [100 - pct, pct + 10, pct - 5]);
  return {
    id: '',
    subject: 'Math',
    topic: 'Ratios & Percents',
    difficulty,
    prompt: `A survey of ${total} students found that ${part} of them walk to school. What percent of the students surveyed walk to school?`,
    choices,
    answerIndex,
    explanation: `Percent = part ÷ whole × 100 = ${part} ÷ ${total} × 100 = ${pct}%.`,
    desmosTrick: `Type ${part}/${total} and Desmos shows both the decimal and a fraction conversion — multiply by 100 for percent.`,
  };
};

// ---- Circles & geometry ----
const genCircle: Gen = (difficulty) => {
  const r = ri(3, 14);
  const useArea = difficulty !== 'Easy';
  const correct = useArea ? Math.PI * r * r : 2 * Math.PI * r;
  const fmt = (n: number) => `${n}\\pi`;
  const { choices, answerIndex } = buildChoices(
    useArea ? r * r : 2 * r,
    [useArea ? 2 * r : r * r, useArea ? r : 4 * r, useArea ? r * r + r : r + 1]
  );
  return {
    id: '',
    subject: 'Math',
    topic: 'Circles & Geometry',
    difficulty,
    prompt: `A circle in the xy-plane has its center at the origin and a radius of ${r}. What is the ${useArea ? 'area' : 'circumference'} of the circle?`,
    choices: choices.map((c) => (c.endsWith('\\pi') ? c : `${c}π`)).map((c) => c.replace('\\pi', '')),
    answerIndex,
    explanation: useArea
      ? `Area = πr² = π(${r})² = ${r * r}π.`
      : `Circumference = 2πr = 2π(${r}) = ${2 * r}π.`,
    desmosTrick: 'Desmos knows π: type the formula directly, or type the answer as a multiple of π to compare.',
  };
};

const MATH_GENS: Record<string, Gen> = {
  'Linear Equations': genLinear,
  'Systems of Equations': genSystems,
  'Quadratics & Vertex': genQuadratic,
  'Ratios & Percents': genRatio,
  'Circles & Geometry': genCircle,
};

export function generateMathQuestion(topic: string, difficulty: 'Easy' | 'Medium' | 'Hard'): Question {
  const gen = MATH_GENS[topic] ?? genLinear;
  return { ...gen(difficulty), id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` };
}

export { fmt as formatPi };
function fmt(n: number) { return `${n}π`; }
