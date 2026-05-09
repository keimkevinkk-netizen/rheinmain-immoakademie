import { useMemo, useState } from 'react';
import { buildExamSession, evaluateExam, EXAM_CONFIGS, formatExamTime } from '../domain/learning/examEngine.js';

export function Exam({ content, progress, completeExam }) {
  const modules = content?.modules || [];
  const [configId, setConfigId] = useState('quick');
  const config = EXAM_CONFIGS[configId];
  const [startedAt, setStartedAt] = useState(Date.now());
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [xpToast, setXpToast] = useState(null);
  const questions = useMemo(() => buildExamSession(modules, progress || {}, config), [modules, progress, config]);
  const remaining = Math.max(0, config.durationMinutes * 60 - Math.round((Date.now() - startedAt) / 1000));

  function restart(nextConfigId = configId) {
    setConfigId(nextConfigId);
    setAnswers({});
    setResult(null);
    setStartedAt(Date.now());
  }

  async function finish() {
    const evaluated = evaluateExam(questions, answers, startedAt, Date.now(), config);
    const xp = await completeExam(evaluated);
    setResult(evaluated);
    if (xp.gain) setXpToast(`+${xp.gain} XP · Prüfung abgeschlossen`);
  }

  return <section className="screen exam-screen">
    {xpToast && <div className="xp-toast" onAnimationEnd={() => setXpToast(null)}>{xpToast}</div>}
    <div className="page-head">
      <div><span className="eyebrow">Prüfungsmodus</span><h1>Simulation</h1><p>Realistischer Test mit Timer, Bewertung und Fehleranalyse.</p></div>
      <select value={configId} onChange={(event) => restart(event.target.value)}>{Object.values(EXAM_CONFIGS).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select>
    </div>

    <div className="exam-sticky">
      <strong>{config.title}</strong><span>{Object.keys(answers).length}/{questions.length} beantwortet</span><span>{formatExamTime(remaining)}</span><button className="primary" onClick={finish} disabled={!questions.length}>Abgeben</button>
    </div>

    {result ? <ExamResult result={result} onRestart={() => restart()} /> : <div className="panel">
      <h2>Fragen</h2>
      {questions.map((question, order) => <div className="question exam-question" key={question.id}>
        <div className="question-meta"><span>#{order + 1}</span><span>{question.moduleTitle}</span><span>{question.difficulty}</span></div>
        <strong>{question.question}</strong>
        {question.options.map((option, index) => <button key={option} className={answers[question.id] === index ? 'answer selected' : 'answer'} onClick={() => setAnswers({ ...answers, [question.id]: index })}>{option}</button>)}
      </div>)}
    </div>}
  </section>;
}

function ExamResult({ result, onRestart }) {
  return <div className="grid two">
    <div className={result.passed ? 'panel exam-result passed' : 'panel exam-result failed'}>
      <span className="eyebrow">Ergebnis</span>
      <h2>{result.percent}% · {result.passed ? 'bestanden' : 'nicht bestanden'}</h2>
      <p>{result.correctCount} von {result.totalQuestions} Fragen richtig. Bestehensgrenze: {result.passPercent}%.</p>
      <div className="level-progress"><span style={{ width: `${result.percent}%` }} /></div>
      <button className="primary" onClick={onRestart}>Neue Simulation starten</button>
    </div>
    <div className="panel">
      <h2>Fehleranalyse</h2>
      {result.weakModules.length ? <ul className="clean-list">{result.weakModules.map((item) => <li key={item.moduleId}>{item.title}: {item.mistakes} Fehler</li>)}</ul> : <p>Keine Schwächen in dieser Prüfung. Sehr sauber.</p>}
      <details className="flashcard"><summary>Antworten ansehen</summary>{result.rows.map((row) => <p key={row.questionId} className={row.correct ? 'ok-text' : 'bad-text'}>{row.correct ? 'Richtig' : 'Falsch'} · {row.question}</p>)}</details>
    </div>
  </div>;
}
