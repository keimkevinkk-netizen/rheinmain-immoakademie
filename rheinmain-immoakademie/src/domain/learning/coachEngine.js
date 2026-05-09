const MODULE_HINTS = {
  bewertung: 'Denke aus Sicht des Eigentümers: Sicherheit, Marktlogik und belastbare Herleitung sind wichtiger als eine schnelle Zahl.',
  akquise: 'Bei Akquise zählt Diagnose vor Argumentation. Erst verstehen, warum der Kunde zögert, dann Nutzen sauber spiegeln.',
  finanzierung: 'Bei Finanzierung immer Nebenkosten, Eigenkapital, monatliche Belastung und Bankfähigkeit mitdenken.',
  'grundbuch-notar': 'Bei rechtlichen Themen vorsichtig bleiben: Bedeutung grob einordnen, aber Notar oder Bank sauber einbeziehen.',
  'courtage-energie': 'Pflichtunterlagen und gesetzliche Rahmenbedingungen sind Prozesssicherheit. Hier gewinnt ein Makler Vertrauen.',
  kundengespraeche: 'Im Kundengespräch nie reflexartig verteidigen. Einwand zerlegen, Motiv finden, dann passend antworten.',
};

const SIMPLE_EXPLANATIONS = {
  leicht: 'Einfach gesagt: Es geht um den sauberen Grundsatz, nicht um einen Spezialfall.',
  mittel: 'Einfach gesagt: Du musst den Fall fachlich einordnen und gleichzeitig verkäuferisch sauber bleiben.',
  schwer: 'Einfach gesagt: Hier wird geprüft, ob du Risiken, Prozess und Kundensicht gleichzeitig erkennst.',
};

const TOPIC_KEYWORDS = [
  ['bewertung', /preis|wert|marktwert|vergleich|lage|zustand|rendite/i, 'Bewertung und Preisargumentation'],
  ['finanzierung', /finanz|bank|darlehen|eigenkapital|zins|belastung|kredit/i, 'Finanzierung und Bankfähigkeit'],
  ['recht', /grundbuch|notar|vertrag|auflassung|recht|lasten|dienstbarkeit/i, 'Recht, Grundbuch und Notarprozess'],
  ['vertrieb', /kunde|einwand|gespräch|vertrauen|akquise|verkäufer|eigentümer/i, 'Kundengespräch und Einwandbehandlung'],
  ['pflichten', /energie|courtage|provision|pflicht|unterlage|exposé|widerruf/i, 'Maklerpflichten und Prozesssicherheit'],
];

export function buildQuestionCoach(question = {}, selectedIndex = null) {
  const correctIndex = Number.isInteger(question.correctIndex) ? question.correctIndex : 0;
  const selected = selectedIndex === null || selectedIndex === undefined ? null : Number(selectedIndex);
  const isAnswered = selected !== null;
  const isCorrect = isAnswered && selected === correctIndex;
  const correctOption = question.options?.[correctIndex] || 'die fachlich sauberste Antwort';
  const selectedOption = isAnswered ? question.options?.[selected] : null;
  const moduleHint = MODULE_HINTS[question.moduleId] || 'Denke wie ein professioneller Makler: erst Situation verstehen, dann fachlich belastbar und ruhig antworten.';

  return {
    simple: `${SIMPLE_EXPLANATIONS[question.difficulty] || SIMPLE_EXPLANATIONS.leicht} ${question.explanation || 'Die richtige Antwort ist die fachlich passendste Lösung.'}`,
    example: `Praxisbeispiel: Ein Kunde erwartet eine schnelle Antwort. Du wirkst professioneller, wenn du ${correctOption.toLowerCase()} als Linie nimmst und den nächsten konkreten Schritt erklärst.`,
    wrong: !isAnswered
      ? 'Wähle zuerst eine Antwort aus. Danach kann die App den konkreten Denkfehler erklären.'
      : isCorrect
        ? 'Deine Antwort war richtig. Wichtig ist, dass du diese Logik später auch im Kundengespräch ruhig begründen kannst.'
        : `Warum das falsch ist: „${selectedOption}“ löst den Fall nicht sauber. Besser ist: „${correctOption}“. Der Unterschied liegt meistens in Seriosität, Prozesssicherheit oder sauberer Einwanddiagnose.`,
    brokerView: moduleHint,
    mistakes: buildTypicalMistakes(question),
    summary: `Merksatz: ${buildMemorySentence(question, correctOption)}`,
  };
}

export function buildIntelligentExplanation(question = {}, selectedIndex = null, confidence = 'medium') {
  const correctIndex = Number.isInteger(question.correctIndex) ? question.correctIndex : 0;
  const selected = selectedIndex === null || selectedIndex === undefined ? null : Number(selectedIndex);
  const selectedOption = selected !== null ? question.options?.[selected] : '';
  const correctOption = question.options?.[correctIndex] || 'die sauberste Antwort';
  const isCorrect = selected === correctIndex;
  const topic = detectTopic(question);
  const risk = detectRisk(question, selectedOption, isCorrect);
  const confidenceHint = confidence === 'low'
    ? 'Du warst unsicher. Diese Frage sollte kurzfristig wiederholt werden, auch wenn die Antwort richtig war.'
    : confidence === 'high' && !isCorrect
      ? 'Du warst sicher, aber falsch. Das ist ein Prüfungsrisiko, weil hier wahrscheinlich ein falsches Muster sitzt.'
      : 'Dein Sicherheitsgefühl passt grob zur Antwort. Entscheidend ist jetzt, die Logik in eigenen Worten erklären zu können.';

  return {
    topic: topic.label,
    headline: isCorrect ? 'Fachlich richtig, jetzt in Maklerlogik übersetzen.' : 'Nicht optimal: Hier steckt ein typischer Praxisfehler drin.',
    simple: `${SIMPLE_EXPLANATIONS[question.difficulty] || SIMPLE_EXPLANATIONS.mittel} ${question.explanation || ''}`.trim(),
    practical: `In der Praxis würdest du daraus keine theoretische Antwort machen, sondern dem Kunden den nächsten sicheren Schritt erklären: prüfen, einordnen, begründen und sauber dokumentieren.`,
    brokerPerspective: MODULE_HINTS[question.moduleId] || topic.brokerPerspective,
    whyWrong: isCorrect ? 'Deine Auswahl trifft den Kern. Achte darauf, nicht nur die richtige Option zu kennen, sondern sie ruhig begründen zu können.' : `„${selectedOption}“ wirkt auf den ersten Blick plausibel, löst aber den Kern nicht sauber. Besser ist: „${correctOption}“.`,
    typicalMistakes: buildTypicalMistakes(question),
    risk,
    confidenceHint,
    nextAction: buildNextAction({ isCorrect, confidence, topic: topic.label, difficulty: question.difficulty }),
  };
}

export function buildAdaptiveRecommendations(insights = {}, progress = {}) {
  const weak = insights.weakTopics || [];
  const history = progress.quizHistory || [];
  const recent = history.slice(-12);
  const recommendations = [];

  if (insights.dueQuestions > 0) {
    recommendations.push({ type: 'review', title: 'Wiederholung zuerst', text: `${insights.dueQuestions} Fragen sind fällig. Erst Reviews erledigen, dann neue Themen starten.`, priority: 'hoch', action: 'review', reason: 'Spaced-Repetition schützt vor Vergessen.' });
  }
  if (weak.length) {
    recommendations.push({ type: 'weakness', title: `Fokus: ${weak[0].title}`, text: `Dieses Thema hat aktuell die meisten Schwächepunkte. Starte den Schwächenmodus und beantworte mindestens 6 Fragen dazu.`, priority: 'hoch', action: 'weakness', reason: 'Hier verlierst du aktuell am meisten Punkte.' });
  }
  if ((insights.accuracy || 0) < 70 && history.length >= 8) {
    recommendations.push({ type: 'accuracy', title: 'Genauigkeit stabilisieren', text: 'Arbeite langsamer und nutze die einfachen Erklärungen. Ziel: erst über 75 Prozent Accuracy, dann Geschwindigkeit erhöhen.', priority: 'mittel', action: 'adaptive', reason: 'Zu frühes Tempo verstärkt falsche Muster.' });
  }
  if (recent.length >= 6 && recent.filter((item) => item.confidence === 'high' && !item.correct).length >= 2) {
    recommendations.push({ type: 'false-confidence', title: 'Falsche Sicherheit abbauen', text: 'Du warst mehrfach sicher, aber falsch. Trainiere diese Fragen mit Erklärung und Praxisbezug, nicht nur durch Wiederholen.', priority: 'hoch', action: 'review', reason: 'Falsche Sicherheit ist gefährlicher als Unsicherheit.' });
  }
  if ((progress.correctStreak || 0) >= 5) {
    recommendations.push({ type: 'streak', title: 'Streak nutzen', text: 'Du bist gerade im Flow. Jetzt ist ein guter Zeitpunkt für schwerere Fragen oder eine Praxissimulation.', priority: 'mittel', action: 'adaptive', reason: 'Gute Phase nutzen, aber nicht überdrehen.' });
  }
  if (!recommendations.length) {
    recommendations.push({ type: 'balanced', title: 'Ausgewogene Session', text: 'Keine kritische Schwäche erkannt. Eine adaptive Session mit neuen Fragen und Praxisfällen ist sinnvoll.', priority: 'normal', action: 'adaptive', reason: 'Gleichmäßig weiter aufbauen.' });
  }

  return recommendations.slice(0, 4);
}

export function buildLearningDiagnostics(insights = {}, progress = {}, modules = []) {
  const history = progress.quizHistory || [];
  const recent = history.slice(-20);
  const weakModules = insights.weakTopics || [];
  const falseConfidence = recent.filter((item) => item.confidence === 'high' && !item.correct).length;
  const lowConfidenceCorrect = recent.filter((item) => item.confidence === 'low' && item.correct).length;
  const recentAccuracy = recent.length ? Math.round((recent.filter((item) => item.correct).length / recent.length) * 100) : 0;
  const riskLevel = falseConfidence >= 3 || recentAccuracy < 55 ? 'hoch' : weakModules.length || recentAccuracy < 75 ? 'mittel' : 'niedrig';
  const primaryWeak = weakModules[0];

  return {
    riskLevel,
    recentAccuracy,
    falseConfidence,
    lowConfidenceCorrect,
    primaryWeakTitle: primaryWeak?.title || 'kein kritisches Thema',
    summary: buildDiagnosticSummary({ riskLevel, recentAccuracy, primaryWeak, falseConfidence, insights }),
    focusPlan: buildFocusPlan({ riskLevel, primaryWeak, insights, progress, modules }),
    warning: falseConfidence >= 2 ? 'Achtung: Mehrere sichere, aber falsche Antworten. Nicht schneller klicken, sondern Denkweg prüfen.' : null,
  };
}

export function evaluateRoleplayResponse(simulation = {}, choice = null, freeText = '') {
  const options = simulation.choices || simulation.options || [];
  const selected = choice === null || choice === undefined ? null : options[choice];
  const text = (freeText || '').trim();
  const score = selected ? Number(selected.score ?? selected.points ?? 0) : scoreFreeText(text);
  const maxScore = Math.max(3, ...options.map((item) => Number(item.score ?? item.points ?? 0)));
  const percent = Math.round((score / maxScore) * 100);
  const level = percent >= 85 ? 'stark' : percent >= 60 ? 'solide' : 'ausbaufähig';

  return {
    score,
    maxScore,
    percent,
    level,
    feedback: selected?.feedback || buildFreeTextFeedback(text, score),
    betterAnswer: buildBetterAnswer(simulation),
    objectionAnalysis: buildObjectionAnalysis(simulation),
    criteria: [
      { label: 'Empathie', value: containsEmpathy(text, selected?.text) ? 'gut' : 'ausbaufähig' },
      { label: 'Diagnose', value: containsQuestion(text, selected?.text) ? 'gut' : 'ausbaufähig' },
      { label: 'Professionalität', value: score >= 2 ? 'gut' : 'riskant' },
    ],
  };
}

function detectTopic(question = {}) {
  const corpus = `${question.moduleId || ''} ${question.moduleTitle || ''} ${question.question || ''} ${question.explanation || ''}`;
  const match = TOPIC_KEYWORDS.find(([, pattern]) => pattern.test(corpus));
  if (!match) return { id: 'maklerpraxis', label: 'Maklerpraxis', brokerPerspective: 'Verbinde Fachwissen mit einem klaren nächsten Schritt für den Kunden.' };
  return { id: match[0], label: match[2], brokerPerspective: MODULE_HINTS[question.moduleId] || 'Übersetze die Theorie in eine ruhige, kundenverständliche Handlungsempfehlung.' };
}

function detectRisk(question = {}, selectedOption = '', isCorrect = false) {
  if (isCorrect) return 'Niedriges Risiko, solange du die Begründung frei erklären kannst.';
  const text = `${question.question || ''} ${selectedOption || ''}`.toLowerCase();
  if (/notar|grundbuch|recht|vertrag/.test(text)) return 'Hohes Praxisrisiko: rechtliche Aussagen dürfen nicht zu verbindlich oder ungenau werden.';
  if (/preis|wert|rendite/.test(text)) return 'Mittleres bis hohes Praxisrisiko: falsche Preislogik kostet Vertrauen und kann Aufträge gefährden.';
  if (/kunde|einwand|akquise/.test(text)) return 'Vertriebsrisiko: eine zu schnelle Antwort kann defensiv wirken und Widerstand erhöhen.';
  return 'Lernrisiko: Die Grundlogik ist noch nicht stabil genug.';
}

function buildNextAction({ isCorrect, confidence, topic, difficulty }) {
  if (!isCorrect && confidence === 'high') return `Sofort wiederholen: ${topic}. Danach dieselbe Logik an einem Praxisbeispiel erklären.`;
  if (!isCorrect) return `Morgen erneut trainieren: ${topic}. Erst einfache Erklärung lesen, dann Frage beantworten.`;
  if (confidence === 'low') return `Noch einmal absichern: ${topic}. Du liegst richtig, aber brauchst mehr Sicherheit.`;
  if (difficulty === 'schwer') return 'Gut. Als nächstes eine Praxissimulation dazu machen, damit das Wissen anwendbar wird.';
  return 'Weiter zur nächsten Frage oder in einen schwereren Modus wechseln.';
}

function buildDiagnosticSummary({ riskLevel, recentAccuracy, primaryWeak, falseConfidence, insights }) {
  if (!insights.answered) return 'Noch zu wenig Daten. Starte mit einer adaptiven Session, damit die App deine Muster erkennt.';
  if (riskLevel === 'hoch') return `Aktuell hohes Prüfungsrisiko: letzte Accuracy ${recentAccuracy}%, ${falseConfidence} sichere Fehlantworten. Fokus: langsam, erklären, wiederholen.`;
  if (primaryWeak) return `Aktueller Engpass: ${primaryWeak.title}. Genau dort bringt Wiederholung gerade den größten Fortschritt.`;
  return `Solide Entwicklung: ${insights.accuracy}% Gesamtgenauigkeit und ${insights.averageMastery}% Mastery. Jetzt Praxisbezug ausbauen.`;
}

function buildFocusPlan({ riskLevel, primaryWeak, insights }) {
  if (!insights.answered) return ['8 adaptive Fragen beantworten', 'bei jeder Frage Sicherheitsgefühl markieren', 'danach erste Auswertung ansehen'];
  if (riskLevel === 'hoch') return ['10 Minuten Schwächenmodus', 'jede falsche Antwort mit „Warum ist das falsch?“ prüfen', 'keine neue Session ohne Wiederholung starten'];
  if (primaryWeak) return [`6 Fragen zu ${primaryWeak.title}`, '2 Karteikarten wiederholen', '1 passende Praxissimulation absolvieren'];
  return ['1 adaptive Session', '1 Rollenspiel', 'schwere Fragen priorisieren'];
}

function buildTypicalMistakes(question = {}) {
  const text = `${question.question || ''} ${question.explanation || ''}`.toLowerCase();
  if (text.includes('preis') || text.includes('wert')) return ['zu schnell eine Zahl nennen', 'Vergleichsangebote mit Verkaufspreisen verwechseln', 'Einwand verteidigen statt klären'];
  if (text.includes('grundbuch') || text.includes('notar')) return ['rechtliche Wirkung unterschätzen', 'zu verbindlich beraten', 'Bank oder Notar zu spät einbeziehen'];
  if (text.includes('finanz')) return ['Nebenkosten vergessen', 'Eigenkapital zu optimistisch bewerten', 'monatliche Belastung nicht prüfen'];
  return ['zu pauschal antworten', 'Kundensicht übergehen', 'nächsten Schritt nicht klar machen'];
}

function buildMemorySentence(question = {}, correctOption = '') {
  if ((question.question || '').toLowerCase().includes('teuer')) return 'Ein Preiseinwand ist selten nur ein Preiseinwand; kläre zuerst, woran der Kunde ihn festmacht.';
  if ((question.explanation || '').toLowerCase().includes('notar')) return 'Bei rechtlichen Unsicherheiten professionell einordnen, aber Notar oder Bank final prüfen lassen.';
  return correctOption || 'Seriöse Makler verbinden Fachwissen mit sauberer Gesprächsführung.';
}

function scoreFreeText(text) {
  if (!text) return 0;
  let score = 1;
  if (containsEmpathy(text)) score += 1;
  if (containsQuestion(text)) score += 1;
  if (/vergleich|daten|unterlagen|lage|zustand|budget|investition|prozess|notar|bank/i.test(text)) score += 1;
  return Math.min(3, score);
}

function containsEmpathy(...values) { return /verstehe|nachvollzieh|guter punkt|klar|verständlich|berechtigt/i.test(values.filter(Boolean).join(' ')); }
function containsQuestion(...values) { return /\?|woran|warum|welche|geht es|machen sie|ist ihnen|budget|vergleich/i.test(values.filter(Boolean).join(' ')); }
function buildFreeTextFeedback(text, score) {
  if (!text) return 'Noch keine Freitextantwort vorhanden. Formuliere eine ruhige, fragende Antwort aus Maklersicht.';
  if (score >= 3) return 'Gute Richtung: Du kombinierst Verständnis, Diagnose und fachliche Einordnung.';
  if (score >= 2) return 'Solide, aber noch zu wenig diagnostisch. Stelle eine konkrete Rückfrage, bevor du argumentierst.';
  return 'Zu dünn oder zu pauschal. Starte mit Verständnis, kläre den Grund des Einwands und gib dann einen professionellen nächsten Schritt.';
}
function buildBetterAnswer(simulation = {}) { return `„Ich verstehe den Punkt. Damit ich es sauber einordnen kann: Woran machen Sie das konkret fest? Geht es eher um Budget, Vergleichsangebote, Zustand oder erwartete Investitionen? Dann können wir den Punkt sachlich prüfen.“`; }
function buildObjectionAnalysis(simulation = {}) { return `Einwandanalyse: Hinter „${simulation.situation || 'dem Einwand'}“ steckt meist nicht nur Ablehnung, sondern Unsicherheit. Ziel ist nicht sofort zu kontern, sondern den echten Grund herauszuarbeiten.`; }
