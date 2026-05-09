import { getCurrentStreakDays, getTodayXp } from '../../utils/xp.js';
import { calculateLearningInsights } from './learningEngine.js';

export function buildDailyMissions(progress = {}, profile = {}, modules = [], now = new Date()) {
  const insights = calculateLearningInsights(progress, modules, now);
  const todayXp = getTodayXp(progress, now.toISOString().slice(0, 10));
  const dailyXpTarget = Math.max(60, Math.round((Number(profile.dailyGoalMinutes || 30) / 30) * 90));
  const answeredToday = (progress.quizHistory || []).filter((item) => (item.answeredAt || '').slice(0, 10) === now.toISOString().slice(0, 10)).length;
  return [
    { id: 'daily-xp', title: 'Tages-XP sammeln', current: todayXp, target: dailyXpTarget, unit: 'XP', completed: todayXp >= dailyXpTarget },
    { id: 'daily-questions', title: 'Fragen beantworten', current: answeredToday, target: 12, unit: 'Fragen', completed: answeredToday >= 12 },
    { id: 'daily-review', title: 'Wiederholungen erledigen', current: Math.max(0, Math.min(6, 6 - insights.dueQuestions)), target: 6, unit: 'Reviews', completed: insights.dueQuestions === 0 },
  ];
}

export function buildAchievements(progress = {}, modules = []) {
  const insights = calculateLearningInsights(progress, modules);
  const streak = getCurrentStreakDays(progress.streakDays || []);
  const examBest = Math.max(0, ...(progress.examHistory || []).map((item) => Number(item.percent || 0)));
  const items = [
    { id: 'first-100-xp', title: 'Erste 100 XP', description: 'Die ersten echten Lernpunkte gesammelt.', unlocked: Number(progress.xp || 0) >= 100 },
    { id: 'streak-3', title: '3 Tage Serie', description: 'Drei Tage hintereinander gelernt.', unlocked: streak >= 3 },
    { id: 'mastery-10', title: '10 Fragen sicher', description: 'Zehn Fragen auf sicher/gemeistert gebracht.', unlocked: insights.masteredQuestions >= 10 },
    { id: 'exam-pass', title: 'Prüfung bestanden', description: 'Eine Simulation mit mindestens 70 % abgeschlossen.', unlocked: examBest >= 70 },
    { id: 'module-finisher', title: 'Modul-Finisher', description: 'Drei Module abgeschlossen.', unlocked: (progress.completedModules || []).length >= 3 },
  ];
  return items;
}

export function getMissionPercent(mission) {
  return Math.min(100, Math.round((Number(mission.current || 0) / Math.max(1, Number(mission.target || 1))) * 100));
}
