const DEFAULT_CUSTOMER_STATE = {
  trust: 45,
  emotion: 'neutral',
  skepticism: 55,
  motivation: 50,
  urgency: 35,
  stage: 'opening',
};

const CRITERIA = [
  ['empathy', 'Empathie'],
  ['salesLogic', 'Verkaufslogik'],
  ['professionalism', 'Professionalität'],
  ['clarity', 'Klarheit'],
  ['objectionHandling', 'Einwandbehandlung'],
  ['trustBuilding', 'Vertrauensaufbau'],
];

export function createSimulationSession(scenario = {}) {
  const customerState = { ...DEFAULT_CUSTOMER_STATE, ...(scenario.customerState || {}) };
  return {
    id: crypto.randomUUID?.() || `roleplay-${Date.now()}`,
    scenarioId: scenario.id,
    stage: 'opening',
    turn: 0,
    customerState,
    messages: [{ speaker: 'customer', text: scenario.situation || 'Ich bin skeptisch, ob sich das lohnt.', state: customerState }],
    createdAt: new Date().toISOString(),
  };
}

export function evaluateSimulationTurn(scenario = {}, answer = {}) {
  const text = `${answer.text || ''} ${answer.option?.text || ''}`.toLowerCase();
  const optionScore = Number(answer.option?.score ?? answer.option?.points ?? 0);
  const criteria = scoreCriteria(text, optionScore);
  const score = Math.round(criteria.reduce((sum, item) => sum + item.value, 0) / criteria.length);
  const reaction = buildCustomerReaction(score, text, scenario);
  const delta = buildCustomerDelta(score, text);
  return { score, percent: score, criteria, reaction, delta, nextStage: score >= 75 ? 'needs_analysis' : score >= 50 ? 'trust_repair' : 'objection_deepening' };
}

export function applySimulationTurn(session, evaluation, answer = {}) {
  const customerState = normalizeCustomerState({
    ...session.customerState,
    trust: session.customerState.trust + evaluation.delta.trust,
    skepticism: session.customerState.skepticism + evaluation.delta.skepticism,
    motivation: session.customerState.motivation + evaluation.delta.motivation,
    urgency: session.customerState.urgency + evaluation.delta.urgency,
    emotion: evaluation.delta.emotion,
    stage: evaluation.nextStage,
  });
  return {
    ...session,
    turn: session.turn + 1,
    stage: evaluation.nextStage,
    customerState,
    messages: [
      ...session.messages,
      { speaker: 'user', text: answer.text || answer.option?.text || '', createdAt: new Date().toISOString() },
      { speaker: 'customer', text: evaluation.reaction, state: customerState, createdAt: new Date().toISOString() },
    ],
    updatedAt: new Date().toISOString(),
  };
}

function scoreCriteria(text, optionScore) {
  const base = Math.min(95, Math.max(30, optionScore ? optionScore * 28 : 45));
  const hasQuestion = /warum|was|wie|welch|können sie|darf ich|ziel|grund/.test(text);
  const hasProof = /daten|vergleich|markt|analyse|unterlagen|bewertung|zahlen/.test(text);
  const hasEmpathy = /verstehe|nachvollziehen|wichtig|sorge|berechtigt/.test(text);
  const hasNextStep = /termin|prüfen|nächster schritt|vorschlag|gemeinsam|strategie/.test(text);
  return CRITERIA.map(([key, label]) => {
    let value = base;
    if (key === 'empathy' && hasEmpathy) value += 12;
    if (key === 'salesLogic' && hasProof) value += 12;
    if (key === 'clarity' && text.length > 45 && text.length < 420) value += 8;
    if (key === 'objectionHandling' && hasQuestion) value += 10;
    if (key === 'trustBuilding' && (hasProof || hasEmpathy)) value += 10;
    if (key === 'professionalism' && hasNextStep) value += 10;
    return { key, label, value: Math.max(0, Math.min(100, Math.round(value))) };
  });
}

function buildCustomerDelta(score, text) {
  return {
    trust: score >= 75 ? 14 : score >= 55 ? 5 : -9,
    skepticism: score >= 75 ? -16 : score >= 55 ? -6 : 12,
    motivation: /vorteil|ziel|strategie|verkauf|sicherheit/.test(text) ? 8 : score >= 70 ? 4 : -2,
    urgency: /nächster schritt|termin|heute|zeitnah/.test(text) ? 8 : 0,
    emotion: score >= 75 ? 'offener' : score >= 55 ? 'vorsichtig' : 'skeptisch',
  };
}

function buildCustomerReaction(score, text, scenario) {
  if (score >= 85) return 'Das klingt nachvollziehbar. Mir gefällt, dass Sie nicht einfach irgendetwas versprechen, sondern sauber prüfen wollen. Wie würden Sie konkret starten?';
  if (score >= 65) return 'Okay, das ist zumindest ein sinnvoller Ansatz. Ich bin noch nicht komplett überzeugt, aber erzählen Sie mir genauer, wie Sie das belegen würden.';
  if (score >= 45) return 'Ich verstehe, was Sie meinen, aber mir fehlt noch der konkrete Nutzen. Warum sollte ich Ihnen dafür vertrauen?';
  return 'Das überzeugt mich ehrlich gesagt nicht. Das klingt mir zu allgemein und nicht wirklich auf meine Situation bezogen.';
}

function normalizeCustomerState(state) {
  return { ...state, trust: clamp(state.trust), skepticism: clamp(state.skepticism), motivation: clamp(state.motivation), urgency: clamp(state.urgency) };
}
function clamp(value) { return Math.max(0, Math.min(100, Math.round(value))); }
