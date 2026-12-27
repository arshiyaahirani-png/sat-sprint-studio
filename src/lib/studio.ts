import type { Profile, ProgressState } from './storage';
export const DOMAINS = ['Algebra', 'Advanced Math', 'Problem-Solving & Data', 'Geometry & Trig', 'Craft & Structure', 'Information & Ideas', 'Standard English Conventions', 'Expression of Ideas'] as const;
export function tagMistake(question: string, notes = ''): {domain: string; strategy: string} {
  const text = `${question} ${notes}`.toLowerCase();
  const rules: [string, RegExp][] = [
    ['Standard English Conventions', /punctuation|comma|semicolon|grammar|boundar|verb tense|subject.verb/],
    ['Expression of Ideas', /transition|rhetorical|synthesis|student.*notes|however|therefore/],
    ['Craft & Structure', /word.*context|meaning|vocabulary|author.*purpose|tone|text structure/],
    ['Information & Ideas', /main idea|central idea|evidence|inference|passage|reading/],
    ['Geometry & Trig', /circle|radius|diameter|triangle|angle|volume|area|sine|cosine|geometry/],
    ['Problem-Solving & Data', /percent|ratio|probability|statistic|mean|median|data|regression|scatter/],
    ['Advanced Math', /quadratic|vertex|polynomial|exponent|parabola|x\s*\^\s*2|x²|nonlinear|radical/],
    ['Algebra', /linear|equation|system|slope|intercept|solve|\d\s*x/],
  ];
  const domain = rules.find(([, rule]) => rule.test(text))?.[0] ?? 'Information & Ideas';
  return { domain, strategy: ['Algebra', 'Advanced Math', 'Problem-Solving & Data'].includes(domain) ? 'Desmos-first' : 'Algebra-first' };
}
export function profileValid(p: Profile) {
  return p.name.trim().length > 0 && Number.isFinite(p.currentScore) && (p.currentScore === 0 || (p.currentScore >= 400 && p.currentScore <= 1600)) && p.targetScore >= 400 && p.targetScore <= 1600 && /^\d{4}-\d{2}-\d{2}$/.test(p.examDate) && p.dailyMinutes >= 5 && p.dailyMinutes <= 180;
}
export function sprintTasks(profile: Profile, progress: ProgressState) {
  const math = progress.mistakes.filter(m => !m.resolved && m.subject === 'Math').length + progress.taggedMistakes.filter(m => !m.resolved && DOMAINS.slice(0,4).includes(m.domain as typeof DOMAINS[number])).length;
  const rw = progress.mistakes.filter(m => !m.resolved && m.subject === 'R&W').length + progress.taggedMistakes.filter(m => !m.resolved && DOMAINS.slice(4).includes(m.domain as typeof DOMAINS[number])).length;
  const mathFirst = profile.weakestSection === 'Math' || (profile.weakestSection === 'Both Equally' && math >= rw);
  const tasks = [
    {id:'math', title:'Practice a Math question', detail:`${math} Math mistakes to revisit`, to:'/practice' as const, subject:'Math'},
    {id:'rw', title:'Practice Reading & Writing', detail:`${rw} Reading & Writing mistakes to revisit`, to:'/practice' as const, subject:'R&W'},
  ];
  if (!mathFirst) tasks.reverse();
  return [...tasks, ...(math + rw > 0 ? [{id:'review',title:'Revisit your mistake log',detail:`${math+rw} open mistakes · a chance to grow`,to:'/mistakes' as const,subject:''}] : []), {id:'shortcut',title:'Learn one Desmos shortcut',detail:'Build a little test-day speed',to:'/shortcuts' as const,subject:''}];
}
export function portfolioSnapshot(profile: Profile, progress: ProgressState) {
  const counts: Record<string,number> = {};
  for (const m of progress.taggedMistakes) counts[m.domain]=(counts[m.domain]??0)+1;
  for (const m of progress.mistakes) { const domain=tagMistake(m.topic+' '+m.question).domain; counts[domain]=(counts[domain]??0)+1; }
  return {name:profile.name || 'SAT learner',targetScore:profile.targetScore,examDate:profile.examDate,dailyMinutes:profile.dailyMinutes,questions:progress.sessions.reduce((n,s)=>n+s.total,0),completedSprints:progress.goals.filter(g=>g.completed).length,shortcuts:progress.shortcutChecks.length,tricks:progress.desmosChecks.length,topDomains:Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([domain,count])=>({domain,count}))};
}
export function localTutorReply(question: string) {
  const {domain,strategy}=tagMistake(question);
  return `Local study guide — this is not an AI-generated solution.\n\n1. Start by identifying what the question asks and the information given. This looks like ${domain}; review the suggested tag before relying on it.\n2. ${strategy==='Desmos-first' ? 'If it is a graphable Math problem, try entering the equation in Desmos and inspect intersections or the vertex. Compare that result with your algebra.' : 'For Math, write the relationship before calculating. For Reading & Writing, use the passage and eliminate choices that do not match its evidence or grammar.'}\n3. Check your result in the original question. If you are stuck after about a minute, flag it and come back. Paste the full question and answer choices when the AI tutor is available.`;
}
export function safeTutorEndpoint(value: string, origin: string) {
  if (!value.trim()) return null;
  try { const u=new URL(value,origin); return u.origin===origin && !u.username && !u.password ? u.pathname+u.search : null; } catch {return null;}
}
