import type { Question } from './mathgen';

type RWSeed = Omit<Question, 'id' | 'subject' | 'desmosTrick'>;

const RW_BANK: RWSeed[] = [
  // ---- Words in Context ----
  {
    topic: 'Words in Context', difficulty: 'Easy',
    prompt: 'The curator’s arrangement of the paintings was not arbitrary; each canvas was placed to ______ a conversation between neighboring artists.',
    choices: ['provoke', 'procrastinate', 'assemble', 'collapse'],
    answerIndex: 0,
    explanation: '“Not arbitrary” signals deliberate placement meant to spark dialogue. “Provoke a conversation” is the idiomatic, purposeful choice.',
  },
  {
    topic: 'Words in Context', difficulty: 'Medium',
    prompt: 'Although the botanist’s claims were initially met with skepticism, her rigorous field data eventually ______ even her harshest critics.',
    choices: ['mollified', 'exacerbated', 'duplicated', 'omitted'],
    answerIndex: 0,
    explanation: 'Solid evidence should calm critics, so a positive, soothing verb is needed. “Mollified” means soothed or appeased.',
  },
  {
    topic: 'Words in Context', difficulty: 'Medium',
    prompt: 'The novel’s opening chapter is deceptively simple; beneath its plain surface lie ______ themes that only become clear in the final pages.',
    choices: ['latent', 'obvious', 'decorative', 'improvised'],
    answerIndex: 0,
    explanation: '“Deceptively simple” and “only become clear later” point to hidden themes. “Latent” means present but not yet visible.',
  },
  {
    topic: 'Words in Context', difficulty: 'Hard',
    prompt: 'Far from being a ______ detail, the marginal note in the manuscript proved central to dating the entire document.',
    choices: ['peripheral', 'pivotal', 'prominent', 'profound'],
    answerIndex: 0,
    explanation: '“Far from being” sets up a contrast with “central.” “Peripheral” is the direct opposite of central, completing the contrast.',
  },
  // ---- Transitions ----
  {
    topic: 'Transitions', difficulty: 'Easy',
    prompt: 'Sea otters spend nearly all their life in water. ______, they are awkward and slow on land.',
    choices: ['Consequently', 'However', 'Meanwhile', 'For example'],
    answerIndex: 0,
    explanation: 'Living in water explains poor land movement — a cause-and-effect relationship. “Consequently” signals that result.',
  },
  {
    topic: 'Transitions', difficulty: 'Medium',
    prompt: 'The city promised to expand the bus network. ______, ridership has fallen every year since the fare increase.',
    choices: ['In contrast', 'Likewise', 'Accordingly', 'In addition'],
    answerIndex: 0,
    explanation: 'The promise (more service) clashes with falling ridership, so a contrast word is required. “In contrast” marks that opposition.',
  },
  {
    topic: 'Transitions', difficulty: 'Medium',
    prompt: 'Ant colonies can contain millions of individuals. ______, a single colony of leafcutter ants may craft an underground fungus garden larger than a tennis court.',
    choices: ['For instance', 'Nevertheless', 'In other words', 'Therefore'],
    answerIndex: 0,
    explanation: 'The second sentence gives a specific example of the colony size claim. “For instance” introduces that illustration.',
  },
  {
    topic: 'Transitions', difficulty: 'Hard',
    prompt: 'Some deserts receive almost no rainfall for years. ______, coastal deserts like the Atacama are watered by dense fogs that drift inland each morning.',
    choices: ['Even so', 'As a result', 'By the same token', 'Similarly'],
    answerIndex: 0,
    explanation: 'The fog watering stands against the “no rainfall” statement, so a concession word fits. “Even so” concedes the first claim while introducing the exception.',
  },
  // ---- Rhetorical Synthesis ----
  {
    topic: 'Rhetorical Synthesis', difficulty: 'Medium',
    prompt: 'While researching a topic, a student has taken the following notes:\n\n• The Silk Road linked China with the Mediterranean from roughly 130 BCE.\n• Merchants traded silk, spices, and glass along the route.\n• Caravanserais (roadside inns) were spaced about a day’s travel apart.\n\nThe student wants to explain why caravanserais mattered to Silk Road trade. Which choice most effectively uses information from the notes to accomplish this goal?',
    choices: [
      'Caravanserais, spaced about a day apart, gave traveling merchants a safe place to rest, making long-distance trade along the Silk Road practical.',
      'The Silk Road was a trade route that connected China with the Mediterranean.',
      'Merchants traded many goods, including silk and spices.',
      'Caravanserais were a type of roadside inn used in many places.',
    ],
    answerIndex: 0,
    explanation: 'The goal is the why: only this choice links the inn spacing to merchants’ safety and the practicality of long trade.',
  },
  {
    topic: 'Rhetorical Synthesis', difficulty: 'Medium',
    prompt: 'While researching a topic, a student has taken the following notes:\n\n• Coral polyps build skeletons of calcium carbonate.\n• Reefs form over thousands of years as skeletons stack.\n• Warmer water causes polyps to expel the algae they feed on.\n\nThe student wants to describe how coral reefs grow. Which choice most effectively uses information from the notes?',
    choices: [
      'Reefs grow as coral polyps’ calcium carbonate skeletons slowly stack up over thousands of years.',
      'Warm water makes polyps expel their algae.',
      'Coral polyps are tiny animals.',
      'Reefs are important to ocean life.',
    ],
    answerIndex: 0,
    explanation: 'The goal is growth, so the answer must combine skeletons and slow stacking; the other notes cover bleaching or irrelevant facts.',
  },
  {
    topic: 'Rhetorical Synthesis', difficulty: 'Hard',
    prompt: 'While researching a topic, a student has taken the following notes:\n\n• The Antikythera mechanism was recovered from a shipwreck in 1901.\n• X-ray imaging revealed at least 30 meshing bronze gears.\n• The device predicted eclipses and tracked the positions of planets.\n\nThe student wants to emphasize the sophistication of the mechanism. Which choice best accomplishes this goal?',
    choices: [
      'The Antikythera mechanism’s network of at least 30 meshing bronze gears could predict eclipses and track planets, revealing remarkable sophistication for its era.',
      'The mechanism was found in 1901 in a shipwreck.',
      'X-ray imaging is a useful research tool for archaeologists.',
      'Ancient Greeks built many kinds of devices.',
    ],
    answerIndex: 0,
    explanation: 'Sophistication is best shown by naming the complex gear system and its advanced functions together in one claim.',
  },
  // ---- Central Ideas ----
  {
    topic: 'Central Ideas', difficulty: 'Medium',
    prompt: 'For decades, scientists assumed the deep sea was nearly lifeless. Then baited cameras on the ocean floor recorded hundreds of scavengers arriving within hours. Later surveys identified dozens of species entirely new to science thriving near hydrothermal vents. The deep sea, it turns out, rivals rainforests in biological novelty.\n\nWhich choice best states the main idea of the text?',
    choices: [
      'Deep-sea exploration has overturned the belief that the ocean floor is nearly lifeless, revealing rich and unfamiliar life.',
      'Hydrothermal vents are the most productive ecosystems on Earth.',
      'Cameras are the best tool for studying the deep ocean.',
      'Rainforests and the deep sea contain the same species.',
    ],
    answerIndex: 0,
    explanation: 'The passage moves from a disproven assumption to evidence of abundant, new life — choice A captures that reversal and its evidence.',
  },
  {
    topic: 'Central Ideas', difficulty: 'Medium',
    prompt: 'Many people assume multitasking saves time, but research on “task switching” suggests otherwise. Each switch between tasks imposes a small mental toll, and these tolls accumulate quickly. In one study, subjects who alternated between assignments took up to 40 percent longer than subjects who focused on one task at a time.\n\nWhich choice best states the main idea of the text?',
    choices: [
      'Switching between tasks carries a hidden time cost that can make multitasking slower than focusing.',
      'Focused workers are always more intelligent than multitaskers.',
      'Task switching is impossible for most people.',
      'The study proved multitasking improves accuracy.',
    ],
    answerIndex: 0,
    explanation: 'The text’s claim is about the accumulating cost of switching, supported by the 40 percent figure; the distractors overreach or contradict.',
  },
  {
    topic: 'Central Ideas', difficulty: 'Hard',
    prompt: 'Urban ecologists once treated city parks as decorative afterthoughts. New research reframes them as infrastructure: tree canopy measurably lowers summer temperatures, absorbs storm runoff, and correlates with lower rates of respiratory illness. Some cities now budget for trees the way they budget for bridges.\n\nWhich choice best states the main idea?',
    choices: [
      'Parks provide measurable services — cooling, drainage, and health benefits — that justify treating them as essential infrastructure.',
      'Trees are more important than roads in every city.',
      'Cities should stop building bridges.',
      'Parks are decorative afterthoughts.',
    ],
    answerIndex: 0,
    explanation: 'The passage lists concrete benefits and the budgeting conclusion, which choice A synthesizes; the rest are extremes or reversals.',
  },
  // ---- Boundaries (grammar) ----
  {
    topic: 'Boundaries (Grammar)', difficulty: 'Easy',
    prompt: 'Choose the grammatically correct version:\nThe astronomer ______ the new telescope to observe a distant quasar.',
    choices: ['used', 'used, along with her team', 'was used to', 'using'],
    answerIndex: 0,
    explanation: 'The sentence needs a simple past-tense main verb, “used.” The other choices create fragments or faulty predication.',
  },
  {
    topic: 'Boundaries (Grammar)', difficulty: 'Medium',
    prompt: 'Which choice best maintains a complete and correct sentence boundary?\nThe choir rehearsed every morning, ______ the performance was not until Sunday.',
    choices: ['but', 'therefore', 'plus', 'and yet despite that'],
    answerIndex: 0,
    explanation: 'Two independent clauses joined by a comma need a coordinating conjunction like “but.” “Therefore” is an adverb and would create a run-on.',
  },
  {
    topic: 'Boundaries (Grammar)', difficulty: 'Medium',
    prompt: 'Choose the version with correct punctuation:\nThe archaeologist’s findings — ______ — were published last spring.',
    choices: ['sketches, pottery shards, and soil samples', 'sketches pottery shards and soil samples', 'sketches, pottery shards and, soil samples', 'sketches pottery, shards, and soil samples'],
    answerIndex: 0,
    explanation: 'Items in a series need consistent commas between them, and the em dashes already set off the list cleanly in choice A.',
  },
  {
    topic: 'Boundaries (Grammar)', difficulty: 'Hard',
    prompt: 'Which choice correctly uses a colon or dash for the sentence boundary?\nThe murmuration of starlings performed one final maneuver, ______ before settling to roost.',
    choices: ['a swift collapse into shape', 'it was; swift', 'swift: collapsing', 'collapsing; swift'],
    answerIndex: 0,
    explanation: 'The clause already has a subject and verb; it needs an appositive phrase (“a swift collapse into shape”) to finish the thought without creating a fragment.',
  },
];

export function getRWQuestions(): Question[] {
  return RW_BANK.map((q, i) => ({ ...q, id: `rw-${i}`, subject: 'R&W' as const }));
}

export function filterRW(topics: string[], difficulty: 'All' | 'Easy' | 'Medium' | 'Hard'): Question[] {
  return getRWQuestions().filter(
    (q) => (difficulty === 'All' || q.difficulty === difficulty) && (topics.length === 0 || topics.includes(q.topic))
  );
}
