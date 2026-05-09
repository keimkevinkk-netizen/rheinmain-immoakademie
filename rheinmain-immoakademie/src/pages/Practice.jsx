import { useMemo, useState } from 'react';
import { evaluateRoleplayResponse } from '../domain/learning/coachEngine.js';
import { applySimulationTurn, createSimulationSession, evaluateSimulationTurn } from '../domain/simulation/simulationEngine.js';

export function Practice({ content, progress, completeSimulation }) {
  const simulations = useMemo(() => (content?.modules || []).flatMap((module) => (module.simulations || []).map((sim) => ({ ...sim, moduleTitle: module.title, moduleId: sim.moduleId || module.id }))), [content]);
  const [activeId, setActiveId] = useState(simulations[0]?.id);
  const [choice, setChoice] = useState(null);
  const [freeText, setFreeText] = useState('');
  const [result, setResult] = useState(null);
  const [toast, setToast] = useState(null);
  const [session, setSession] = useState(null);
  const active = simulations.find((item) => item.id === activeId) || simulations[0];
  const options = active?.choices || active?.options || [];
  const liveSession = session?.scenarioId === active?.id ? session : createSimulationSession(active || {});

  if (!active) return <section className="screen"><div className="panel">Keine Simulationen vorhanden.</div></section>;

  async function submit() {
    const selectedOption = choice === null ? null : options[choice];
    const turnEvaluation = evaluateSimulationTurn(active, { option: selectedOption, text: freeText });
    const nextSession = applySimulationTurn(liveSession, turnEvaluation, { option: selectedOption, text: freeText });
    setSession(nextSession);
    const evaluation = { ...evaluateRoleplayResponse(active, choice, freeText), conversationState: nextSession.customerState, turnEvaluation };
    setResult(evaluation);
    const xpResult = await completeSimulation(active, evaluation);
    if (xpResult.gain) setToast(`+${xpResult.gain} XP · Rollenspiel abgeschlossen`);
  }

  function changeSimulation(id) {
    setActiveId(id); setChoice(null); setFreeText(''); setResult(null); setSession(null);
  }

  return <section className="screen practice-screen">
    <div className="page-head">
      <div><span className="eyebrow">Makler-Rollenspiele</span><h1>Praxis trainieren</h1><p>Einwände, Eigentümergespräche, Verhandlungen und Kundensituationen.</p></div>
      <select value={active.id} onChange={(event) => changeSimulation(event.target.value)}>{simulations.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
    </div>

    {toast && <div className="xp-toast" onAnimationEnd={() => setToast(null)}>{toast}</div>}

    <div className="grid two">
      <div className="panel roleplay-card">
        <span className="eyebrow">{active.moduleTitle}</span>
        <h2>{active.title}</h2>
        <div className="customer-bubble">{active.situation}</div>
        <p>{active.context || active.goal || 'Wähle oder formuliere eine professionelle Antwort.'}</p>
        <div className="simulation-progress"><span>{progress?.completedSimulations?.[active.id] ? 'Bereits trainiert' : 'Neu'}</span><span>{options.length} Antwortoptionen</span></div>
        <div className="customer-state-grid">
          <div><strong>{liveSession.customerState.trust}</strong><span>Vertrauen</span></div>
          <div><strong>{liveSession.customerState.skepticism}</strong><span>Skepsis</span></div>
          <div><strong>{liveSession.customerState.motivation}</strong><span>Motivation</span></div>
          <div><strong>{liveSession.customerState.urgency}</strong><span>Dringlichkeit</span></div>
        </div>
      </div>

      <div className="panel">
        <h2>Antwort wählen</h2>
        <div className="roleplay-options">
          {options.map((option, index) => <button key={option.text} className={choice === index ? 'answer selected' : 'answer'} onClick={() => setChoice(index)}>{option.text}</button>)}
        </div>
        <label className="free-answer-label">Freitext optional</label>
        <textarea className="free-answer" value={freeText} onChange={(event) => setFreeText(event.target.value)} placeholder="Formuliere hier deine eigene Antwort wie im echten Kundengespräch…" />
        <button className="primary" onClick={submit} disabled={choice === null && !freeText.trim()}>Antwort auswerten</button>
      </div>
    </div>

    {result && <div className="panel result-panel celebration-pop">
      <div className="result-header"><div><span className="eyebrow">Auswertung</span><h2>{result.percent}% · {result.level}</h2></div><strong>{result.score}/{result.maxScore} Punkte</strong></div>
      <p>{result.feedback}</p>
      <div className="criteria-grid">{result.criteria.map((item) => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
      {result.turnEvaluation && <div className="customer-reaction"><h3>Kundenreaktion</h3><p>{result.turnEvaluation.reaction}</p><small>Emotion: {result.conversationState.emotion} · nächster Gesprächszustand: {result.turnEvaluation.nextStage}</small></div>}
      <div className="grid two compact-grid">
        <div className="coach-box"><h3>Bessere Antwort</h3><p>{result.betterAnswer}</p></div>
        <div className="coach-box"><h3>Einwandanalyse</h3><p>{result.objectionAnalysis}</p></div>
      </div>
    </div>}
  </section>;
}
