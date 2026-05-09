import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildAdaptiveSession, calculateLearningInsights, getDailyLearningPlan, getDueCards, scheduleCardReview } from '../domain/learning/learningEngine.js';
import { buildAdaptiveRecommendations, buildIntelligentExplanation, buildLearningDiagnostics, buildQuestionCoach } from '../domain/learning/coachEngine.js';

const MODES = [
  { id: 'adaptive', label: 'Adaptiv', hint: 'Mix aus neuen Fragen, Schwächen und Wiederholungen' },
  { id: 'review', label: 'Wiederholung', hint: 'Nur fällige Fragen' },
  { id: 'weakness', label: 'Schwächenmodus', hint: 'Themen mit Fehlern priorisieren' },
  { id: 'new', label: 'Neue Fragen', hint: 'Unbearbeitete Fragen zuerst' },
];

const COACH_ACTIONS = [
  ['simple', 'Erkläre mir einfacher'],
  ['example', 'Praxisbeispiel'],
  ['wrong', 'Warum ist das falsch?'],
  ['brokerView', 'Maklerperspektive'],
  ['mistakes', 'Typische Fehler'],
  ['summary', 'Zusammenfassung'],
];

export function Learning({ content, progress, profile, answerQuestion, reviewCard, completeModule, adaptiveDiagnostics }) {
  const modules = content?.modules || [];
  const [active, setActive] = useState(modules[0]?.id);
  const [selected, setSelected] = useState({});
  const [confidence, setConfidence] = useState({});
  const [answeredAt, setAnsweredAt] = useState({});
  const [mode, setMode] = useState('adaptive');
  const [xpToast, setXpToast] = useState(null);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionGoal, setSessionGoal] = useState({ xp: 120, focus: 'Maklerpraxis', questions: 8 });
  const [coachQuestionId, setCoachQuestionId] = useState(null);
  const [coachTab, setCoachTab] = useState('simple');
  const module = modules.find((m) => m.id === active) || modules[0];

  const insights = useMemo(() => calculateLearningInsights(progress || {}, modules), [progress, modules]);
  const recommendations = useMemo(() => buildAdaptiveRecommendations(insights, progress || {}), [insights, progress]);
  const diagnostics = useMemo(() => buildLearningDiagnostics(insights, progress || {}, modules), [insights, progress, modules]);
  const plan = useMemo(() => getDailyLearningPlan(modules, progress || {}, profile || {}), [modules, progress, profile]);
  const sessionQuestions = useMemo(() => buildAdaptiveSession(modules, progress || {}, { mode, limit: 10 }).filter((question) => !module || mode !== 'adaptive' || question.moduleId === module.id || plan.primaryMode !== 'adaptive').slice(0, sessionGoal.questions), [modules, progress, mode, module, plan.primaryMode, sessionGoal.questions]);
  const moduleQuestions = useMemo(() => buildAdaptiveSession([module].filter(Boolean), progress || {}, { mode, limit: sessionGoal.questions }), [module, progress, mode, sessionGoal.questions]);
  const visibleQuestions = mode === 'adaptive' && sessionQuestions.length ? sessionQuestions : moduleQuestions;
  const dueCards = useMemo(() => getDueCards(modules, progress?.studiedCards || {}).slice(0, 6), [modules, progress]);
  const answeredInSession = visibleQuestions.filter((q) => selected[q.id] !== undefined);
  const correctInSession = answeredInSession.filter((q) => selected[q.id] === q.correctIndex).length;
  const sessionAccuracy = answeredInSession.length ? Math.round((correctInSession / answeredInSession.length) * 100) : 0;
  const coachQuestion = visibleQuestions.find((q) => q.id === coachQuestionId) || visibleQuestions.find((q) => selected[q.id] !== undefined) || visibleQuestions[0];
  const coach = coachQuestion ? buildQuestionCoach(coachQuestion, selected[coachQuestion.id]) : null;

  if (!module) return <section className="screen"><div className="panel">Keine Inhalte geladen.</div></section>;

  async function studyCard(card, quality = 'good') {
    const current = progress.studiedCards?.[card.id] || {};
    const scheduled = scheduleCardReview(current, quality);
    const result = await reviewCard(card, scheduled, quality);
    if (result.gain) setXpToast(`+${result.gain} XP`);
  }

  async function handleCompleteModule() {
    const result = await completeModule(module);
    setXpToast(result.gain ? `+${result.gain} XP · Modul abgeschlossen` : 'Modul war bereits abgeschlossen');
  }

  async function handleAnswer(question, index) {
    const now = Date.now();
    const started = answeredAt[question.id] || now;
    const chosenConfidence = confidence[question.id] || 'medium';
    setSelected({ ...selected, [question.id]: index });
    setCoachQuestionId(question.id);
    const result = await answerQuestion(question, index === question.correctIndex, chosenConfidence, now - started);
    if (result.gain) setXpToast(result.leveledUp ? `+${result.gain} XP · Level ${result.newLevel}` : `+${result.gain} XP · ${result.questionMemory?.masteryLabel || 'gelernt'}`);
  }

  if (!sessionStarted) {
    return <section className="screen learning-session-start">
      <div className="hero level-hero dashboard-hero session-hero">
        <span className="eyebrow">Premium Session Flow</span>
        <h1>Starte eine fokussierte Lernsession</h1>
        <p>Die App kombiniert adaptive Fragen, Schwächenanalyse, Karteikarten und KI-Coach-Hilfen. Ziel: nicht nur richtig klicken, sondern Maklerlogik verstehen.</p>
        <div className="hero-actions"><button className="primary" onClick={() => setSessionStarted(true)}>Session starten</button><Link className="secondary" to="/praxis">Zum Praxis-Training</Link></div>
      </div>
      <div className="grid three">
        <div className="panel"><span className="eyebrow">Lernziel</span><h2>{plan.recommendedQuestions} Fragen</h2><p>{plan.message}</p></div>
        <div className="panel"><span className="eyebrow">XP-Ziel</span><h2>{sessionGoal.xp} XP</h2><p>Tagesziel: {plan.dailyMinutes} Minuten. Du kannst das Ziel später in den Daten anpassen.</p></div>
        <div className="panel"><span className="eyebrow">Fokus</span><h2>{recommendations[0]?.title}</h2><p>{recommendations[0]?.text}</p></div>
      </div>
      <div className="panel"><h2>Session konfigurieren</h2><div className="session-config"><label>Fragen<input type="number" min="4" max="20" value={sessionGoal.questions} onChange={(e) => setSessionGoal({ ...sessionGoal, questions: Number(e.target.value) || 8 })}/></label><label>XP-Ziel<input type="number" min="40" max="500" value={sessionGoal.xp} onChange={(e) => setSessionGoal({ ...sessionGoal, xp: Number(e.target.value) || 120 })}/></label><label>Fokus<input value={sessionGoal.focus} onChange={(e) => setSessionGoal({ ...sessionGoal, focus: e.target.value })}/></label></div></div>
    </section>;
  }

  if (sessionDone) {
    return <section className="screen">
      <div className="panel result-panel celebration-pop">
        <span className="eyebrow">Abschlussanalyse</span>
        <h1>Session abgeschlossen</h1>
        <div className="stats-grid premium-stats"><div className="stat-card"><strong>{answeredInSession.length}</strong><span>beantwortet</span></div><div className="stat-card"><strong>{sessionAccuracy}%</strong><span>Accuracy</span></div><div className="stat-card"><strong>{progress?.correctStreak || 0}</strong><span>Streak</span></div><div className="stat-card"><strong>{insights.averageMastery}%</strong><span>Mastery</span></div></div>
        <h2>Nächster sinnvoller Schritt</h2><p>{recommendations[0]?.text}</p>
        <div className="hero-actions"><button className="primary" onClick={() => { setSelected({}); setSessionDone(false); setSessionStarted(false); }}>Neue Session planen</button><Link className="secondary" to="/praxis">Ein Rollenspiel trainieren</Link></div>
      </div>
    </section>;
  }

  return <section className="screen">
    <div className="page-head">
      <div><span className="eyebrow">Adaptive Learning Engine</span><h1>Lernen</h1><p>{answeredInSession.length}/{visibleQuestions.length} Fragen · {sessionAccuracy}% Session Score · Fokus: {sessionGoal.focus}</p></div>
      <div className="head-actions"><select value={active} onChange={(event) => setActive(event.target.value)}>{modules.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="secondary" onClick={() => setSessionDone(true)}>Session beenden</button></div>
    </div>

    {xpToast && <div className="xp-toast" onAnimationEnd={() => setXpToast(null)}>{xpToast}</div>}

    <div className="panel learning-plan">
      <div><span className="eyebrow">KI-Lernempfehlungen</span><h2>{plan.message}</h2><p>{plan.recommendedQuestions} Fragen · {plan.dailyMinutes} Minuten Ziel · {plan.dueQuestions} fällige Fragen · {plan.dueCards} fällige Karten</p></div>
      <button className="primary" onClick={() => setMode(recommendations[0]?.action || plan.primaryMode)}>Empfehlung starten</button>
    </div>

    <div className="recommendation-row">{recommendations.map((item) => <div key={item.type} className="recommendation-card"><strong>{item.title}</strong><span>{item.priority}</span><p>{item.text}</p><small>{item.reason}</small></div>)}</div>

    <div className="panel diagnosis-panel">
      <div>
        <span className="eyebrow">Lern-Diagnose</span>
        <h2>Risiko: {diagnostics.riskLevel}</h2>
        <p>{diagnostics.summary}</p>
        {diagnostics.warning && <p className="warning-note">{diagnostics.warning}</p>}
      </div>
      <div className="diagnosis-metrics">
        <div><strong>{diagnostics.recentAccuracy}%</strong><span>letzte Accuracy</span></div>
        <div><strong>{diagnostics.falseConfidence}</strong><span>sicher falsch</span></div>
        <div><strong>{adaptiveDiagnostics?.suggestedDifficulty || 'mittel'}</strong><span>nächste Schwierigkeit</span></div>
        <div><strong>{diagnostics.primaryWeakTitle}</strong><span>Hauptfokus</span></div>
      </div>
      <div className="focus-plan">{diagnostics.focusPlan.map((step) => <span key={step}>{step}</span>)}</div>
    </div>

    <div className="mode-tabs">
      {MODES.map((item) => <button key={item.id} className={mode === item.id ? 'active' : ''} onClick={() => setMode(item.id)}><strong>{item.label}</strong><span>{item.hint}</span></button>)}
    </div>

    <div className="grid two">
      <div className="panel">
        <h2>{module.title}</h2>
        <p>{module.description}</p>
        <div className="insight-row"><span>Schwäche: {progress?.weakTopics?.[module.id] || 0}</span><span>Fragen im Speicher: {Object.values(progress?.answeredQuestions || {}).filter((item) => item.moduleId === module.id).length}</span></div>
        <button className="secondary" onClick={handleCompleteModule}>Modul als abgeschlossen markieren</button>
      </div>
      <div className="panel coach-panel">
        <h2>KI-Coach pro Frage</h2>
        {coach && <><div className="coach-actions">{COACH_ACTIONS.map(([id, label]) => <button key={id} className={coachTab === id ? 'selected' : ''} onClick={() => setCoachTab(id)}>{label}</button>)}</div><div className="coach-output">{Array.isArray(coach[coachTab]) ? <ul>{coach[coachTab].map((x) => <li key={x}>{x}</li>)}</ul> : <p>{coach[coachTab]}</p>}</div></>}
      </div>
    </div>

    <div className="grid two">
      <div className="panel">
        <h2>{MODES.find((item) => item.id === mode)?.label || 'Quiz'} Session</h2>
        {visibleQuestions.map((question) => {
          const memory = progress?.questionMemory?.[question.id];
          return <div className="question adaptive-question" key={question.id} onMouseEnter={() => setAnsweredAt((state) => ({ ...state, [question.id]: state[question.id] || Date.now() }))}>
            <div className="question-meta"><span>{question.moduleTitle || module.title}</span><span>{question.difficulty}</span><span>{memory?.masteryLabel || 'neu'}</span></div>
            <strong>{question.question}</strong>
            <div className="confidence-row"><span>Gefühl:</span>{[['low', 'Unsicher'], ['medium', 'Okay'], ['high', 'Sicher']].map(([id, label]) => <button key={id} className={confidence[question.id] === id ? 'selected' : ''} onClick={() => setConfidence({ ...confidence, [question.id]: id })}>{label}</button>)}</div>
            {question.options.map((option, index) => <button key={option} className={selected[question.id] === index ? 'answer selected' : 'answer'} onClick={() => handleAnswer(question, index)}>{option}</button>)}
            <button className="link-button" onClick={() => { setCoachQuestionId(question.id); setCoachTab('simple'); }}>KI-Lernhilfe öffnen</button>
            {selected[question.id] !== undefined && <SmartExplanation question={question} selectedIndex={selected[question.id]} confidence={confidence[question.id] || 'medium'} />}
            {memory && <p className="next-review">Nächste Wiederholung: {(memory.nextReviewAt || '').slice(0, 16).replace('T', ' ')} · Mastery {Math.round((memory.mastery || 0) * 100)}%</p>}
          </div>;
        })}
      </div>
      <div className="panel">
        <h2>Fällige Karteikarten</h2>
        {(dueCards.length ? dueCards : module.cards.slice(0, 6)).map((card) => <details className="flashcard" key={card.id}>
          <summary>{card.front}</summary>
          <p>{card.back}</p>
          <div className="card-actions"><button className="secondary" onClick={() => studyCard(card, 'again')}>Nochmal · +1 XP</button><button className="secondary" onClick={() => studyCard(card, 'hard')}>Schwer · +3 XP</button><button className="primary" onClick={() => studyCard(card, 'good')}>Kann ich · +6 XP</button></div>
        </details>)}
      </div>
    </div>
  </section>;
}

function SmartExplanation({ question, selectedIndex, confidence }) {
  const explanation = buildIntelligentExplanation(question, selectedIndex, confidence);
  const isCorrect = selectedIndex === question.correctIndex;
  return <div className={isCorrect ? 'smart-explanation ok intelligent' : 'smart-explanation bad intelligent'}>
    <strong>{explanation.headline}</strong>
    <p>{explanation.simple}</p>
    <div className="explanation-grid">
      <div><b>Praxisbezug</b><span>{explanation.practical}</span></div>
      <div><b>Maklerperspektive</b><span>{explanation.brokerPerspective}</span></div>
      <div><b>{isCorrect ? 'Warum es passt' : 'Warum es nicht passt'}</b><span>{explanation.whyWrong}</span></div>
      <div><b>Risiko</b><span>{explanation.risk}</span></div>
    </div>
    <div className="mistake-strip">{explanation.typicalMistakes.map((item) => <span key={item}>{item}</span>)}</div>
    <p className="next-action"><b>Nächster Schritt:</b> {explanation.nextAction}</p>
    <p className="confidence-hint">{explanation.confidenceHint}</p>
  </div>;
}
