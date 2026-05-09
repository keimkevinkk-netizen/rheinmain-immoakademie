import { calculateLearningInsights } from '../domain/learning/learningEngine.js';
import { getCurrentStreakDays, getLevelInfo, getTodayXp } from '../utils/xp.js';

export function Stats({ progress, content }) {
  const history = progress?.quizHistory || [];
  const xpHistory = progress?.xpHistory || [];
  const byDay = Object.values(xpHistory.reduce((acc, item) => {
    const day = (item.createdAt || '').slice(5, 10);
    if (!day) return acc;
    acc[day] = acc[day] || { day, xp: 0 };
    acc[day].xp += Number(item.amount) || 0;
    return acc;
  }, {})).slice(-14);
  const insights = calculateLearningInsights(progress, content?.modules || []);
  const levelInfo = getLevelInfo(progress?.xp || 0);
  const todayXp = getTodayXp(progress || {});
  const currentStreak = getCurrentStreakDays(progress?.streakDays || []);
  const weak = Object.entries(progress?.weakTopics || {}).map(([id, value]) => ({ name: content?.modules?.find((module) => module.id === id)?.title || id, value })).sort((a, b) => b.value - a.value).slice(0, 8);

  return <section className="screen">
    <h1>Statistiken</h1>
    <div className="stats-grid"><Card label="Level" value={levelInfo.level} /><Card label="Rang" value={levelInfo.rank} /><Card label="Heute" value={`${todayXp} XP`} /><Card label="Streak" value={`${currentStreak} Tage`} /></div>
    <div className="stats-grid"><Card label="Erfolgsquote" value={`${insights.accuracy}%`} /><Card label="Fortschritt" value={`${insights.completion}%`} /><Card label="Fällige Fragen" value={insights.dueQuestions} /><Card label="Fällige Karten" value={insights.dueCards} /><Card label="Mastery" value={`${insights.averageMastery}%`} /><Card label="Gemeistert" value={insights.masteredQuestions} /><Card label="Gesamt-XP" value={progress?.xp || 0} /></div>
    <div className="panel"><h2>Level-Fortschritt</h2><p>{levelInfo.xpToNextLevel} XP bis Level {levelInfo.level + 1}</p><div className="level-progress"><span style={{ width: `${levelInfo.percent}%` }} /></div></div>
    <div className="grid two">
      <div className="panel chart"><h2>XP Verlauf</h2><div className="mini-chart">{byDay.map((day) => <span key={day.day} style={{ height: `${Math.max(8, Math.min(100, day.xp * 2))}%` }} title={`${day.day}: ${day.xp} XP`} />)}</div></div>
      <div className="panel chart"><h2>Fehleranalyse</h2><div className="bars">{weak.map((item) => <div key={item.name}><label>{item.name}</label><span><i style={{ width: `${Math.min(100, item.value * 20)}%` }} /></span></div>)}</div></div>
    </div>
    <div className="panel"><h2>Letzte XP-Aktionen</h2><div className="xp-log">{xpHistory.slice(-8).reverse().map((item) => <div key={item.id || `${item.createdAt}-${item.amount}`}><strong>+{item.amount} XP</strong><span>{labelEvent(item.event)} · {(item.createdAt || '').slice(0, 10)}</span></div>)}</div></div>
    <div className="panel"><h2>Lernkalender</h2><div className="heatmap">{Array.from({ length: 35 }).map((_, index) => { const date = new Date(); date.setDate(date.getDate() - 34 + index); const key = date.toISOString().slice(0, 10); const active = progress?.streakDays?.includes(key); return <span key={key} className={active ? 'active' : ''} title={key} />; })}</div></div>
  </section>;
}

function Card({ label, value }) { return <div className="stat-card"><strong>{value}</strong><span>{label}</span></div>; }
function labelEvent(event) {
  const labels = { questionCorrect: 'Richtige Antwort', cardAgain: 'Karte wiederholt', cardHard: 'Karte schwer', cardGood: 'Karte beherrscht', moduleCompleted: 'Modul abgeschlossen', simulationCompleted: 'Simulation' };
  return labels[event] || event || 'XP-Aktion';
}
