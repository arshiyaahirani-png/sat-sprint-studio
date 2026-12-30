import { getRWQuestions } from './rwbank';

export interface AppSatItem {
  topic: string;
  question: string;
  choices: string[];
  answer: string;
  explanation: string;
}

const STOP_WORDS = new Set([
  'about', 'after', 'again', 'along', 'also', 'among', 'and', 'are', 'been', 'before',
  'being', 'between', 'both', 'but', 'can', 'could', 'does', 'each', 'from', 'have',
  'into', 'just', 'more', 'most', 'much', 'must', 'only', 'other', 'over', 'same',
  'should', 'some', 'such', 'than', 'that', 'their', 'them', 'then', 'there', 'these',
  'they', 'this', 'those', 'through', 'under', 'very', 'were', 'what', 'when', 'where',
  'which', 'while', 'will', 'with', 'would', 'your',
]);

const APP_QUESTION_BANK: AppSatItem[] = getRWQuestions().map((question) => ({
  topic: question.topic,
  question: question.prompt,
  choices: question.choices,
  answer: question.choices[question.answerIndex] ?? '',
  explanation: question.explanation,
}));

function normalized(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function meaningfulTokens(value: string): Set<string> {
  return new Set(
    normalized(value)
      .split(/\s+/)
      .filter((token) => token.length > 2 && !STOP_WORDS.has(token)),
  );
}

export function findAppQuestion(query: string): AppSatItem | null {
  const search = normalized(query);
  if (!search) return null;

  let best: { item: AppSatItem; coverage: number; overlap: number } | null = null;
  for (const item of APP_QUESTION_BANK) {
    const prompt = normalized(item.question);
    const promptTokens = meaningfulTokens(item.question);
    const queryTokens = meaningfulTokens(query);
    if (
      search.includes(prompt) ||
      (queryTokens.size >= 5 && prompt.includes(search))
    ) {
      return item;
    }
    if (promptTokens.size < 5 || queryTokens.size < 5) continue;

    let overlap = 0;
    for (const token of promptTokens) if (queryTokens.has(token)) overlap += 1;
    const coverage = overlap / promptTokens.size;
    if (coverage >= 0.8 && (!best || coverage > best.coverage)) {
      best = { item, coverage, overlap };
    }
  }

  return best && best.overlap >= 5 ? best.item : null;
}
