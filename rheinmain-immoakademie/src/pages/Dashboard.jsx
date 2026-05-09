import { Link } from 'react-router-dom';
import { FEATURE_FLAGS } from '../config/appConfig.js';
import { calculateLearningInsights, getDailyLearningPlan } from '../domain/learning/learningEngine.js';
import { buildAchievements, buildDailyMissions, getMissionPercent } from '../domain/learning/gamification.js';
import { getCurrentStreakDays, getTodayXp } from '../utils/xp.js';

export function Dashboard({ content, progress, profile, levelInfo }) {
  const modules = content?.modules || [];
  const insights = calculateLearningInsights(progress, modules);
  const plan = getDailyLearningPlan(modules, progress || {}, profile || {});
  const missions = buildDailyMissions(progress || {}, profile || {}, modules);
  const achievements = buildAchievements(progress || {}, modules);
  const todayXp = getTodayXp(progress || {});
  const currentStreak = getCurrentStreakDays(progress?.streakDays || []);
  const latestExam = progress?.examHistory?.at?.(-1);
  const unlocked = achievements.filter((item) => item.unlocked).length;

  return <section className="screen dashboard-premium">
    <div className="hero level-hero dashboard-hero">
      <span className="eyebrow">Premium Lernzentrale</span>
      <h1>Level {levelInfo.level}: {levelInfo.rank}</h1>
      <p>{levelInfo.xpToNextLevel ? `${levelInfo.xpToNextLevel} XP bis zum nächsten Level.` : 'Maximales Level erreicht.'} Heute: {todayXp} XP · Streak: {currentStreak} Tage · Mastery: {insights.averageMastery}%.</p>
      <div className="level-progress"><span style={{ width: `${levelInfo.percent}%` }} /></div>
      <div className="hero-actions"><Link className="primary" to="/lernen">Adaptive Session starten</Link><Link className="secondary" to="/pruefung">Prüfung simulieren</Link></div>
    </div>

    {!profile?.onboardingDone && <div className="panel accent"><h2>Onboarding abschließen</h2><p>Lege Wissensstand, Tagesziel und Startmodule fest.</p><Link className="primary" to="/onboarding">Einrichten</Link></div>}

    <div className="stats-grid premium-stats">
      <Card label="Gesamt-XP" value={progress?.xp || 0} />
      <Card label="Heute" value={`${todayXp} XP`} />
      <Card label="Accuracy" value={`${insights.accuracy}%`} />
      <Card label="Mastery" value={`${insights.averageMastery}%`} />
      <Card label="Fällige Reviews" value={insights.dueQuestions} />
      <Card label="Achievements" value={`${unlocked}/${achievements.length}`} />
    </div>

    <div className="grid two">
      <div className="panel focus-panel"><span className="eyebrow">Heute empfohlen</span><h2>{plan.message}</h2><p>{plan.recommendedQuestions} adaptive Fragen · {plan.dailyMinutes} Minuten Ziel · {plan.dueCards} Karteikarten fällig.</p><Link className="primary" to="/lernen">Plan starten</Link></div>
      <div className="panel"><h2>Daily Missions</h2><div className="missions">{missions.map((mission) => <div key={mission.id} className={mission.completed ? 'mission done' : 'mission'}><div><strong>{mission.title}</strong><span>{mission.current}/{mission.target} {mission.unit}</span></div><div className="bar"><span style={{ width: `${getMissionPercent(mission)}%` }} /></div></div>)}</div></div>
    </div>

    <div className="grid two">
      <div className="panel"><h2>Lern-Heatmap</h2><Heatmap days={progress?.streakDays || []} /></div>
      <div className="panel"><h2>Prüfungsstatus</h2>{latestExam ? <><p>Letzte Simulation: <strong>{latestExam.percent}%</strong> · {latestExam.passed ? 'bestanden' : 'nicht bestanden'}</p><div className="level-progress"><span style={{ width: `${latestExam.percent}%` }} /></div></> : <p>Noch keine Prüfung absolviert. Starte eine Kurzprüfung als Benchmark.</p>}<Link className="secondary" to="/pruefung">Zur Prüfung</Link></div>
    </div>

    <div className="grid two">
      <div className="panel"><h2>Schwächste Themen</h2>{insights.weakTopics.length ? <ul className="clean-list">{insights.weakTopics.slice(0, 5).map((item) => <li key={item.moduleId}>{item.title}: {item.value} offene Schwächepunkte</li>)}</ul> : <p>Aktuell keine klaren Schwächen erkannt.</p>}</div>
      <div className="panel"><h2>Achievements</h2><div className="achievement-grid">{achievements.map((item) => <div key={item.id} className={item.unlocked ? 'achievement unlocked' : 'achievement'}><strong>{item.title}</strong><span>{item.description}</span></div>)}</div></div>
    </div>

    <div className="panel"><h2>Systemstatus</h2><p>KI: {FEATURE_FLAGS.aiCoach ? 'aktiv' : 'vorbereitet, deaktiviert'} · Cloud Sync: {FEATURE_FLAGS.cloudSync ? 'aktiv' : 'lokal/offline aktiv'} · Content Version: {content?.version}</p></div>
  </section>;
}

function Card({ label, value }) { return <div className="stat-card"><strong>{value}</strong><span>{label}</span></div>; }
function Heatmap({ days }) {
  const set = new Set(days || []);
  const today = new Date();
  const cells = Array.from({ length: 35 }, (_, index) => { const d = new Date(today); d.setDate(today.getDate() - (34 - index)); return d.toISOString().slice(0, 10); });
  return <div className="heatmap premium-heatmap">{cells.map((key) => <span key={key} className={set.has(key) ? 'active' : ''} title={key} />)}</div>;
}
