export const SIMULATIONS = [
  {
    id: 'wertfrage-bruchkoebel',
    moduleId: 'bewertung',
    title: 'Eigentümer fragt nach dem Wert',
    situation: 'Ein Eigentümer aus Bruchköbel fragt direkt am Telefon: Was ist mein Haus ungefähr wert?',
    context: 'Du kennst Zustand, Baujahr, Modernisierungen, Mikrolage und Unterlagen noch nicht.',
    options: [
      { text: 'Ich nenne sofort eine hohe Spanne, damit der Eigentümer merkt, dass ich optimistisch bin.', points: 0, feedback: 'Das wirkt kurzfristig attraktiv, ist aber fachlich schwach und kann später Vertrauen zerstören.' },
      { text: 'Ich sage, dass ich ohne Objektaufnahme keine seriöse Zahl nennen möchte, aber nach Prüfung von Lage, Zustand und Vergleichsdaten eine belastbare Einschätzung geben kann.', points: 3, feedback: 'Stark. Du schützt deine Glaubwürdigkeit und gibst einen klaren nächsten Schritt.' },
      { text: 'Ich empfehle, einfach die teuersten Angebote auf ImmoScout zu vergleichen.', points: 0, feedback: 'Angebotspreise sind keine Verkaufspreise. Das ist einer der häufigsten Bewertungsfehler.' },
      { text: 'Ich sage, dass der Notar den Wert später festlegt.', points: 0, feedback: 'Der Notar beurkundet den Vertrag, erstellt aber keine Marktpreisstrategie für den Verkauf.' }
    ]
  },
  {
    id: 'selbstverkauf',
    moduleId: 'akquise',
    title: 'Eigentümer will selbst verkaufen',
    situation: 'Eigentümer: Ich probiere es erstmal privat. Makler kosten nur Geld.',
    context: 'Du willst nicht defensiv wirken, sondern den echten Einwand verstehen.',
    options: [
      { text: 'Privatverkauf ist meistens schlecht. Das würde ich nicht machen.', points: 1, feedback: 'Zu frontal. Der Kunde geht innerlich in Verteidigung.' },
      { text: 'Verstehe. Geht es Ihnen dabei eher um Kosten, Kontrolle über den Prozess oder schlechte Erfahrungen mit Maklern?', points: 3, feedback: 'Sehr gut. Du diagnostizierst den Einwand, bevor du argumentierst.' },
      { text: 'Dann melden Sie sich, wenn es nicht klappt.', points: 1, feedback: 'Nicht falsch, aber du verlierst die Chance, jetzt Wert zu schaffen.' },
      { text: 'Makler sind gesetzlich vorgeschrieben.', points: 0, feedback: 'Falsch und unseriös.' }
    ]
  },
  {
    id: 'kaufnebenkosten-hessen',
    moduleId: 'finanzierung',
    title: 'Käufer unterschätzt Nebenkosten',
    situation: 'Käufer: Bei 450.000 Euro habe ich 30.000 Euro Eigenkapital. Das reicht doch, oder?',
    context: 'Du sollst Orientierung geben, ohne Finanzierungsberater zu spielen.',
    options: [
      { text: 'Ja, das müsste reichen, wenn die Bank mitspielt.', points: 0, feedback: 'Zu ungenau. In Hessen frisst allein die Grunderwerbsteuer 27.000 Euro.' },
      { text: 'Das sollten Sie eng mit der Bank prüfen. In Hessen fallen 6 Prozent Grunderwerbsteuer an, dazu Notar, Grundbuch und ggf. Provision. 30.000 Euro könnten knapp sein.', points: 3, feedback: 'Professionell: klare Orientierung plus Verweis auf Bankprüfung.' },
      { text: 'Nebenkosten kann man immer vollständig finanzieren.', points: 0, feedback: 'Das ist nicht belastbar und hängt stark von Bank, Bonität und Objekt ab.' },
      { text: 'Das entscheidet nur der Verkäufer.', points: 0, feedback: 'Falsch. Kaufnebenkosten und Finanzierung betreffen Käuferliquidität und Bankprüfung.' }
    ]
  },
  {
    id: 'mfh-anleger',
    moduleId: 'investment',
    title: 'Anleger prüft ein Mehrfamilienhaus',
    situation: 'Anleger: Kaufpreis 1 Mio., Jahresnettokaltmiete 50.000 Euro. Ist das ein guter Deal?',
    context: 'Du kennst Faktor und Rendite, aber noch keine Risiken.',
    options: [
      { text: '5 Prozent Rendite ist gut, also ja.', points: 1, feedback: 'Zu kurz. Die Rendite ist nur der Einstieg.' },
      { text: 'Der Faktor liegt bei 20 und die Bruttorendite bei 5 Prozent. Danach würde ich Leerstand, Mietniveau, Zustand, CapEx und Lagequalität prüfen.', points: 3, feedback: 'Stark. Zahlen korrekt eingeordnet und Risikoanalyse ergänzt.' },
      { text: 'Bei MFH zählt nur die Lage.', points: 1, feedback: 'Lage ist wichtig, aber bei Investment zählen Ertrag, Risiko und Zustand ebenfalls.' },
      { text: 'Das kann man erst nach dem Notartermin sagen.', points: 0, feedback: 'Der Notartermin ist zu spät für Investmentprüfung.' }
    ]
  },
  {
    id: 'grundbuch-wohnrecht',
    moduleId: 'grundbuch-notar',
    title: 'Wohnrecht im Grundbuch',
    situation: 'Ein Käufer sieht ein Wohnrecht in Abteilung II und fragt, ob das egal ist.',
    context: 'Du darfst keine Rechtsberatung ersetzen, musst aber die Bedeutung grob einordnen.',
    options: [
      { text: 'Das ist egal, solange der Kaufpreis passt.', points: 0, feedback: 'Gefährlich. Rechte in Abteilung II können Nutzung, Wert und Finanzierbarkeit beeinflussen.' },
      { text: 'Das sollte unbedingt mit Notar und Bank geklärt werden. Ein Wohnrecht kann Nutzung und Wert erheblich beeinflussen.', points: 3, feedback: 'Sehr gut. Fachlich vorsichtig, aber klar genug.' },
      { text: 'Abteilung II betrifft nur den Verkäufer, nicht den Käufer.', points: 0, feedback: 'Falsch. Lasten und Beschränkungen können für Käufer sehr relevant sein.' },
      { text: 'Ich würde einfach weniger bieten.', points: 1, feedback: 'Preis kann ein Thema sein, aber zuerst muss die rechtliche Wirkung verstanden werden.' }
    ]
  },
  {
    id: 'energieausweis-fehlt',
    moduleId: 'courtage-energie',
    title: 'Energieausweis fehlt',
    situation: 'Eigentümer: Den Energieausweis können wir doch später machen, oder?',
    context: 'Du willst professionell bleiben und den Verkaufsprozess nicht riskieren.',
    options: [
      { text: 'Ja, Hauptsache die Bilder sind zuerst online.', points: 0, feedback: 'Schwach. Pflichtunterlagen sollten früh geklärt werden.' },
      { text: 'Ich würde ihn direkt organisieren. Beim Verkauf ist der Energieausweis ein Pflichtthema und Käufer erwarten diese Information früh.', points: 3, feedback: 'Richtig. Du zeigst Prozesssicherheit.' },
      { text: 'Das braucht man nur bei Neubauten.', points: 0, feedback: 'Falsch. Auch Bestandsimmobilien sind beim Verkauf regelmäßig betroffen.' },
      { text: 'Das entscheidet allein der Käufer.', points: 0, feedback: 'Nein. Der Eigentümer beziehungsweise Verkäufer muss das Thema rechtzeitig klären.' }
    ]
  },
  {
    id: 'preis-einwand',
    moduleId: 'kundengespraeche',
    title: 'Käufer sagt: zu teuer',
    situation: 'Käufer nach Besichtigung: Das Objekt ist zu teuer.',
    context: 'Du willst herausfinden, ob es um Budget, Vergleichsobjekte, Zustand oder Verhandlung geht.',
    options: [
      { text: 'Dann ist das Objekt wahrscheinlich nichts für Sie.', points: 1, feedback: 'Kann stimmen, aber du beendest das Gespräch zu früh.' },
      { text: 'Woran machen Sie das fest: an Ihrem Budget, an Vergleichsobjekten oder an den erwarteten Investitionen?', points: 3, feedback: 'Sehr stark. Du zerlegst den Einwand und findest den eigentlichen Hebel.' },
      { text: 'Der Eigentümer geht sicher runter.', points: 0, feedback: 'Du schwächst deine Position ohne Rücksprache und ohne Diagnose.' },
      { text: 'Der Preis ist fest, darüber müssen wir nicht sprechen.', points: 1, feedback: 'Kann in Einzelfällen stimmen, ist aber als erste Reaktion zu starr.' }
    ]
  },
  {
    id: 'quereinsteiger-vorstellung',
    moduleId: 'grundlagen',
    title: 'Vorstellung als Quereinsteiger',
    situation: 'Ein Geschäftsführer fragt dich: Warum sollten wir jemanden ohne klassische Immobilienausbildung nehmen?',
    context: 'Du willst selbstbewusst, aber nicht überheblich antworten.',
    options: [
      { text: 'Weil Immobilien eigentlich jeder schnell lernen kann.', points: 0, feedback: 'Das wirkt respektlos gegenüber der Branche.' },
      { text: 'Ich bringe Vertriebswillen, analytische Genauigkeit und hohe Lernintensität mit. Die Fachgrundlagen baue ich strukturiert auf, damit ich schnell in echten Gesprächen belastbar werde.', points: 3, feedback: 'Stark. Du verbindest vorhandene Stärken mit realistischem Lernplan.' },
      { text: 'Ich brauche nur eine Chance, den Rest sieht man dann.', points: 1, feedback: 'Sympathisch, aber zu wenig konkret.' },
      { text: 'Weil ich langfristig sehr viel Geld verdienen will.', points: 1, feedback: 'Ehrlich, aber als Hauptargument zu ichbezogen.' }
    ]
  }
];
