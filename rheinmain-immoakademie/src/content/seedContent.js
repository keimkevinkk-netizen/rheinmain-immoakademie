import { MODULES as legacyModules } from '../data/modules.js';
import { SIMULATIONS as legacySimulations } from '../data/simulations.js';
import { BADGES as legacyBadges } from '../data/badges.js';
import { APP_CONFIG } from '../config/appConfig.js';

const normalizeQuestion = (q, moduleId, index) => ({
  id: q.id || `${moduleId}-q-${index + 1}`,
  moduleId,
  difficulty: q.difficulty || q.level || 'leicht',
  question: q.question || q.frage || q.text || 'Frage',
  options: q.options || q.answers || ['A', 'B', 'C', 'D'],
  correctIndex: Number.isInteger(q.correctIndex) ? q.correctIndex : Number.isInteger(q.correct) ? q.correct : 0,
  explanation: q.explanation || q.erklärung || q.explain || 'Diese Antwort ist fachlich die passendste Lösung.',
  tags: q.tags || []
});

const normalizeCard = (c, moduleId, index) => ({
  id: c.id || `${moduleId}-card-${index + 1}`,
  moduleId,
  front: c.front || c.vorderseite || c.term || c.title || 'Begriff',
  back: c.back || c.rückseite || c.description || c.text || 'Erklärung',
  difficulty: c.difficulty || 'leicht',
  tags: c.tags || []
});

const normalizeSimulation = (s, moduleId, index) => ({
  id: s.id || `${moduleId}-sim-${index + 1}`,
  moduleId: s.moduleId || moduleId,
  title: s.title || 'Praxisfall',
  situation: s.situation || s.description || 'Ein Kunde schildert eine typische Situation.',
  goal: s.goal || 'Wähle eine professionelle, sachliche Antwort.',
  choices: s.choices || s.options || [
    { text: 'Nachfragen stellen und Bedarf klären.', score: 3, feedback: 'Gute Gesprächsführung beginnt mit sauberer Diagnose.' },
    { text: 'Sofort eine pauschale Empfehlung geben.', score: 1, feedback: 'Zu früh. Erst Bedarf, Zahlen und Rahmenbedingungen klären.' }
  ]
});

export function buildSeedContent() {
  const modules = legacyModules.map((m, index) => {
    const questions = (m.questions || m.quiz || []).map((q, i) => normalizeQuestion(q, m.id, i));
    const cards = (m.cards || m.flashcards || m.content?.begriffe || []).map((c, i) => {
      if (typeof c === 'string') return normalizeCard({ front: c, back: m.content?.erklaerung || m.description }, m.id, i);
      return normalizeCard(c, m.id, i);
    });
    const moduleSims = legacySimulations.filter((s) => !s.moduleId || s.moduleId === m.id).slice(0, 3).map((s, i) => normalizeSimulation(s, m.id, i));
    return {
      id: m.id || `module-${index + 1}`,
      title: m.title || `Modul ${index + 1}`,
      icon: m.icon || 'IMMO',
      color: m.color || '#c9a84c',
      level: m.level || index + 1,
      xpReward: m.xpReward || 100,
      description: m.description || 'Professionelles Immobilienwissen.',
      content: m.content || { erklaerung: m.description || '', begriffe: [] },
      category: m.category || 'Immobilienwissen',
      tags: m.tags || [],
      questions: questions.length ? questions : [normalizeQuestion({}, m.id, 0)],
      cards: cards.length ? cards : [normalizeCard({}, m.id, 0)],
      simulations: moduleSims.length ? moduleSims : [normalizeSimulation({}, m.id, 0)]
    };
  });
  return { version: APP_CONFIG.contentVersion, modules, badges: legacyBadges };
}
