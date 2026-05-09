const baseQuiz = (topic, focus) => [
  {
    question: `Ein Kunde fragt sehr früh nach einem konkreten Preis. Was ist im Modul ${topic} die professionellste Reaktion?`,
    options: [
      'Sofort eine hohe Zahl nennen, damit der Kunde motiviert bleibt.',
      'Erst die relevanten Objekt-, Lage- und Unterlagenfaktoren sauber prüfen und dann eine belastbare Einschätzung geben.',
      'Auf Online-Portale verweisen, weil dort der Marktpreis exakt sichtbar ist.',
      'Die Frage ignorieren und direkt einen Notartermin vorschlagen.'
    ],
    correctIndex: 1,
    explanation: 'Ein professioneller Makler trennt Wunschpreis, Angebotspreis und realistische Markteinschätzung. Eine Zahl ohne Prüfung wirkt unsauber und schafft spätere Konflikte.'
  },
  {
    question: `Welche Denkweise passt bei ${focus} am besten zu einem professionellen Immobilienvertrieb?`,
    options: [
      'Nur möglichst schnell viele Kontakte sammeln.',
      'Fakten, Zielgruppe, Risiko und Entscheidungslogik des Kunden zusammenbringen.',
      'Jede Immobilie mit denselben Argumenten verkaufen.',
      'Unsichere Punkte erst beim Notar klären lassen.'
    ],
    correctIndex: 1,
    explanation: 'Solider Vertrieb entsteht aus Diagnose. Wer versteht, wie Käufer, Eigentümer oder Anleger entscheiden, argumentiert genauer und wirkt seriöser.'
  },
  {
    question: 'Was ist ein typischer Quereinsteigerfehler?',
    options: [
      'Zu viele Unterlagen strukturiert vorbereiten.',
      'Fachbegriffe ohne Kontext verwenden und dadurch kompetenter wirken wollen.',
      'Fragen stellen, bevor man Empfehlungen gibt.',
      'Kaufnebenkosten und Finanzierung früh thematisieren.'
    ],
    correctIndex: 1,
    explanation: 'Fachbegriffe beeindrucken nur, wenn sie richtig eingeordnet werden. Sonst klingt es schnell nach auswendig gelerntem Wissen.'
  },
  {
    question: 'Welche Aussage ist in einem Erstgespräch am stärksten?',
    options: [
      'Ich verspreche Ihnen den höchsten Preis am Markt.',
      'Ich würde zuerst klären, welche Käufergruppe realistisch ist und welche Unterlagen den Preis stützen.',
      'Der Verkauf hängt hauptsächlich vom Exposé-Design ab.',
      'Die Bank entscheidet immer allein über den Immobilienwert.'
    ],
    correctIndex: 1,
    explanation: 'Die Käufergruppe und belastbare Unterlagen bestimmen Strategie, Preisargumentation und Vermarktung. Das ist deutlich stärker als ein leeres Hochpreisversprechen.'
  },
  {
    question: 'Warum sind glaubwürdige falsche Annahmen im Kundengespräch gefährlich?',
    options: [
      'Weil Kunden keine Nachfragen stellen.',
      'Weil sie oft plausibel klingen und trotzdem zu falschen Preis-, Finanzierungs- oder Vermarktungsentscheidungen führen.',
      'Weil sie nur bei Gewerbeimmobilien relevant sind.',
      'Weil der Notar sie automatisch korrigiert.'
    ],
    correctIndex: 1,
    explanation: 'Die gefährlichsten Fehler klingen zunächst logisch. Genau deshalb braucht ein Makler klare Bewertungs- und Prozesslogik.'
  }
];

const baseCards = (topic) => [
  { front: `Kernfrage bei ${topic}`, back: 'Welche Zielgruppe entscheidet hier und nach welchen Kriterien? Daraus ergeben sich Argumentation, Unterlagen, Preislogik und nächster Schritt.', difficulty: 'leicht' },
  { front: 'Angebotspreis vs. Verkaufspreis', back: 'Angebotspreise zeigen die Preisvorstellung im Markt. Verkaufspreise zeigen, was tatsächlich beurkundet wurde. Für Bewertung zählt letzteres stärker.', difficulty: 'mittel' },
  { front: 'Professionelle Sprache', back: 'Nicht nur Begriffe nennen, sondern Nutzen erklären: Was bedeutet das für Preis, Risiko, Finanzierung oder Entscheidung des Kunden?', difficulty: 'mittel' },
  { front: 'Guter nächster Schritt', back: 'Ein guter Makler beendet Gespräche nicht vage, sondern mit einem konkreten nächsten Schritt: Unterlagen, Termin, Prüfung, Rückmeldung oder Entscheidung.', difficulty: 'leicht' },
  { front: 'Quereinsteiger-Vorteil', back: 'Analytisches Denken, saubere Vorbereitung und Lernbereitschaft können fehlende Jahre Branchenerfahrung teilweise kompensieren, wenn die Basics sitzen.', difficulty: 'schwer' }
];

export const MODULES = [
  {
    id: 'grundlagen', title: 'Immobiliengrundlagen', kicker: 'Basis', icon: '01', color: '#c9a84c', xpReward: 140,
    description: 'Objektarten, Marktrollen, Käuferlogik und professionelle Grundbegriffe.',
    content: {
      explanation: 'Immobilienvertrieb beginnt mit Einordnung. Eine Eigentumswohnung, ein Einfamilienhaus, ein Mehrfamilienhaus und eine Gewerbefläche werden unterschiedlich bewertet, finanziert und verkauft. Eigennutzer kaufen Alltag, Sicherheit, Lagegefühl und Lebensqualität. Kapitalanleger kaufen Ertrag, Risiko, Vermietbarkeit und Entwicklungspotenzial. Ein guter Makler erkennt früh, welche Entscheidungslogik relevant ist, statt jedes Objekt mit denselben Argumenten zu präsentieren.',
      terms: [
        { term: 'ETW', definition: 'Eigentumswohnung mit Sondereigentum an der Wohnung und Miteigentumsanteil am Gemeinschaftseigentum.' },
        { term: 'EFH', definition: 'Einfamilienhaus, meist emotionaler Eigennutzermarkt mit Fokus auf Lage, Zustand, Grundriss und Lebensqualität.' },
        { term: 'MFH', definition: 'Mehrfamilienhaus, häufig Anlageobjekt. Wichtig sind Mieten, Leerstand, Zustand, Faktor und Entwicklungspotenzial.' },
        { term: 'Eigennutzer', definition: 'Käufer, der selbst einziehen möchte. Entscheidet oft über Alltagstauglichkeit und Gefühl.' },
        { term: 'Kapitalanleger', definition: 'Käufer, der Rendite, Risiko, Cashflow und Werthaltigkeit bewertet.' },
        { term: 'Marktpreis', definition: 'Realistisch erzielbarer Preis unter echten Marktbedingungen, nicht automatisch der Wunschpreis.' }
      ],
      examples: ['Ein Paar sucht ein Haus in Bruchköbel: Schulen, Garten, Pendelzeit und Zustand sind zentral.', 'Ein Anleger prüft ein MFH in Hanau: Jahresnettokaltmiete, Leerstand, Faktor und Sanierungen stehen im Vordergrund.'],
      mistakes: ['Eigennutzer mit Renditekennzahlen überladen.', 'Anleger nur mit schönen Bildern überzeugen wollen.', 'Angebotspreise aus Portalen als echte Verkaufspreise behandeln.'],
      maxim: 'Erst Objektart und Zielgruppe verstehen, dann Sprache, Bewertung und Vermarktung wählen.'
    },
    quiz: baseQuiz('Immobiliengrundlagen', 'Objektart und Zielgruppe'),
    cards: baseCards('Immobiliengrundlagen')
  },
  {
    id: 'rheinmain', title: 'Regionalmarkt Rhein-Main', kicker: 'Hessen', icon: '02', color: '#8fb9a8', xpReward: 150,
    description: 'Frankfurt, Hanau, Offenbach, Bruchköbel und Teilmärkte sauber einordnen.',
    content: {
      explanation: 'Rhein-Main ist kein einheitlicher Markt. Frankfurt verkauft Zentralität, Arbeitsmarkt, Knappheit und internationale Nachfrage. Offenbach ist dynamischer und oft preislich anders positioniert. Hanau profitiert von Wachstum, Anbindung und Stadtentwicklung. Bruchköbel und der Main-Kinzig-Kreis sind für viele Eigennutzer interessant, die mehr Ruhe, Fläche und Familienqualität suchen, aber trotzdem Rhein-Main-Nähe wollen.',
      terms: [
        { term: 'Makrolage', definition: 'Stadt, Region, Arbeitsmarkt, Infrastruktur, Image und demografische Entwicklung.' },
        { term: 'Mikrolage', definition: 'Direktes Umfeld: Straße, Lärm, Nachbarschaft, Parken, ÖPNV, Schulen, Nahversorgung.' },
        { term: 'Bodenrichtwert', definition: 'Amtlicher Orientierungswert für Grundstücke. Er ersetzt keine vollständige Objektbewertung.' },
        { term: 'Teilmärkte', definition: 'Unterschiedliche Segmente wie ETW, EFH, MFH, Büro, Logistik oder Einzelhandel.' },
        { term: 'Pendlerlage', definition: 'Wohnlage, deren Attraktivität stark von Anbindung, Fahrzeit und Erreichbarkeit abhängt.' }
      ],
      examples: ['Frankfurt: kleine Wohnung, hohe Nachfrage, Zentralität als starkes Argument.', 'Bruchköbel: mehr Fläche, ruhigeres Wohnen, Familienargumente und Pendelqualität.'],
      mistakes: ['Frankfurter Preislogik auf jeden Ort übertragen.', 'Makro- und Mikrolage nicht trennen.', 'Bodenrichtwerte als fertigen Verkaufspreis darstellen.'],
      maxim: 'Wer Rhein-Main pauschal erklärt, wirkt oberflächlich. Teilmärkte entscheiden.'
    },
    quiz: baseQuiz('Regionalmarkt Rhein-Main', 'Lage, Teilmarkt und Nachfrage'),
    cards: baseCards('Regionalmarkt Rhein-Main')
  },
  {
    id: 'wohnimmobilien', title: 'Wohnimmobilien', kicker: 'Eigennutzer', icon: '03', color: '#d6b36a', xpReward: 150,
    description: 'Eigennutzer, Familien, Wohnungen, Häuser und emotionale Kaufentscheidungen.',
    content: {
      explanation: 'Wohnimmobilien sind stark vom Lebensentwurf des Käufers geprägt. Lage, Grundriss, Licht, Zustand, Garten, Stellplatz, Schule, Lärm und Nachbarschaft beeinflussen die Entscheidung. Ein guter Makler verkauft nicht nur Quadratmeter, sondern übersetzt Eigenschaften in Alltag: Wie lebt der Käufer hier morgens, abends, am Wochenende und in fünf Jahren?',
      terms: [
        { term: 'Wohnfläche', definition: 'Relevante Flächengröße nach Wohnflächenlogik. Sie muss sauber und plausibel sein.' },
        { term: 'Nutzfläche', definition: 'Zusätzliche Flächen wie Keller, Hobbyraum oder Abstellbereiche, nicht immer Wohnfläche.' },
        { term: 'Grundrissqualität', definition: 'Wie sinnvoll Räume geschnitten, belichtet und nutzbar sind.' },
        { term: 'Modernisierung', definition: 'Verbesserung des Standards, zum Beispiel neue Heizung, Fenster oder Bad.' },
        { term: 'Instandhaltung', definition: 'Erhalt des bestehenden Zustands, zum Beispiel Reparaturen.' }
      ],
      examples: ['Eine Familie akzeptiert eher Renovierungsbedarf, wenn Lage, Garten und Schule passen.', 'Ein Paar ohne Kinder gewichtet Pendelzeit, Homeoffice und Freizeit stärker.'],
      mistakes: ['Nur Quadratmeter verkaufen.', 'Emotionale Faktoren als unwichtig abtun.', 'Renovierungskosten zu niedrig einschätzen.'],
      maxim: 'Wohnimmobilien werden rational geprüft, aber emotional entschieden.'
    },
    quiz: baseQuiz('Wohnimmobilien', 'Eigennutzerentscheidung'),
    cards: baseCards('Wohnimmobilien')
  },
  {
    id: 'gewerbe', title: 'Gewerbeimmobilien', kicker: 'B2B', icon: '04', color: '#8fb6e8', xpReward: 160,
    description: 'Büro, Einzelhandel, Logistik, Nutzeranforderungen und Standortlogik.',
    content: {
      explanation: 'Gewerbeimmobilien werden stärker über Nutzung, Wirtschaftlichkeit und Standortfunktion entschieden. Ein Büro braucht Erreichbarkeit, Flächeneffizienz und Mitarbeiterattraktivität. Einzelhandel braucht Frequenz, Sichtbarkeit und Kaufkraft. Logistik braucht Anbindung, Andienung, Hallenhöhe und funktionale Flächen. Die Zielgruppe ist oft professioneller, vergleicht nüchterner und erwartet klare Unterlagen.',
      terms: [
        { term: 'Nutzungsart', definition: 'Büro, Praxis, Einzelhandel, Lager, Produktion oder Mischform.' },
        { term: 'Flächeneffizienz', definition: 'Wie gut die Fläche betrieblich genutzt werden kann.' },
        { term: 'Frequenzlage', definition: 'Standort mit hoher Passanten- oder Kundenfrequenz, besonders relevant im Einzelhandel.' },
        { term: 'Andienung', definition: 'Möglichkeit, Waren anzuliefern, z. B. über Rampe, Hof oder LKW-Zufahrt.' },
        { term: 'Mietvertragslaufzeit', definition: 'Bei Gewerbe oft wichtiger Werttreiber, weil sie Ertragssicherheit schafft.' }
      ],
      examples: ['Ein Café braucht Sichtbarkeit und Laufkundschaft.', 'Ein Logistiknutzer fragt zuerst nach Anbindung, Zufahrt, Hallenhöhe und Toren.'],
      mistakes: ['Gewerbe wie Wohnimmobilien argumentieren.', 'Nutzungsgenehmigungen nicht prüfen.', 'Betriebliche Anforderungen unterschätzen.'],
      maxim: 'Bei Gewerbe zählt nicht nur Lage, sondern ob die Fläche den Betrieb besser macht.'
    },
    quiz: baseQuiz('Gewerbeimmobilien', 'Nutzung und Wirtschaftlichkeit'),
    cards: baseCards('Gewerbeimmobilien')
  },
  {
    id: 'investment', title: 'Investmentimmobilien', kicker: 'Rendite', icon: '05', color: '#88c9a1', xpReward: 170,
    description: 'Faktor, Bruttorendite, Cashflow, Leerstand und Risikoanalyse.',
    content: {
      explanation: 'Investmentimmobilien werden nicht über Bauchgefühl gekauft, sondern über Zahlen und Risiken. Zentrale Größen sind Jahresnettokaltmiete, Kaufpreisfaktor, Bruttorendite, Leerstand, Instandhaltung, Mietsteigerungspotenzial, Finanzierung und CapEx. Ein Anfängerfehler ist, nur die Rendite zu nennen. Professioneller wirkt, wer sofort fragt: Wie stabil ist diese Rendite?',
      terms: [
        { term: 'Jahresnettokaltmiete', definition: 'Jährliche Mieteinnahmen ohne Betriebs- und Heizkosten.' },
        { term: 'Faktor', definition: 'Kaufpreis geteilt durch Jahresnettokaltmiete.' },
        { term: 'Bruttorendite', definition: 'Jahresnettokaltmiete geteilt durch Kaufpreis mal 100.' },
        { term: 'Cashflow', definition: 'Überschuss oder Unterdeckung nach Einnahmen, Kosten und Finanzierung.' },
        { term: 'CapEx', definition: 'Größere Investitionen in Gebäude, Technik oder Sanierung.' }
      ],
      examples: ['1.000.000 Euro Kaufpreis und 50.000 Euro Jahresmiete ergeben Faktor 20 und 5 Prozent Bruttorendite.', 'Bei Sanierungsstau kann eine scheinbar starke Rendite schnell kippen.'],
      mistakes: ['Rendite ohne Zustand und Leerstand bewerten.', 'Faktor ohne Lagequalität interpretieren.', 'Mietsteigerungspotenzial zu optimistisch ansetzen.'],
      maxim: 'Rendite ohne Risikoanalyse ist nur eine halbe Wahrheit.'
    },
    quiz: [
      ...baseQuiz('Investmentimmobilien', 'Rendite und Risiko'),
      { question: 'Kaufpreis 1.000.000 Euro, Jahresnettokaltmiete 50.000 Euro. Welcher Faktor?', options: ['15', '18', '20', '25'], correctIndex: 2, explanation: '1.000.000 / 50.000 = Faktor 20.' },
      { question: 'Welche Bruttorendite ergibt sich aus 50.000 Euro Jahresnettokaltmiete bei 1.000.000 Euro Kaufpreis?', options: ['3 Prozent', '5 Prozent', '8 Prozent', '20 Prozent'], correctIndex: 1, explanation: '50.000 / 1.000.000 × 100 = 5 Prozent.' }
    ],
    cards: baseCards('Investmentimmobilien')
  },
  {
    id: 'bewertung', title: 'Bewertung & Preisstrategie', kicker: 'Preislogik', icon: '06', color: '#d98f7f', xpReward: 170,
    description: 'Vergleichswert, Ertragswert, Sachwert, Overpricing und Preisgespräche.',
    content: {
      explanation: 'Bewertung ist keine einzelne Formel. Vergleichswert, Ertragswert und Sachwert setzen unterschiedliche Schwerpunkte. Im Vertrieb ist zusätzlich die Preisstrategie entscheidend: Ein zu hoher Preis kann Nachfrage zerstören, ein zu niedriger Preis verschenkt Potenzial. Professionell ist, dem Eigentümer nicht nur einen Preis zu nennen, sondern die Preislogik nachvollziehbar aufzubauen.',
      terms: [
        { term: 'Vergleichswert', definition: 'Bewertung anhand vergleichbarer Markt- oder Verkaufsdaten.' },
        { term: 'Ertragswert', definition: 'Bewertung über nachhaltig erzielbare Erträge, besonders bei Anlageobjekten.' },
        { term: 'Sachwert', definition: 'Bodenwert plus Gebäudesachwert, häufig relevant bei selbstgenutzten Häusern.' },
        { term: 'Overpricing', definition: 'Zu hoher Angebotspreis, der Nachfrage und Vermarktungsdauer negativ beeinflusst.' },
        { term: 'Preisanker', definition: 'Psychologischer Orientierungspunkt im Preisgespräch.' }
      ],
      examples: ['Eigentümer verweist auf Nachbarangebot. Du erklärst den Unterschied zwischen Inseratspreis und Verkaufspreis.', 'Ein sanierungsbedürftiges Haus braucht Kostenargumentation, nicht nur Quadratmetervergleich.'],
      mistakes: ['Quadratmeterpreis mal Wohnfläche als einzige Bewertung.', 'Sanierungsstau ausblenden.', 'Dem Eigentümer aus Angst vor Absage einen unrealistischen Preis bestätigen.'],
      maxim: 'Der stärkste Preis ist nicht der höchste Wunschpreis, sondern der beste realistische Marktpreis.'
    },
    quiz: baseQuiz('Bewertung', 'Preislogik'),
    cards: baseCards('Bewertung')
  },
  {
    id: 'finanzierung', title: 'Finanzierung & Kaufnebenkosten', kicker: 'Banklogik', icon: '07', color: '#bda4d9', xpReward: 160,
    description: 'Eigenkapital, Kaufnebenkosten in Hessen, Finanzierungsbestätigung und Bonität.',
    content: {
      explanation: 'Ein Käufer ist erst belastbar, wenn Finanzierung und Liquidität plausibel sind. In Hessen beträgt die Grunderwerbsteuer 6 Prozent. Dazu kommen Notar, Grundbuch und je nach Fall Maklerprovision. Viele Kaufabbrüche entstehen, weil Käufer den Gesamtbedarf unterschätzen oder zu spät mit der Bank sprechen. Ein Makler ersetzt keine Finanzierungsberatung, sollte aber die Logik kennen.',
      terms: [
        { term: 'Grunderwerbsteuer Hessen', definition: '6 Prozent des Kaufpreises.' },
        { term: 'Annuitätendarlehen', definition: 'Darlehen mit gleichbleibender Rate aus Zins und Tilgung.' },
        { term: 'Tilgung', definition: 'Rückzahlung des Darlehens.' },
        { term: 'Beleihungsauslauf', definition: 'Verhältnis von Darlehen zu bankinternem Objektwert.' },
        { term: 'Finanzierungsbestätigung', definition: 'Indiz, dass die Bank das Vorhaben grundsätzlich geprüft hat. Keine absolute Garantie.' }
      ],
      examples: ['Bei 450.000 Euro Kaufpreis entstehen allein 27.000 Euro Grunderwerbsteuer.', 'Ein Käufer ohne Eigenkapital für Nebenkosten ist oft schwer finanzierbar.'],
      mistakes: ['Nur den Kaufpreis abfragen.', 'Finanzierung erst kurz vor Notar prüfen.', 'Als Makler verbindliche Finanzierungsberatung geben.'],
      maxim: 'Ein Käufer ohne geklärte Finanzierung ist Interesse, aber noch keine belastbare Abschlusschance.'
    },
    quiz: [
      ...baseQuiz('Finanzierung', 'Liquidität und Bankprüfung'),
      { question: 'Wie hoch ist die Grunderwerbsteuer in Hessen bei 450.000 Euro Kaufpreis?', options: ['18.000 Euro', '22.500 Euro', '27.000 Euro', '35.700 Euro'], correctIndex: 2, explanation: '6 Prozent von 450.000 Euro sind 27.000 Euro.' }
    ],
    cards: baseCards('Finanzierung')
  },
  {
    id: 'grundbuch-notar', title: 'Grundbuch & Notartermin', kicker: 'Recht', icon: '08', color: '#c5a3d6', xpReward: 170,
    description: 'Grundbuchabteilungen, Auflassungsvormerkung, Beurkundung und Eigentumsübergang.',
    content: {
      explanation: 'Der Immobilienkaufvertrag muss notariell beurkundet werden. Das Grundbuch zeigt Eigentum, Rechte, Belastungen und Grundpfandrechte. Wichtig ist die Trennung: Der Käufer wird nicht automatisch beim Notartermin Eigentümer. Der Eigentumsübergang erfolgt durch Eintragung im Grundbuch. Ein Makler sollte diese Prozesslogik verständlich erklären können, ohne Rechtsberatung zu spielen.',
      terms: [
        { term: 'Abteilung I', definition: 'Eigentümerangaben im Grundbuch.' },
        { term: 'Abteilung II', definition: 'Lasten und Beschränkungen, z. B. Wohnrecht, Wegerecht oder Nießbrauch.' },
        { term: 'Abteilung III', definition: 'Grundpfandrechte, z. B. Grundschulden.' },
        { term: 'Auflassungsvormerkung', definition: 'Sichert den Anspruch des Käufers auf Eigentumsübertragung.' },
        { term: 'Beurkundung', definition: 'Notarielle Form des Kaufvertrags. Ohne sie ist der Immobilienkaufvertrag grundsätzlich nicht wirksam.' }
      ],
      examples: ['Käufer fragt: Bin ich nach Unterschrift Eigentümer? Antwort: Nein, Eigentümer werden Sie mit Grundbucheintragung.', 'Ein Wohnrecht in Abteilung II kann den Wert und die Verwertbarkeit stark beeinflussen.'],
      mistakes: ['Notartermin mit Eigentumsumschreibung verwechseln.', 'Abteilungen des Grundbuchs nicht erklären können.', 'Rechte und Belastungen verharmlosen.'],
      maxim: 'Der Notar beurkundet. Das Grundbuch vollzieht den Eigentumswechsel.'
    },
    quiz: baseQuiz('Grundbuch und Notar', 'rechtlicher Verkaufsprozess'),
    cards: baseCards('Grundbuch und Notar')
  },
  {
    id: 'courtage-energie', title: 'Courtage & Energieausweis', kicker: 'Pflichten', icon: '09', color: '#e0c878', xpReward: 150,
    description: 'Provision sauber erklären, Energieausweis rechtzeitig einordnen und Vertrauen schaffen.',
    content: {
      explanation: 'Courtage muss klar, transparent und früh kommuniziert werden. Beim Verkauf von Wohnimmobilien gelten besondere Regeln zur Verteilung der Maklerkosten, wenn Verbraucher beteiligt sind. Der Energieausweis ist bei Verkauf und Neuvermietung ein Pflichtthema und muss rechtzeitig vorliegen. Ein guter Makler nutzt diese Punkte nicht trocken, sondern als Vertrauenselement: klare Kosten, klare Unterlagen, keine Überraschungen.',
      terms: [
        { term: 'Courtage', definition: 'Maklerprovision bei erfolgreichem Nachweis oder Vermittlung.' },
        { term: 'Innenprovision', definition: 'Provision, die vom Verkäufer getragen wird.' },
        { term: 'Außenprovision', definition: 'Provision, die vom Käufer getragen wird.' },
        { term: 'Energieausweis', definition: 'Dokument zur energetischen Qualität eines Gebäudes, bei Verkauf und Neuvermietung relevant.' },
        { term: 'Bedarfsausweis', definition: 'Energieausweis auf Basis berechneter Gebäudedaten.' }
      ],
      examples: ['Käufer fragt nach Nebenkosten. Du nennst neben Steuer, Notar und Grundbuch auch die konkret vereinbarte Provision transparent.', 'Beim Exposé prüfst du früh, ob ein gültiger Energieausweis vorliegt.'],
      mistakes: ['Provision erst spät erwähnen.', 'Energieausweis als Nebensache behandeln.', 'Kosten unklar oder schwammig formulieren.'],
      maxim: 'Transparente Kostenkommunikation verkauft Vertrauen.'
    },
    quiz: baseQuiz('Courtage und Energieausweis', 'Transparenz und Pflichtunterlagen'),
    cards: baseCards('Courtage und Energieausweis')
  },
  {
    id: 'akquise', title: 'Akquise & Objektaufnahme', kicker: 'Maklerpraxis', icon: '10', color: '#f0b38c', xpReward: 180,
    description: 'Eigentümergespräche, Unterlagen, Objektaufnahme und Mandatslogik.',
    content: {
      explanation: 'Akquise ist nicht Betteln um Objekte, sondern das Schaffen von Vertrauen in eine bessere Lösung. In der Objektaufnahme werden Zustand, Lage, Unterlagen, Motivation, Zeithorizont, Preisvorstellung und Entscheidungsstruktur geklärt. Wer hier sauber arbeitet, hat später bessere Exposés, bessere Preisgespräche und weniger Überraschungen.',
      terms: [
        { term: 'Alleinauftrag', definition: 'Maklerauftrag, bei dem ein Makler exklusiv tätig wird.' },
        { term: 'Objektaufnahme', definition: 'Systematische Erfassung von Objekt, Zustand, Unterlagen, Lage, Motivation und Preislogik.' },
        { term: 'Eigentümermotiv', definition: 'Grund für den Verkauf, z. B. Umzug, Erbe, Scheidung, Kapitalbedarf oder Verkleinerung.' },
        { term: 'Unterlagencheck', definition: 'Prüfung relevanter Dokumente wie Grundbuch, Bauunterlagen, Energieausweis, Wohnfläche, Mietverträge.' },
        { term: 'Mandat', definition: 'Auftrag des Eigentümers an den Makler.' }
      ],
      examples: ['Ein Eigentümer will erst selbst verkaufen. Du fragst, ob es um Kosten, Kontrolle oder Unsicherheit gegenüber Maklern geht.', 'Bei Erbengemeinschaften klärst du früh, wer tatsächlich entscheiden darf.'],
      mistakes: ['Zu früh pitchen statt diagnostizieren.', 'Entscheiderstruktur nicht klären.', 'Unterlagen erst nach Vermarktungsstart anfordern.'],
      maxim: 'Gute Akquise klingt nicht nach Druck, sondern nach klarer Diagnose.'
    },
    quiz: baseQuiz('Akquise und Objektaufnahme', 'Eigentümergewinnung'),
    cards: baseCards('Akquise und Objektaufnahme')
  },
  {
    id: 'kundengespraeche', title: 'Kundengespräche & Einwände', kicker: 'Vertrieb', icon: '11', color: '#a9c7ff', xpReward: 180,
    description: 'Einwandbehandlung, Gesprächsführung, Vertrauen und Abschlusslogik.',
    content: {
      explanation: 'Einwände sind selten reine Ablehnung. Häufig stecken Kostenangst, Kontrollwunsch, schlechte Erfahrungen, Unsicherheit oder fehlendes Vertrauen dahinter. Starke Einwandbehandlung beginnt mit Diagnose: Was genau meint der Kunde? Erst danach kommt Argumentation. Wer zu schnell kontert, wirkt defensiv. Wer gut fragt, führt.',
      terms: [
        { term: 'Einwand', definition: 'Sachlicher oder emotionaler Widerstand gegen Preis, Makler, Vorgehen oder Entscheidung.' },
        { term: 'Vorwand', definition: 'Vorgeschobener Grund, hinter dem ein anderes Motiv steht.' },
        { term: 'Bedarfsanalyse', definition: 'Strukturierte Klärung von Zielen, Problemen, Entscheidungskriterien und Timing.' },
        { term: 'Abschlussfrage', definition: 'Frage, die eine konkrete Entscheidung oder den nächsten verbindlichen Schritt herbeiführt.' },
        { term: 'Vertrauensanker', definition: 'Konkreter Beleg für Kompetenz: Prozess, Zahlen, Referenzen, Unterlagen oder klare Analyse.' }
      ],
      examples: ['Eigentümer: Ich probiere es privat. Du: Geht es Ihnen eher um Kosten, Kontrolle oder schlechte Erfahrungen mit Maklern?', 'Käufer: Zu teuer. Du prüfst, ob Preis, Finanzierung oder Vergleichsobjekte das eigentliche Problem sind.'],
      mistakes: ['Einwände persönlich nehmen.', 'Sofort rechtfertigen.', 'Ohne Diagnose Rabatte oder Zugeständnisse anbieten.'],
      maxim: 'Der beste Konter ist oft eine präzise Frage.'
    },
    quiz: baseQuiz('Kundengespräche und Einwände', 'Vertriebsdiagnose'),
    cards: baseCards('Kundengespräche und Einwände')
  }
];
