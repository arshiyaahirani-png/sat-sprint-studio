import { NOTIF_KEY, store, todayStr } from './storage';

export type NotifCategoryId =
  | 'daily'
  | 'streak'
  | 'guilt'
  | 'persona'
  | 'social'
  | 'league'
  | 'winback';

export interface NotifCategory {
  id: NotifCategoryId;
  label: string;
  color: string;
  templates: string[];
}

export const NOTIF_CATEGORIES: NotifCategory[] = [
  {
    id: 'daily',
    label: 'Standard Daily Reminders',
    color: '#F9A8D4',
    templates: [
      "Hi! It's Sprinty. Time for your daily 30-min SAT Sprint.",
      'Take 3 minutes to be a learner! Knock out one quick {Topic} drill.',
      'Sprinty here… waiting to graph some {Topic} with you 🤗',
      'Got 3 minutes before class? Earn 20 XP and keep that streak alive.',
      'Ready for your daily SAT practice? 5-Min Sprint saves your day.',
      'Don\'t break your routine! Solve one {Topic} question today.',
      'Time to practice! Keep your Desmos reflexes sharp.',
    ],
  },
  {
    id: 'streak',
    label: 'Streak & Urgency Alerts',
    color: '#FDBA74',
    templates: [
      '🚨 Last chance! Practice by midnight to keep your {X}-day SAT streak going.',
      '🔥 Your {X}-day streak ends in 10 minutes. One Desmos check saves it.',
      '⏰ Only 1 hour left to save your {X}-day streak!',
      "Don't let your {X}-day streak slip away! Open Today's Mission.",
      'Your Streak Freeze saved you yesterday! Do one drill today.',
      '⚠️ Out of Streak Freezes! Finish 1 question to protect your {X}-day streak.',
    ],
  },
  {
    id: 'guilt',
    label: 'Guilt-Tripping & Passive-Aggressive',
    color: '#BAE6FD',
    templates: [
      'You made Sprinty sad.',
      'Every time you skip transitions & boundaries, you break a piece of my heart 💔',
      "I'm not mad… just disappointed you haven't touched your Mistake Log.",
      'Haven\'t seen you in 3 days. Did linear systems scare you? 😢',
      "I'm not above begging. Please do 3 questions.",
      'Skipping {Topic} again? Bold choice. 😨',
      "Looks like someone's ignoring their study plan...",
      'Are you ghosting SAT Sprint? 👻 Come back for a 5-min check.',
      "I've been waiting all day for you to open Desmos Lab...",
      'Is it something I said? Your practice queue misses you.',
    ],
  },
  {
    id: 'persona',
    label: 'Character / Persona Prompts',
    color: '#DDD6FE',
    templates: [
      'Coach Dry: "Hey. Did you practice today? Be a lot cooler if you did..."',
      'Coach Dry: "Whatever. Skip your plan. See if I care."',
      'Hype: "Hi! Sprinty says you\'re ignoring your streak 😔"',
      'Hype: "OMG! Don\'t lose your streak! Do a drill right now!"',
      'Grinder: "One quick regression problem is like a warmup for test day! 💪"',
      'Desmos Nerd: "A slider never forgets. Check your parameter."',
    ],
  },
  {
    id: 'social',
    label: 'Social & Friend Pressure',
    color: '#BBF7D0',
    templates: [
      "{Friend's Name} nudged you to finish Today's Mission!",
      "Don't let {Friend's Name} down! Keep your {X}-day Study Streak alive.",
      "{Friend's Name} just cleared their Mistake Log. Your turn!",
      "You and {Friend's Name} are 1 drill away from your Quest! Earn 20 XP.",
      "{Friend's Name} sent you an XP boost! Use it before it expires.",
      "{Friend's Name} just passed you on the SAT Sprint board!",
    ],
  },
  {
    id: 'league',
    label: 'Leagues & XP Rewards',
    color: '#FDE68A',
    templates: [
      '🏃 Last chance to promote! Earn XP in {Topic} now.',
      '⚠️ Danger zone! Finish a drill to stay in the {League Name} League.',
      'XP Happy Hour starts at 7:00 PM. +5 XP on every set until 8:00 PM.',
      '⚡ 2x XP boost active! Practice now for double points.',
      'Falling behind your exam-date plan! Do one set today.',
      "Only 2 quests left for this month's badge! Finish one now.",
    ],
  },
  {
    id: 'winback',
    label: 'Reverse Psychology / Win-Back',
    color: '#E9D5FF',
    templates: [
      "These reminders aren't working. We'll pause them for now.",
      'We miss you! Come back and see what\'s new in SAT Sprint.',
      "It's been a while! Jump back in with a 2-minute Mistake Log retry.",
    ],
  },
];

export type NotifPrefs = Record<NotifCategoryId, boolean>;

export const DEFAULT_NOTIF_PREFS: NotifPrefs = {
  daily: true,
  streak: true,
  guilt: true,
  persona: true,
  social: true,
  league: true,
  winback: true,
};

let prefsCache = { ...DEFAULT_NOTIF_PREFS };
export function loadNotifPrefs(): NotifPrefs { return prefsCache; }
export function saveNotifPrefs(prefs: NotifPrefs) { prefsCache = prefs; }

export interface TemplateContext {
  topic: string;
  streak: number;
  friendName: string;
  leagueName: string;
}

export function renderTemplate(tpl: string, ctx: TemplateContext): string {
  return tpl
    .split('{Topic}').join(ctx.topic)
    .split('{X}').join(String(ctx.streak))
    .split("{Friend's Name}").join(ctx.friendName)
    .split('{League Name}').join(ctx.leagueName);
}

export function getLeagueName(xp: number): string {
  if (xp >= 1200) return 'Amethyst';
  if (xp >= 600) return 'Periwinkle';
  if (xp >= 300) return 'Rose Quartz';
  return 'Lavender';
}

export function pickNotification(
  activeCats: NotifCategoryId[],
  ctx: TemplateContext
): { category: NotifCategory; text: string } | null {
  const cats = NOTIF_CATEGORIES.filter((c) => activeCats.includes(c.id));
  if (cats.length === 0) return null;
  const cat = cats[Math.floor(Math.random() * cats.length)];
  if (!cat) return null;
  const tpl = cat.templates[Math.floor(Math.random() * cat.templates.length)];
  if (!tpl) return null;
  return { category: cat, text: renderTemplate(tpl, ctx) };
}

export async function fireBrowserNotification(title: string, body: string): Promise<boolean> {
  if (!('Notification' in window)) return false;
  let perm = Notification.permission;
  if (perm === 'default') {
    try {
      perm = await Notification.requestPermission();
    } catch {
      return false;
    }
  }
  if (perm !== 'granted') return false;
  try {
    new Notification(title, { body, icon: '/favicon.png', badge: '/favicon.png' });
    return true;
  } catch {
    return false;
  }
}

let lastFired: string | null = null;
export function buildDailyCheck(): void {
  // Re-arm daily reminder while the tab is open: fires at reminderTime if not yet fired today.
  const profile = store.getProfile();
  const progress = store.getProgress();
  if (!progress.remindersEnabled) return;
  const last = lastFired;
  if (last === todayStr()) return;
  const now = new Date();
  const [h = 18, m = 0] = profile.reminderTime.split(':').map(Number);
  if (now.getHours() > h || (now.getHours() === h && now.getMinutes() >= m)) {
    const prefs = loadNotifPrefs();
    const active = NOTIF_CATEGORIES.filter((c) => prefs[c.id]).map((c) => c.id);
    const note = pickNotification(active, {
      topic: 'Linear Equations',
      streak: progress.streak,
      friendName: profile.friendName,
      leagueName: getLeagueName(progress.xp),
    });
    if (note) {
      fireBrowserNotification('SAT Sprint', note.text);
      lastFired = todayStr();
    }
  }
}
