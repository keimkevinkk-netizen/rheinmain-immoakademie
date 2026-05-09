const levels = new Set(['leicht', 'mittel', 'schwer']);
export function validateContent(content) {
  const errors = []; const warnings = []; const seen = new Set();
  const modules = Array.isArray(content?.modules) ? content.modules : [];
  if (!modules.length) errors.push('Es wurden keine Module gefunden.');
  modules.forEach((m, mi) => {
    if (!m.id) errors.push(`Modul ${mi + 1}: ID fehlt.`);
    if (m.id && seen.has(m.id)) errors.push(`Doppelte ID: ${m.id}`); else if (m.id) seen.add(m.id);
    if (!m.title) errors.push(`${m.id || `Modul ${mi + 1}`}: Titel fehlt.`);
    ['questions','cards','simulations'].forEach((key) => { if (!Array.isArray(m[key])) warnings.push(`${m.id}: ${key} ist nicht als Array vorhanden.`); });
    (m.questions || []).forEach((q, qi) => {
      const id = q.id || `${m.id}-question-${qi}`;
      if (seen.has(id)) errors.push(`Doppelte ID: ${id}`); else seen.add(id);
      if (!q.question) errors.push(`${id}: Fragetext fehlt.`);
      if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${id}: genau 4 Antwortoptionen erforderlich.`);
      if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) errors.push(`${id}: richtige Antwort fehlt oder ist ungültig.`);
      if (!q.explanation) warnings.push(`${id}: Erklärung fehlt.`);
      if (q.difficulty && !levels.has(q.difficulty)) warnings.push(`${id}: unbekannte Schwierigkeit ${q.difficulty}.`);
      if (Array.isArray(q.options)) {
        const lengths = q.options.map((x) => String(x).length);
        if (Math.max(...lengths) > Math.min(...lengths) * 2.7) warnings.push(`${id}: Antwortoptionen wirken unausgewogen/offensichtlich.`);
      }
    });
    (m.cards || []).forEach((c, ci) => {
      const id = c.id || `${m.id}-card-${ci}`;
      if (seen.has(id)) errors.push(`Doppelte ID: ${id}`); else seen.add(id);
      if (!c.front || !c.back) errors.push(`${id}: Vorder- oder Rückseite fehlt.`);
    });
  });
  return { valid: errors.length === 0, errors, warnings, checkedIds: seen.size };
}

export async function parseJsonFile(file) { return JSON.parse(await file.text()); }
export async function parseCsvFile(file) {
  const text = await file.text();
  const [headerLine, ...rows] = text.split(/\r?\n/).filter(Boolean);
  const headers = headerLine.split(';').length > headerLine.split(',').length ? headerLine.split(';') : headerLine.split(',');
  return rows.map((row) => Object.fromEntries(row.split(headers.includes(';') ? ';' : ',').map((cell, i) => [headers[i]?.trim(), cell.trim()])));
}
