export const BADGES = [
  { id: 'first-steps', name: 'Erste Schritte', icon: '01', description: 'Erste Aktivität abgeschlossen.', condition: 'activity' },
  { id: 'first-quiz', name: 'Quiz bestanden', icon: 'Q', description: 'Erstes Modulquiz bestanden.', condition: 'firstQuiz' },
  { id: 'module-1', name: 'Basis gelegt', icon: 'B', description: 'Erstes Modul abgeschlossen.', condition: 'modules', value: 1 },
  { id: 'module-5', name: 'Marktfit', icon: 'M', description: 'Fünf Module abgeschlossen.', condition: 'modules', value: 5 },
  { id: 'halfway', name: 'Halbe Strecke', icon: '½', description: 'Mindestens die Hälfte aller Module abgeschlossen.', condition: 'half' },
  { id: 'graduate', name: 'ImmoAkademie Absolvent', icon: 'A+', description: 'Alle Module abgeschlossen.', condition: 'all' },
  { id: 'xp-500', name: '500 XP', icon: 'XP', description: '500 XP gesammelt.', condition: 'xp', value: 500 },
  { id: 'xp-1500', name: '1500 XP', icon: '1.5', description: '1500 XP gesammelt.', condition: 'xp', value: 1500 },
  { id: 'cards-25', name: 'Karteikarten-Profi', icon: 'K', description: '25 Karteikarten sicher gelernt.', condition: 'cards', value: 25 },
  { id: 'sim-perfect', name: 'Berater-Modus', icon: '★', description: 'Eine Simulation perfekt gelöst.', condition: 'simPerfect' },
  { id: 'streak-3', name: 'Dranbleiber', icon: '3', description: 'Drei verschiedene Tage gelernt.', condition: 'studyDays', value: 3 }
];
