export const LEVEL_CURVE = [
  0, 180, 420, 760, 1200, 1750, 2450, 3300, 4300, 5500,
  6900, 8500, 10300, 12300, 14500, 17000, 19800, 22900, 26300, 30000,
  34000, 38300, 42900, 47800, 53000,
];

export const DIFFICULTY_XP = {
  leicht: 8,
  mittel: 14,
  schwer: 22,
};

export const XP_EVENTS = {
  questionCorrect: 'questionCorrect',
  cardAgain: 'cardAgain',
  cardHard: 'cardHard',
  cardGood: 'cardGood',
  moduleCompleted: 'moduleCompleted',
  simulationCompleted: 'simulationCompleted',
};

export const XP_CONFIG = {
  dailySoftCap: 260,
  streakBonusEveryCorrectAnswer: 5,
  streakBonusXp: 4,
  dailyGoalBonusXp: 25,
  perfectModuleBonusXp: 40,
  cardReview: {
    again: 1,
    hard: 3,
    good: 6,
  },
};

export const RANKS = [
  { minLevel: 1, title: 'Einsteiger' },
  { minLevel: 4, title: 'Junior Makler' },
  { minLevel: 8, title: 'Immobilienberater' },
  { minLevel: 12, title: 'Investment Scout' },
  { minLevel: 16, title: 'Rhein-Main Experte' },
  { minLevel: 21, title: 'Top Performer' },
];

export function getLevelInfo(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  let level = 1;

  for (let i = 0; i < LEVEL_CURVE.length; i += 1) {
    if (safeXp >= LEVEL_CURVE[i]) level = i + 1;
  }

  const isMaxLevel = level >= LEVEL_CURVE.length;
  const currentBase = LEVEL_CURVE[level - 1] ?? 0;
  const nextBase = isMaxLevel ? currentBase : LEVEL_CURVE[level];
  const needed = Math.max(1, nextBase - currentBase);
  const current = isMaxLevel ? needed : Math.max(0, safeXp - currentBase);
  const percent = isMaxLevel ? 100 : Math.min(100, Math.round((current / needed) * 100));
  const rank = getRankForLevel(level);

  return {
    level,
    rank,
    current,
    needed,
    nextTotal: nextBase,
    totalXp: safeXp,
    xpToNextLevel: isMaxLevel ? 0 : Math.max(0, nextBase - safeXp),
    percent,
    isMaxLevel,
  };
}

export function getRankForLevel(level = 1) {
  const safeLevel = Math.max(1, Number(level) || 1);
  return RANKS.slice().reverse().find((rank) => safeLevel >= rank.minLevel)?.title || RANKS[0].title;
}

export function calculateQuestionXp({ difficulty = 'leicht', isCorrect, alreadyAnswered, correctStreak = 0 }) {
  if (!isCorrect || alreadyAnswered) return 0;
  const base = DIFFICULTY_XP[difficulty] || DIFFICULTY_XP.leicht;
  const streakBonus = correctStreak > 0 && correctStreak % XP_CONFIG.streakBonusEveryCorrectAnswer === 0
    ? XP_CONFIG.streakBonusXp
    : 0;
  return base + streakBonus;
}

export function calculateCardReviewXp(quality = 'good') {
  return XP_CONFIG.cardReview[quality] ?? XP_CONFIG.cardReview.good;
}

export function calculateModuleXp(module = {}, { alreadyCompleted = false, accuracy = null } = {}) {
  if (alreadyCompleted) return 0;
  const base = Number(module.xpReward) || 100;
  const perfectBonus = accuracy === 100 ? XP_CONFIG.perfectModuleBonusXp : 0;
  return base + perfectBonus;
}

export function calculateSimulationXp(score = 0, maxScore = 3, alreadyCompleted = false) {
  if (alreadyCompleted) return 0;
  const ratio = maxScore ? score / maxScore : 0;
  return ratio >= 0.9 ? 45 : ratio >= 0.6 ? 25 : 8;
}

export function getTodayXp(progress = {}, dateKey = new Date().toISOString().slice(0, 10)) {
  const history = Array.isArray(progress.xpHistory) ? progress.xpHistory : [];
  return history
    .filter((entry) => (entry.createdAt || '').slice(0, 10) === dateKey)
    .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);
}

export function applyXp(progress = {}, amount = 0, event = XP_EVENTS.questionCorrect, meta = {}) {
  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (!safeAmount) {
    return {
      nextProgress: progress,
      gain: 0,
      leveledUp: false,
      newLevel: getLevelInfo(progress.xp || 0).level,
      previousLevel: getLevelInfo(progress.xp || 0).level,
    };
  }

  const previousXp = Math.max(0, Number(progress.xp) || 0);
  const previousLevel = getLevelInfo(previousXp).level;
  const nextXp = previousXp + safeAmount;
  const nextLevelInfo = getLevelInfo(nextXp);
  const entry = {
    id: crypto.randomUUID?.() || `xp-${Date.now()}-${Math.random()}`,
    amount: safeAmount,
    event,
    meta,
    createdAt: new Date().toISOString(),
  };

  return {
    nextProgress: {
      ...progress,
      xp: nextXp,
      level: nextLevelInfo.level,
      xpHistory: [...(progress.xpHistory || []), entry].slice(-1000),
      milestones: buildMilestones(progress.milestones || [], previousLevel, nextLevelInfo.level, nextXp),
    },
    gain: safeAmount,
    previousLevel,
    newLevel: nextLevelInfo.level,
    leveledUp: nextLevelInfo.level > previousLevel,
  };
}

export function buildMilestones(existing = [], previousLevel = 1, newLevel = 1, totalXp = 0) {
  const milestones = Array.isArray(existing) ? [...existing] : [];
  if (newLevel <= previousLevel) return milestones;

  for (let level = previousLevel + 1; level <= newLevel; level += 1) {
    const id = `level-${level}`;
    if (!milestones.some((milestone) => milestone.id === id)) {
      milestones.push({
        id,
        type: 'levelUp',
        title: `Level ${level} erreicht`,
        description: `Du hast ${getRankForLevel(level)} freigeschaltet.`,
        level,
        totalXp,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return milestones.slice(-100);
}

export function getCurrentStreakDays(streakDays = []) {
  const uniqueDays = [...new Set(streakDays)].sort().reverse();
  if (!uniqueDays.length) return 0;

  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (;;) {
    const key = cursor.toISOString().slice(0, 10);
    if (!uniqueDays.includes(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}
