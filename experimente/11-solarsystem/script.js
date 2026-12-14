/* ==========================================================================
   Unser Sonnensystem – Interaktive Canvas-Simulation & Didaktik-Engine
   Reines Vanilla JavaScript (ohne externe Bibliotheken oder Bilddateien)
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. ZENTRALE ASTRONOMISCHE DATENSTRUKTUR
        Leicht erweiterbar für spätere Module (z. B. Quiz, Direktvergleich).
     ======================================================================== */

  const CELESTIAL_BODIES = Object.freeze([
    {
      id: 'sonne',
      name: 'Sonne',
      classification: 'Stern',
      category: 'star',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 1392700,
        earthDiameterRatio: 109.3,
        distanceMioKm: 0,
        distanceAU: 0,
        orbitalPeriodDays: null, // Zentrum unseres Sonnensystems
        rotationPeriodHours: 609.12, // ca. 25,4 Tage am Äquator
        retrograde: false,
        axialTiltDeg: 7.25,
        avgTempC: 5500,
        moonsCount: 0
      },
      display: {
        diameter: '1.392.700 km',
        diameterComparison: '109,3× größer als die Erde',
        distance: '0 km',
        distanceSub: 'Zentrum des Sonnensystems',
        rotation: 'ca. 25,4 Tage',
        rotationSub: 'Am Äquator (Gas dreht unterschiedlich schnell)',
        orbit: 'ca. 230 Mio. Jahre',
        orbitSub: 'Umlauf um die Milchstraße',
        temperature: 'ca. 5.500 °C',
        temperatureSub: 'Oberfläche (Kern: ~15 Mio. °C)',
        moons: '0 Monde',
        moonsSub: '8 Planeten & Zwergplaneten kreisen um sie'
      },
      shortDescription:
        'Die Sonne ist ein glühender Gasball aus Wasserstoff und Helium und der einzige Stern in unserem Sonnensystem. Ihr Licht und ihre Wärme machen Leben auf der Erde überhaupt erst möglich.',
      specialNote: null,
      funFact:
        'Die Sonne macht über 99,8 % der gesamten Masse unseres Sonnensystems aus – alle Planeten zusammen sind im Vergleich dazu winzig!',
      visual: {
        swatch: '#fbbf24',
        baseColors: ['#fffbeb', '#fde047', '#f59e0b', '#dc2626'],
        atmosphereColor: 'rgba(251, 191, 36, 0.35)',
        surfaceStyle: 'sun',
        rings: null,
        schematicOrbitFactor: 0,
        schematicRadius: 31,
        initialAngleRad: 0
      }
    },
    {
      id: 'merkur',
      name: 'Merkur',
      classification: 'Gesteinsplanet',
      category: 'rocky',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 4879,
        earthDiameterRatio: 0.38,
        distanceMioKm: 57.9,
        distanceAU: 0.39,
        orbitalPeriodDays: 87.97,
        rotationPeriodHours: 1407.6,
        retrograde: false,
        axialTiltDeg: 0.03,
        avgTempC: 167,
        moonsCount: 0
      },
      display: {
        diameter: '4.879 km',
        diameterComparison: '0,38× Erde (kleinster Planet)',
        distance: '57,9 Mio. km',
        distanceSub: '0,39 AE (sonnennächster Planet)',
        rotation: '58,6 Erdentage',
        rotationSub: 'Extrem langsame Eigenrotation',
        orbit: '88 Erdentage',
        orbitSub: 'Schnellster Planet im Orbit',
        temperature: 'ca. 167 °C',
        temperatureSub: 'Tag bis +430 °C, Nacht −180 °C',
        moons: '0',
        moonsSub: 'Keine natürlichen Monde'
      },
      shortDescription:
        'Merkur ist der kleinste und sonnennächste Planet unseres Sonnensystems. Da er fast keine Atmosphäre besitzt, ist seine Oberfläche von unzähligen Kratern übersät.',
      specialNote: null,
      funFact:
        'Weil Merkur sich so extrem langsam dreht, dauert die Zeit von einem Sonnenaufgang bis zum nächsten dort 176 Erdentage – doppelt so lang wie ein Merkurjahr!',
      visual: {
        swatch: '#a8a29e',
        baseColors: ['#d6d3d1', '#a8a29e', '#78716c', '#44403c'],
        atmosphereColor: null,
        surfaceStyle: 'craters',
        rings: null,
        schematicOrbitFactor: 0.17,
        schematicRadius: 6.5,
        initialAngleRad: 0.7
      }
    },
    {
      id: 'venus',
      name: 'Venus',
      classification: 'Gesteinsplanet',
      category: 'rocky',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 12104,
        earthDiameterRatio: 0.95,
        distanceMioKm: 108.2,
        distanceAU: 0.72,
        orbitalPeriodDays: 224.7,
        rotationPeriodHours: 5832.5,
        retrograde: true,
        axialTiltDeg: 177.4,
        avgTempC: 464,
        moonsCount: 0
      },
      display: {
        diameter: '12.104 km',
        diameterComparison: '0,95× Erde (fast gleich groß)',
        distance: '108,2 Mio. km',
        distanceSub: '0,72 AE',
        rotation: '243 Erdentage',
        rotationSub: 'Rückläufig (dreht im Uhrzeigersinn)',
        orbit: '224,7 Erdentage',
        orbitSub: 'Kürzer als ein eigener Tag',
        temperature: 'ca. 464 °C',
        temperatureSub: 'Heißester Planet durch Treibhauseffekt',
        moons: '0',
        moonsSub: 'Keine natürlichen Monde'
      },
      shortDescription:
        'Die Venus ist fast so groß wie die Erde, aber von einer extrem dichten Wolkendecke aus Kohlendioxid umhüllt. Durch den gewaltigen Treibhauseffekt ist sie der heißeste Planet überhaupt.',
      specialNote: null,
      funFact:
        'Die Venus dreht sich genau falsch herum! Deshalb geht die Sonne dort im Westen auf – und ein Venustag dauert sogar länger als ein ganzes Venusjahr.',
      visual: {
        swatch: '#eab308',
        baseColors: ['#fef3c7', '#f5c76b', '#d97706', '#92400e'],
        atmosphereColor: 'rgba(253, 224, 71, 0.24)',
        surfaceStyle: 'venus',
        rings: null,
        schematicOrbitFactor: 0.25,
        schematicRadius: 9.8,
        initialAngleRad: 2.35
      }
    },
    {
      id: 'erde',
      name: 'Erde',
      classification: 'Gesteinsplanet',
      category: 'rocky',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 12742,
        earthDiameterRatio: 1.0,
        distanceMioKm: 149.6,
        distanceAU: 1.0,
        orbitalPeriodDays: 365.25,
        rotationPeriodHours: 23.93,
        retrograde: false,
        axialTiltDeg: 23.44,
        avgTempC: 15,
        moonsCount: 1
      },
      display: {
        diameter: '12.742 km',
        diameterComparison: '1,0× Erde (Referenzgröße)',
        distance: '149,6 Mio. km',
        distanceSub: '1,00 AE (Astronomische Einheit)',
        rotation: '23 Std. 56 Min.',
        rotationSub: 'Bestimmt unseren Tag-Nacht-Wechsel',
        orbit: '365,25 Tage',
        orbitSub: '1 Erdenjahr (daher Schaltjahre)',
        temperature: 'ca. 15 °C',
        temperatureSub: 'Ermöglicht flüssiges Wasser',
        moons: '1',
        moonsSub: 'Unser Mond stabilisiert die Erdachse'
      },
      shortDescription:
        'Unsere Heimat ist der einzige bekannte Planet mit flüssigem Wasser an der Oberfläche und vielfältigem Leben. Eine schützende Atmosphäre und ein starkes Magnetfeld schirmen gefährliche Strahlung ab.',
      specialNote: null,
      funFact:
        'Die Erde rast mit etwa 107.000 km/h um die Sonne – wir merken davon aber nichts, weil sich Boden, Luft und Ozeane gleichmäßig mit uns bewegen.',
      visual: {
        swatch: '#38bdf8',
        baseColors: ['#7dd3fc', '#2563eb', '#1d4ed8', '#172554'],
        atmosphereColor: 'rgba(56, 189, 248, 0.34)',
        surfaceStyle: 'earth',
        rings: null,
        schematicOrbitFactor: 0.34,
        schematicRadius: 10.6,
        initialAngleRad: 4.1
      }
    },
    {
      id: 'mars',
      name: 'Mars',
      classification: 'Gesteinsplanet',
      category: 'rocky',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 6779,
        earthDiameterRatio: 0.53,
        distanceMioKm: 227.9,
        distanceAU: 1.52,
        orbitalPeriodDays: 686.98,
        rotationPeriodHours: 24.62,
        retrograde: false,
        axialTiltDeg: 25.19,
        avgTempC: -63,
        moonsCount: 2
      },
      display: {
        diameter: '6.779 km',
        diameterComparison: '0,53× Erde (etwa halb so groß)',
        distance: '227,9 Mio. km',
        distanceSub: '1,52 AE',
        rotation: '24 Std. 37 Min.',
        rotationSub: 'Fast identisch mit einem Erdentag',
        orbit: '687 Erdentage',
        orbitSub: '1,88 Erdenjahre',
        temperature: 'ca. −63 °C',
        temperatureSub: 'Trocken und frostig, dünne Luft',
        moons: '2',
        moonsSub: 'Phobos und Deimos'
      },
      shortDescription:
        'Der „Rote Planet“ verdankt seine Farbe dem eisenhaltigen Staub, der buchstäblich rostet. Auf ihm gibt es gewaltige Schluchten, vereiste Pole und erloschene Riesenvulkane.',
      specialNote: null,
      funFact:
        'Auf dem Mars steht der höchste Vulkan unseres Sonnensystems: Der Olympus Mons ist rund 22 km hoch – fast dreimal so hoch wie der Mount Everest!',
      visual: {
        swatch: '#ea580c',
        baseColors: ['#fdba74', '#ea580c', '#b91c1c', '#6b1d14'],
        atmosphereColor: 'rgba(251, 146, 60, 0.22)',
        surfaceStyle: 'mars',
        rings: null,
        schematicOrbitFactor: 0.43,
        schematicRadius: 8.2,
        initialAngleRad: 5.55
      }
    },
    {
      id: 'jupiter',
      name: 'Jupiter',
      classification: 'Gasriese',
      category: 'gas',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 139820,
        earthDiameterRatio: 10.97,
        distanceMioKm: 778.5,
        distanceAU: 5.2,
        orbitalPeriodDays: 4332.59,
        rotationPeriodHours: 9.93,
        retrograde: false,
        axialTiltDeg: 3.13,
        avgTempC: -110,
        moonsCount: 95
      },
      display: {
        diameter: '139.820 km',
        diameterComparison: '11,0× Erde (größter Planet)',
        distance: '778,5 Mio. km',
        distanceSub: '5,20 AE',
        rotation: '9 Std. 55 Min.',
        rotationSub: 'Schnellste Eigenrotation aller Planeten',
        orbit: '11,86 Jahre',
        orbitSub: '4.333 Erdentage',
        temperature: 'ca. −110 °C',
        temperatureSub: 'In den oberen Wolkenschichten',
        moons: '95',
        moonsSub: 'Darunter Io, Europa, Ganymed & Kallisto'
      },
      shortDescription:
        'Jupiter ist der gigantische König der Planeten und besitzt keine feste Oberfläche, sondern riesige Gas- und Wolkenbänder. Seine gewaltige Schwerkraft lenkt sogar viele Kometen ab.',
      specialNote: null,
      funFact:
        'Jupiter dreht sich so rasend schnell, dass ein Tag dort nicht einmal 10 Stunden dauert! Sein Großer Roter Fleck ist ein Wirbelsturm, in den die ganze Erde hineinpasst.',
      visual: {
        swatch: '#f59e0b',
        baseColors: ['#fef3c7', '#e0a96d', '#c26d3a', '#78350f'],
        atmosphereColor: 'rgba(245, 158, 11, 0.2)',
        surfaceStyle: 'jupiter',
        rings: null,
        schematicOrbitFactor: 0.57,
        schematicRadius: 21,
        initialAngleRad: 1.45
      }
    },
    {
      id: 'saturn',
      name: 'Saturn',
      classification: 'Gasriese',
      category: 'gas',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 116460,
        earthDiameterRatio: 9.14,
        distanceMioKm: 1434,
        distanceAU: 9.58,
        orbitalPeriodDays: 10759.22,
        rotationPeriodHours: 10.55,
        retrograde: false,
        axialTiltDeg: 26.73,
        avgTempC: -140,
        moonsCount: 146
      },
      display: {
        diameter: '116.460 km',
        diameterComparison: '9,1× Erde (ohne Ringsystem)',
        distance: '1.434 Mio. km',
        distanceSub: '9,58 AE',
        rotation: '10 Std. 33 Min.',
        rotationSub: 'Schnelle Drehung flacht ihn leicht ab',
        orbit: '29,45 Jahre',
        orbitSub: '10.759 Erdentage',
        temperature: 'ca. −140 °C',
        temperatureSub: 'Eisige Gaswolken',
        moons: '146',
        moonsSub: 'Die meisten bekannten Monde (u. a. Titan)'
      },
      shortDescription:
        'Saturn ist berühmt für sein spektakuläres Ringsystem, das aus Milliarden funkelnder Eis- und Gesteinsbrocken besteht. Wie Jupiter ist er ein gewaltiger Gasriese ohne festen Boden.',
      specialNote: null,
      funFact:
        'Saturn ist im Durchschnitt leichter als Wasser! Gäbe es eine gigantische Badewanne für Planeten, würde Saturn tatsächlich darin schwimmen.',
      visual: {
        swatch: '#fde047',
        baseColors: ['#fef9c3', '#e7cf8b', '#c69f59', '#785a28'],
        atmosphereColor: 'rgba(250, 204, 21, 0.16)',
        surfaceStyle: 'saturn',
        rings: {
          innerRatio: 1.32,
          outerRatio: 2.28,
          tiltRad: 0.36,
          ellipticity: 0.34,
          bands: [
            { start: 1.32, end: 1.52, color: 'rgba(203, 182, 138, 0.42)' },
            { start: 1.54, end: 1.88, color: 'rgba(245, 228, 186, 0.78)' },
            // Schmale Lücke: Cassini-Teilung
            { start: 1.95, end: 2.28, color: 'rgba(222, 204, 165, 0.56)' }
          ]
        },
        schematicOrbitFactor: 0.71,
        schematicRadius: 17.5,
        initialAngleRad: 3.35
      }
    },
    {
      id: 'uranus',
      name: 'Uranus',
      classification: 'Eisriese',
      category: 'ice',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 50724,
        earthDiameterRatio: 3.98,
        distanceMioKm: 2871,
        distanceAU: 19.2,
        orbitalPeriodDays: 30688.5,
        rotationPeriodHours: 17.24,
        retrograde: true,
        axialTiltDeg: 97.77,
        avgTempC: -195,
        moonsCount: 28
      },
      display: {
        diameter: '50.724 km',
        diameterComparison: '4,0× Erde',
        distance: '2.871 Mio. km',
        distanceSub: '19,20 AE',
        rotation: '17 Std. 14 Min.',
        rotationSub: 'Rückläufig & um 98° gekippt',
        orbit: '84,0 Jahre',
        orbitSub: '30.689 Erdentage',
        temperature: 'ca. −195 °C',
        temperatureSub: 'Tiefgekühlte Methan-Atmosphäre',
        moons: '28',
        moonsSub: 'Benannt nach Figuren von Shakespeare'
      },
      shortDescription:
        'Der hellblau schimmernde Eisriese Uranus besteht unter seiner Wolkendecke vor allem aus gefrorenem Wasser, Ammoniak und Methan. Er besitzt außerdem ein zartes, dunkles Ringsystem.',
      specialNote: null,
      funFact:
        'Uranus liegt buchstäblich auf der Seite: Seine Drehachse ist um fast 98° gekippt, sodass er wie eine Kugel über seine Umlaufbahn „rollt“.',
      visual: {
        swatch: '#67e8f9',
        baseColors: ['#ecfeff', '#67e8f9', '#22d3ee', '#0e7490'],
        atmosphereColor: 'rgba(103, 232, 249, 0.28)',
        surfaceStyle: 'uranus',
        rings: {
          innerRatio: 1.48,
          outerRatio: 1.72,
          tiltRad: 1.38,
          ellipticity: 0.24,
          bands: [{ start: 1.5, end: 1.66, color: 'rgba(165, 243, 252, 0.32)' }]
        },
        schematicOrbitFactor: 0.82,
        schematicRadius: 13,
        initialAngleRad: 5.0
      }
    },
    {
      id: 'neptun',
      name: 'Neptun',
      classification: 'Eisriese',
      category: 'ice',
      isDwarfPlanet: false,
      metrics: {
        diameterKm: 49244,
        earthDiameterRatio: 3.86,
        distanceMioKm: 4495,
        distanceAU: 30.05,
        orbitalPeriodDays: 60195,
        rotationPeriodHours: 16.11,
        retrograde: false,
        axialTiltDeg: 28.32,
        avgTempC: -200,
        moonsCount: 16
      },
      display: {
        diameter: '49.244 km',
        diameterComparison: '3,9× Erde',
        distance: '4.495 Mio. km',
        distanceSub: '30,05 AE (äußerster Hauptplanet)',
        rotation: '16 Std. 6 Min.',
        rotationSub: 'Schnelle Drehung treibt Stürme an',
        orbit: '164,8 Jahre',
        orbitSub: '60.195 Erdentage',
        temperature: 'ca. −200 °C',
        temperatureSub: 'Eisig kalt am Rand der Planetenbahn',
        moons: '16',
        moonsSub: 'Größter Mond: Triton'
      },
      shortDescription:
        'Neptun ist der äußerste der acht Hauptplaneten und leuchtet durch Methangas in einem tiefen Königsblau. Er war der erste Planet, der durch reine Mathematik vorhergesagt wurde, bevor man ihn sah.',
      specialNote: null,
      funFact:
        'Auf Neptun toben die schnellsten Winde im gesamten Sonnensystem: Mit über 2.100 km/h rasen dort Stürme schneller als der Schall!',
      visual: {
        swatch: '#3b82f6',
        baseColors: ['#93c5fd', '#3b82f6', '#1d4ed8', '#1e1b4b'],
        atmosphereColor: 'rgba(59, 130, 246, 0.34)',
        surfaceStyle: 'neptune',
        rings: null,
        schematicOrbitFactor: 0.91,
        schematicRadius: 12.6,
        initialAngleRad: 0.35
      }
    },
    {
      id: 'pluto',
      name: 'Pluto',
      classification: 'Zwergplanet',
      category: 'dwarf',
      isDwarfPlanet: true,
      metrics: {
        diameterKm: 2377,
        earthDiameterRatio: 0.19,
        distanceMioKm: 5906,
        distanceAU: 39.48,
        orbitalPeriodDays: 90560,
        rotationPeriodHours: 153.29,
        retrograde: true,
        axialTiltDeg: 122.53,
        avgTempC: -229,
        moonsCount: 5
      },
      display: {
        diameter: '2.377 km',
        diameterComparison: '0,19× Erde (kleiner als der Erdmond)',
        distance: '5.906 Mio. km',
        distanceSub: '39,48 AE im Mittel (Kuipergürtel)',
        rotation: '6,4 Erdentage',
        rotationSub: 'Rückläufig (153,3 Stunden)',
        orbit: '247,9 Jahre',
        orbitSub: '90.560 Erdentage (stark elliptisch)',
        temperature: 'ca. −229 °C',
        temperatureSub: 'Gefrorener Stickstoff & Wassereis',
        moons: '5',
        moonsSub: 'Größter Mond: Charon (halb so groß)'
      },
      shortDescription:
        'Pluto ist eine eisige Welt weit draußen im Kuipergürtel mit Bergen aus steinhartem Wassereis und weiten Ebenen aus gefrorenem Stickstoff. Seine Umlaufbahn ist deutlich länglicher als die der acht Hauptplaneten.',
      specialNote:
        'Seit 2006 verlangt die Internationale Astronomische Union (IAU), dass ein Hauptplanet seine Umlaufbahn von anderen großen Objekten freigeräumt hat. Da Pluto seine Bahn im Kuipergürtel mit vielen weiteren Eisobjekten teilt, zählt er seither offiziell zu den Zwergplaneten.',
      funFact:
        'Auf Pluto schimmert eine riesige helle Eisfläche in Form eines Herzens (Tombaugh Regio) – und der gesamte Zwergplanet ist kleiner als unser eigener Erdmond!',
      visual: {
        swatch: '#c084fc',
        baseColors: ['#f5ebe0', '#d6bfa8', '#9c7860', '#4f3a31'],
        atmosphereColor: 'rgba(192, 132, 252, 0.25)',
        surfaceStyle: 'pluto',
        rings: null,
        schematicOrbitFactor: 1.0,
        schematicRadius: 5.8,
        initialAngleRad: 2.75
      }
    }
  ]);

  const BODY_BY_ID = new Map(CELESTIAL_BODIES.map((body) => [body.id, body]));

  /* ========================================================================
     2. DOM-REFERENZEN & SIMULATIONSZUSTAND
     ======================================================================== */

  const dom = {
    canvas: document.getElementById('solarCanvas'),
    previewCanvas: document.getElementById('previewCanvas'),
    previewSpinBadge: document.getElementById('previewSpinBadge'),
    tooltip: document.getElementById('canvasTooltip'),
    introHint: document.getElementById('introHint'),
    simClockDisplay: document.getElementById('simClockDisplay'),
    modeLegend: document.getElementById('modeLegend'),
    btnModeOverview: document.getElementById('btnModeOverview'),
    btnModeScale: document.getElementById('btnModeScale'),
    btnPlayPause: document.getElementById('btnPlayPause'),
    playPauseIcon: document.getElementById('playPauseIcon'),
    speedSlider: document.getElementById('speedSlider'),
    speedValue: document.getElementById('speedValue'),
    btnReset: document.getElementById('btnReset'),
    bodyDockList: document.getElementById('bodyDockList'),
    infoPanel: document.getElementById('infoPanel'),
    btnClosePanel: document.getElementById('btnClosePanel'),
    btnPrevBody: document.getElementById('btnPrevBody'),
    btnNextBody: document.getElementById('btnNextBody'),
    infoBadge: document.getElementById('infoBadge'),
    infoName: document.getElementById('infoName'),
    infoDescription: document.getElementById('infoDescription'),
    infoSpecialNote: document.getElementById('infoSpecialNote'),
    infoSpecialNoteText: document.getElementById('infoSpecialNoteText'),
    factDiameter: document.getElementById('factDiameter'),
    factDiameterRel: document.getElementById('factDiameterRel'),
    factDistance: document.getElementById('factDistance'),
    factDistanceSub: document.getElementById('factDistanceSub'),
    factRotation: document.getElementById('factRotation'),
    factRotationSub: document.getElementById('factRotationSub'),
    factOrbit: document.getElementById('factOrbit'),
    factOrbitSub: document.getElementById('factOrbitSub'),
    factTemp: document.getElementById('factTemp'),
    factTempSub: document.getElementById('factTempSub'),
    factMoons: document.getElementById('factMoons'),
    factMoonsSub: document.getElementById('factMoonsSub'),
    infoFunFact: document.getElementById('infoFunFact')
  };

  const ctx = dom.canvas.getContext('2d');
  const previewCtx = dom.previewCanvas.getContext('2d');

  const DEFAULT_SLIDER_VALUE = 46;

  const state = {
    mode: 'overview', // 'overview' | 'scale'
    sliderValue: DEFAULT_SLIDER_VALUE,
    lastNonZeroSlider: DEFAULT_SLIDER_VALUE,
    elapsedDays: 0,
    animationClockSec: 0,
    selectedBodyId: null,
    hoveredBodyId: null,
    hasInteracted: false,
    viewportWidth: window.innerWidth,
    viewportHeight: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    orbitAngles: new Map(),
    spinPhases: new Map(),
    hitTargets: [],
    stars: [],
    asteroidBelt: []
  };

  /* ========================================================================
     3. HILFSFUNKTIONEN (ZEITSKALA, FORMATIERUNG, ZUFALL)
     ======================================================================== */

  /**
   * Wandelt den Slider-Wert (0..100) logarithmisch in simulierte Erdentage pro Sekunde um.
   * 0 = Pause, 1 = 0,2 Tage/s (langsam), 100 = 3.650 Tage/s (10 Jahre/s Zeitraffer).
   */
  function sliderToDaysPerSecond(sliderVal) {
    const v = Number(sliderVal);
    if (v <= 0) return 0;
    const minSpeed = 0.2;
    const maxSpeed = 3650;
    const normalized = (v - 1) / 99;
    return minSpeed * Math.pow(maxSpeed / minSpeed, normalized);
  }

  /** Formatiert die aktuelle Simulationsgeschwindigkeit verständlich auf Deutsch. */
  function formatSpeedLabel(daysPerSec) {
    if (daysPerSec <= 0) return 'Pausiert';
    if (daysPerSec < 1) {
      const hours = Math.round(daysPerSec * 24);
      return `${hours} Std./s`;
    }
    if (daysPerSec < 10) {
      return `${daysPerSec.toFixed(1).replace('.', ',')} Tage/s`;
    }
    if (daysPerSec < 365) {
      return `${Math.round(daysPerSec)} Tage/s`;
    }
    const years = daysPerSec / 365.25;
    return `${years.toFixed(1).replace('.', ',')} Jahre/s`;
  }

  /** Formatiert die gesamte verstrichene Simulationszeit. */
  function formatSimClock(totalDays) {
    const roundedDays = Math.floor(totalDays);
    if (roundedDays < 365) {
      return `Simulationszeit: ${roundedDays.toLocaleString('de-DE')} Tage`;
    }
    const years = totalDays / 365.25;
    return `Simulationszeit: ${years.toFixed(1).replace('.', ',')} Erdenjahre`;
  }

  /** Deterministischer Pseudozufallsgenerator für konstante Sterne & Asteroiden. */
  function createSeededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = (1664525 * s + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  /** Initialisiert Winkel, Rotationsphasen und Hintergrund-Elemente. */
  function initSimulationData() {
    resetSimulationAngles();

    // Mehrstufiges Sternenfeld
    const rand = createSeededRandom(20261214);
    state.stars = [];
    for (let i = 0; i < 240; i++) {
      state.stars.push({
        nx: rand(),
        ny: rand(),
        radius: 0.45 + Math.pow(rand(), 2.2) * 1.65,
        alpha: 0.25 + rand() * 0.65,
        twinkleSpeed: 0.6 + rand() * 2.1,
        twinkleOffset: rand() * Math.PI * 2,
        tint: rand() > 0.86 ? '#bae6fd' : rand() > 0.78 ? '#fef08a' : '#f8fafc'
      });
    }

    // Dezenter Asteroidengürtel zwischen Mars und Jupiter
    state.asteroidBelt = [];
    for (let i = 0; i < 130; i++) {
      state.asteroidBelt.push({
        angle: rand() * Math.PI * 2,
        orbitFactor: 0.485 + rand() * 0.036,
        size: 0.6 + rand() * 1.1,
        alpha: 0.16 + rand() * 0.26,
        speedFactor: 0.00028 + rand() * 0.00018
      });
    }
  }

  /** Setzt Umlaufwinkel, Eigenrotationen und Uhr zurück. */
  function resetSimulationAngles() {
    state.elapsedDays = 0;
    for (const body of CELESTIAL_BODIES) {
      state.orbitAngles.set(body.id, body.visual.initialAngleRad);
      state.spinPhases.set(body.id, 0);
    }
  }

  /* ========================================================================
     4. PROZEDURALE HIMMELSKÖRPER-GRAFIK (CANVAS 2D)
     ======================================================================== */

  /**
   * Zeichnet einen Himmelskörper prozedural (Verläufe, Oberflächenmerkmale,
   * Eigenrotation, Ringe und 3D-Schattierung).
   * Wird sowohl im Haupt-Canvas als auch in der Live-Vorschau genutzt.
   */
  function drawCelestialBody(targetCtx, body, cx, cy, radius, spinPhase, options = {}) {
    const { showSpinIndicator = false, isSelected = false, isHovered = false } = options;
    const { visual, metrics } = body;

    targetCtx.save();

    // 1. Atmosphären- oder Korona-Leuchten
    if (visual.atmosphereColor && radius >= 2.2) {
      const glowMult = body.category === 'star' ? 2.45 : 1.55;
      const pulse = body.category === 'star' ? 1 + Math.sin(state.animationClockSec * 2.2) * 0.04 : 1;
      const glowRadius = radius * glowMult * pulse;
      const glowGrad = targetCtx.createRadialGradient(cx, cy, radius * 0.7, cx, cy, glowRadius);
      glowGrad.addColorStop(0, visual.atmosphereColor);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      targetCtx.fillStyle = glowGrad;
      targetCtx.beginPath();
      targetCtx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      targetCtx.fill();
    }

    // 2. Hintere Ringhälfte (Saturn, Uranus)
    if (visual.rings && radius >= 3) {
      drawPlanetaryRings(targetCtx, cx, cy, radius, visual.rings, 'back');
    }

    // 3. Kugel-Grundkörper (geclippt für Oberflächen-Details)
    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    targetCtx.clip();

    // Basis-Farbverlauf
    const lightOffsetX = body.category === 'star' ? 0 : -radius * 0.34;
    const lightOffsetY = body.category === 'star' ? 0 : -radius * 0.34;
    const baseGrad = targetCtx.createRadialGradient(
      cx + lightOffsetX,
      cy + lightOffsetY,
      radius * 0.08,
      cx,
      cy,
      radius * 1.15
    );
    const colors = visual.baseColors;
    baseGrad.addColorStop(0, colors[0]);
    baseGrad.addColorStop(0.38, colors[1]);
    baseGrad.addColorStop(0.76, colors[2]);
    baseGrad.addColorStop(1, colors[3]);
    targetCtx.fillStyle = baseGrad;
    targetCtx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    // Prozedurale, mitrotierende Oberflächendetails (sofern groß genug sichtbar)
    if (radius >= 2.6) {
      drawRotatingSurfaceDetails(targetCtx, body, cx, cy, radius, spinPhase);
    }

    // 3D-Kugelschattierung (außer bei der selbstleuchtenden Sonne)
    if (body.category !== 'star') {
      const shadeGrad = targetCtx.createRadialGradient(
        cx - radius * 0.36,
        cy - radius * 0.36,
        radius * 0.25,
        cx,
        cy,
        radius * 1.05
      );
      shadeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
      shadeGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      shadeGrad.addColorStop(0.84, 'rgba(2, 6, 23, 0.38)');
      shadeGrad.addColorStop(1, 'rgba(2, 6, 23, 0.72)');
      targetCtx.fillStyle = shadeGrad;
      targetCtx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }

    targetCtx.restore(); // Ende Kugel-Clip

    // 4. Vordere Ringhälfte (liegt vor dem Planeten)
    if (visual.rings && radius >= 3) {
      drawPlanetaryRings(targetCtx, cx, cy, radius, visual.rings, 'front');
    }

    // 5. Dezenter Rotations-Indikator (zeigt Drehrichtung & Aktivität)
    if (showSpinIndicator && radius >= 5.5) {
      drawRotationIndicator(targetCtx, cx, cy, radius, spinPhase, metrics.retrograde, isSelected || isHovered);
    }

    // 6. Auswahl- oder Hover-Markierung
    if (isSelected || isHovered) {
      const haloRadius = Math.max(radius + 6, 12);
      targetCtx.save();
      targetCtx.beginPath();
      if (body.isDwarfPlanet) {
        targetCtx.setLineDash([4, 4]);
      }
      targetCtx.arc(cx, cy, haloRadius, 0, Math.PI * 2);
      targetCtx.strokeStyle = isSelected
        ? body.isDwarfPlanet
          ? 'rgba(192, 132, 252, 0.95)'
          : 'rgba(56, 189, 248, 0.95)'
        : 'rgba(226, 232, 240, 0.55)';
      targetCtx.lineWidth = isSelected ? 2 : 1.25;
      targetCtx.stroke();
      targetCtx.restore();
    }

    targetCtx.restore();
  }

  /**
   * Zeichnet die vordere oder hintere Hälfte eines Ringsystems (Saturn, Uranus).
   */
  function drawPlanetaryRings(targetCtx, cx, cy, radius, rings, half) {
    targetCtx.save();
    targetCtx.translate(cx, cy);
    targetCtx.rotate(rings.tiltRad);

    const startAngle = half === 'back' ? Math.PI : 0;
    const endAngle = half === 'back' ? Math.PI * 2 : Math.PI;

    for (const band of rings.bands) {
      const midRadius = ((band.start + band.end) / 2) * radius;
      const thickness = Math.max(1, (band.end - band.start) * radius);
      targetCtx.beginPath();
      targetCtx.ellipse(
        0,
        0,
        midRadius,
        midRadius * rings.ellipticity,
        0,
        startAngle,
        endAngle
      );
      targetCtx.strokeStyle = band.color;
      targetCtx.lineWidth = thickness;
      targetCtx.stroke();
    }

    targetCtx.restore();
  }

  /**
   * Zeichnet prozedurale, durch `spinPhase` wandernde Oberflächenmerkmale
   * (Kontinente, Wolkenbänder, Großer Roter Fleck, Pluto-Herz, Krater, Meridian).
   */
  function drawRotatingSurfaceDetails(targetCtx, body, cx, cy, radius, spinPhase) {
    const style = body.visual.surfaceStyle;
    const tiltRad = ((body.metrics.axialTiltDeg || 0) * Math.PI) / 180;
    // Sanfte optische Neigung (bei Uranus stark gekippt sichtbar)
    const visualTilt = style === 'uranus' ? Math.PI * 0.44 : Math.max(-0.45, Math.min(0.45, tiltRad * 0.5));

    targetCtx.save();
    targetCtx.translate(cx, cy);
    targetCtx.rotate(visualTilt);

    // Normierte horizontale Verschiebung (-1..+1) mit nahtlosem Wrap-Around
    const wrappedPhase = ((spinPhase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const phaseUnit = wrappedPhase / (Math.PI * 2); // 0..1

    // Hilfsfunktion: projiziert Längengrad (0..1) auf sichtbare Vorderseite (-radius..+radius)
    const projectLon = (lonOffset) => {
      const angle = ((phaseUnit + lonOffset) % 1) * Math.PI * 2;
      const z = Math.cos(angle); // > 0 bedeutet auf der sichtbaren Vorderseite
      const x = Math.sin(angle) * radius * 0.92;
      const foreshorten = Math.max(0.15, Math.abs(z));
      return { visible: z > -0.15, x, z, foreshorten };
    };

    if (style === 'sun') {
      // Bewegte Plasmazellen und Sonnenflecken
      for (let i = 0; i < 6; i++) {
        const p = projectLon(i / 6);
        if (!p.visible) continue;
        const y = Math.sin(i * 2.1) * radius * 0.52;
        targetCtx.fillStyle = i % 2 === 0 ? 'rgba(255, 251, 235, 0.28)' : 'rgba(217, 119, 6, 0.34)';
        targetCtx.beginPath();
        targetCtx.ellipse(p.x, y, radius * 0.22 * p.foreshorten, radius * 0.16, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
      // Kleiner dunkler Sonnenfleck
      const spot = projectLon(0.22);
      if (spot.visible && radius > 12) {
        targetCtx.fillStyle = 'rgba(154, 52, 18, 0.48)';
        targetCtx.beginPath();
        targetCtx.ellipse(spot.x, radius * 0.18, radius * 0.08 * spot.foreshorten, radius * 0.06, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'craters') {
      // Merkur: wandernde Krater
      const craters = [
        { lon: 0.1, lat: -0.25, r: 0.22 },
        { lon: 0.38, lat: 0.2, r: 0.18 },
        { lon: 0.65, lat: -0.1, r: 0.25 },
        { lon: 0.85, lat: 0.35, r: 0.16 }
      ];
      for (const c of craters) {
        const p = projectLon(c.lon);
        if (!p.visible) continue;
        targetCtx.fillStyle = 'rgba(41, 37, 36, 0.36)';
        targetCtx.beginPath();
        targetCtx.ellipse(p.x, c.lat * radius, c.r * radius * p.foreshorten, c.r * radius, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'venus') {
      // Dichte, rückläufig ziehende Schwefelsäure-Wolkenbänder
      const bands = [-0.45, -0.15, 0.18, 0.48];
      bands.forEach((lat, idx) => {
        const p = projectLon(idx * 0.27);
        targetCtx.strokeStyle = idx % 2 === 0 ? 'rgba(254, 249, 195, 0.34)' : 'rgba(180, 83, 9, 0.26)';
        targetCtx.lineWidth = Math.max(1.2, radius * 0.18);
        targetCtx.beginPath();
        targetCtx.moveTo(-radius * 1.1, lat * radius);
        targetCtx.quadraticCurveTo(p.x * 0.6, (lat + 0.08) * radius, radius * 1.1, (lat - 0.04) * radius);
        targetCtx.stroke();
      });
    } else if (style === 'earth') {
      // Kontinente (grün-braun) & zarte Wolkenfetzen + Polkappen
      const landmasses = [
        { lon: 0.08, lat: -0.18, rx: 0.34, ry: 0.26 },
        { lon: 0.16, lat: 0.24, rx: 0.2, ry: 0.28 },
        { lon: 0.48, lat: -0.14, rx: 0.42, ry: 0.24 },
        { lon: 0.56, lat: 0.26, rx: 0.24, ry: 0.18 },
        { lon: 0.82, lat: 0.06, rx: 0.22, ry: 0.22 }
      ];
      for (const m of landmasses) {
        const p = projectLon(m.lon);
        if (!p.visible) continue;
        targetCtx.fillStyle = 'rgba(34, 197, 94, 0.72)';
        targetCtx.beginPath();
        targetCtx.ellipse(p.x, m.lat * radius, m.rx * radius * p.foreshorten, m.ry * radius, 0.2, 0, Math.PI * 2);
        targetCtx.fill();
      }
      // Weiße Wolkenbänder (leicht schneller verschoben)
      for (let i = 0; i < 4; i++) {
        const p = projectLon(i * 0.26 + 0.12);
        if (!p.visible) continue;
        targetCtx.fillStyle = 'rgba(248, 250, 252, 0.42)';
        targetCtx.beginPath();
        targetCtx.ellipse(p.x, (i - 1.5) * 0.28 * radius, radius * 0.34 * p.foreshorten, radius * 0.09, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
      // Polkappen
      targetCtx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      targetCtx.beginPath();
      targetCtx.ellipse(0, -radius * 0.92, radius * 0.52, radius * 0.14, 0, 0, Math.PI * 2);
      targetCtx.fill();
    } else if (style === 'mars') {
      // Dunkle Basalt-Gebiete & weiße Nordpolkappe
      const features = [
        { lon: 0.15, lat: 0.05, rx: 0.34, ry: 0.2 },
        { lon: 0.58, lat: -0.14, rx: 0.3, ry: 0.24 },
        { lon: 0.85, lat: 0.22, rx: 0.22, ry: 0.16 }
      ];
      for (const f of features) {
        const p = projectLon(f.lon);
        if (!p.visible) continue;
        targetCtx.fillStyle = 'rgba(124, 45, 18, 0.45)';
        targetCtx.beginPath();
        targetCtx.ellipse(p.x, f.lat * radius, f.rx * radius * p.foreshorten, f.ry * radius, -0.2, 0, Math.PI * 2);
        targetCtx.fill();
      }
      // Nordpol-Eiskappe
      targetCtx.fillStyle = 'rgba(255, 247, 237, 0.72)';
      targetCtx.beginPath();
      targetCtx.ellipse(0, -radius * 0.9, radius * 0.38, radius * 0.12, 0, 0, Math.PI * 2);
      targetCtx.fill();
    } else if (style === 'jupiter') {
      // Charakteristische Gasbänder
      const bands = [
        { lat: -0.62, h: 0.16, color: 'rgba(180, 83, 9, 0.42)' },
        { lat: -0.34, h: 0.18, color: 'rgba(254, 243, 199, 0.5)' },
        { lat: -0.06, h: 0.2, color: 'rgba(194, 65, 12, 0.46)' },
        { lat: 0.24, h: 0.18, color: 'rgba(253, 230, 138, 0.45)' },
        { lat: 0.54, h: 0.18, color: 'rgba(154, 52, 18, 0.45)' }
      ];
      for (const b of bands) {
        targetCtx.fillStyle = b.color;
        targetCtx.fillRect(-radius * 1.1, (b.lat - b.h / 2) * radius, radius * 2.2, b.h * radius);
      }
      // Großer Roter Fleck (rotiert sichtbar über die Planetenfläche!)
      const grs = projectLon(0.15);
      if (grs.visible) {
        targetCtx.fillStyle = 'rgba(220, 38, 38, 0.85)';
        targetCtx.beginPath();
        targetCtx.ellipse(grs.x, radius * 0.26, radius * 0.24 * grs.foreshorten, radius * 0.14, 0, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.strokeStyle = 'rgba(254, 215, 170, 0.65)';
        targetCtx.lineWidth = Math.max(0.8, radius * 0.03);
        targetCtx.stroke();
      }
      // Helle Sturmovale auf der Rückseite
      const oval = projectLon(0.66);
      if (oval.visible) {
        targetCtx.fillStyle = 'rgba(255, 251, 235, 0.52)';
        targetCtx.beginPath();
        targetCtx.ellipse(oval.x, -radius * 0.34, radius * 0.16 * oval.foreshorten, radius * 0.09, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'saturn') {
      // Sanfte goldene Wolkenbänder + dezenter heller Wirbel
      const bands = [
        { lat: -0.5, h: 0.16, color: 'rgba(161, 98, 7, 0.24)' },
        { lat: -0.15, h: 0.22, color: 'rgba(254, 249, 195, 0.38)' },
        { lat: 0.22, h: 0.18, color: 'rgba(180, 120, 45, 0.26)' },
        { lat: 0.55, h: 0.18, color: 'rgba(120, 80, 30, 0.28)' }
      ];
      for (const b of bands) {
        targetCtx.fillStyle = b.color;
        targetCtx.fillRect(-radius * 1.1, (b.lat - b.h / 2) * radius, radius * 2.2, b.h * radius);
      }
      const storm = projectLon(0.32);
      if (storm.visible) {
        targetCtx.fillStyle = 'rgba(254, 252, 232, 0.42)';
        targetCtx.beginPath();
        targetCtx.ellipse(storm.x, -radius * 0.14, radius * 0.18 * storm.foreshorten, radius * 0.08, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'uranus') {
      // Sanfte Eiswolken-Streifen
      targetCtx.fillStyle = 'rgba(207, 250, 254, 0.22)';
      targetCtx.fillRect(-radius * 1.1, -radius * 0.2, radius * 2.2, radius * 0.26);
      const streak = projectLon(0.25);
      if (streak.visible) {
        targetCtx.fillStyle = 'rgba(236, 254, 255, 0.45)';
        targetCtx.beginPath();
        targetCtx.ellipse(streak.x, radius * 0.16, radius * 0.18 * streak.foreshorten, radius * 0.07, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'neptune') {
      // Tiefblaue Sturmbänder + Großer Dunkler Fleck & weiße Zirruswolken
      targetCtx.fillStyle = 'rgba(30, 58, 138, 0.4)';
      targetCtx.fillRect(-radius * 1.1, -radius * 0.35, radius * 2.2, radius * 0.2);
      targetCtx.fillRect(-radius * 1.1, radius * 0.18, radius * 2.2, radius * 0.18);
      const darkSpot = projectLon(0.2);
      if (darkSpot.visible) {
        targetCtx.fillStyle = 'rgba(15, 23, 82, 0.65)';
        targetCtx.beginPath();
        targetCtx.ellipse(darkSpot.x, radius * 0.1, radius * 0.24 * darkSpot.foreshorten, radius * 0.13, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
      const cirrus = projectLon(0.62);
      if (cirrus.visible) {
        targetCtx.fillStyle = 'rgba(224, 242, 254, 0.62)';
        targetCtx.beginPath();
        targetCtx.ellipse(cirrus.x, -radius * 0.24, radius * 0.22 * cirrus.foreshorten, radius * 0.06, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
    } else if (style === 'pluto') {
      // Dunkle Cthulhu-Region & helles Stickstoff-Eisherz (Tombaugh Regio)
      const darkPatch = projectLon(0.72);
      if (darkPatch.visible) {
        targetCtx.fillStyle = 'rgba(87, 47, 36, 0.56)';
        targetCtx.beginPath();
        targetCtx.ellipse(darkPatch.x, radius * 0.12, radius * 0.38 * darkPatch.foreshorten, radius * 0.24, 0, 0, Math.PI * 2);
        targetCtx.fill();
      }
      const heart = projectLon(0.18);
      if (heart.visible) {
        targetCtx.fillStyle = 'rgba(255, 247, 237, 0.85)';
        const hx = heart.x;
        const hr = radius * 0.22;
        targetCtx.beginPath();
        targetCtx.ellipse(hx - hr * 0.45 * heart.foreshorten, -radius * 0.04, hr * 0.72 * heart.foreshorten, hr * 0.85, -0.2, 0, Math.PI * 2);
        targetCtx.ellipse(hx + hr * 0.45 * heart.foreshorten, -radius * 0.04, hr * 0.72 * heart.foreshorten, hr * 0.85, 0.2, 0, Math.PI * 2);
        targetCtx.fill();
      }
    }

    // Dezenter rotierender Nullmeridian-Bogen (macht Eigenrotation bei jedem Planeten ablesbar)
    if (body.category !== 'star' && radius >= 6) {
      const meridian = projectLon(0);
      if (meridian.visible) {
        targetCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        targetCtx.lineWidth = Math.max(0.8, radius * 0.035);
        targetCtx.beginPath();
        targetCtx.ellipse(0, 0, Math.max(0.5, Math.abs(meridian.x)), radius, 0, -Math.PI / 2, Math.PI / 2, meridian.x < 0);
        targetCtx.stroke();
      }
    }

    targetCtx.restore();
  }

  /**
   * Zeichnet einen dezenten Rotations-Indikator (kleiner umlaufender Äquator-Punkt / Bogen),
   * der Eigenrotation und Drehrichtung (prograd vs. rückläufig) sichtbar macht.
   */
  function drawRotationIndicator(targetCtx, cx, cy, radius, spinPhase, isRetrograde, emphasize) {
    const r = radius + 3.2;
    const arcLen = 0.85;
    const start = spinPhase;
    const end = spinPhase + arcLen;

    targetCtx.save();
    targetCtx.strokeStyle = isRetrograde
      ? emphasize
        ? 'rgba(244, 114, 182, 0.9)'
        : 'rgba(244, 114, 182, 0.45)'
      : emphasize
        ? 'rgba(56, 189, 248, 0.9)'
        : 'rgba(148, 163, 184, 0.34)';
    targetCtx.lineWidth = emphasize ? 1.8 : 1.15;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.arc(cx, cy, r, start, end);
    targetCtx.stroke();

    // Kleiner Leuchtpunkt an der Spitze der Drehrichtung
    const tipAngle = isRetrograde ? start : end;
    const tx = cx + Math.cos(tipAngle) * r;
    const ty = cy + Math.sin(tipAngle) * r;
    targetCtx.fillStyle = isRetrograde ? 'rgba(244, 114, 182, 0.92)' : 'rgba(125, 211, 252, 0.9)';
    targetCtx.beginPath();
    targetCtx.arc(tx, ty, emphasize ? 2.1 : 1.35, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
  }

  /* ========================================================================
     5. HINTERGRUND & SZENEN-RENDERING (ÜBERSICHTS- & GRÖSSENVERGLEICH-MODUS)
     ======================================================================== */

  /** Zeichnet tiefdunklen Weltraum-Hintergrund mit dezentem Nebel und funkelndem Sternenfeld. */
  function drawStarfield(width, height) {
    // Tiefes Weltraum-Gradient
    const bgGrad = ctx.createRadialGradient(
      width * 0.48,
      height * 0.5,
      20,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.85
    );
    bgGrad.addColorStop(0, '#0d1735');
    bgGrad.addColorStop(0.5, '#070c1e');
    bgGrad.addColorStop(1, '#030610');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtiler Milchstraßen-Schimmer
    ctx.save();
    const nebula = ctx.createRadialGradient(
      width * 0.25,
      height * 0.22,
      10,
      width * 0.25,
      height * 0.22,
      Math.max(width, height) * 0.45
    );
    nebula.addColorStop(0, 'rgba(56, 189, 248, 0.045)');
    nebula.addColorStop(0.6, 'rgba(99, 102, 241, 0.025)');
    nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Funkelnde Sterne
    for (const s of state.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(state.animationClockSec * s.twinkleSpeed + s.twinkleOffset);
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.nx * width, s.ny * height, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /** Berechnet nutzbaren Bühnenbereich (weicht offener Info-Karte auf Desktop elegant aus). */
  function getUsableStageBounds() {
    const w = state.viewportWidth;
    const h = state.viewportHeight;
    const topPad = w <= 1060 ? 132 : 92;
    const bottomPad = 78;
    const rightPanelOffset = state.selectedBodyId && w > 900 ? 410 : 18;
    const leftPad = 18;

    return {
      left: leftPad,
      right: Math.max(leftPad + 240, w - rightPanelOffset),
      top: topPad,
      bottom: Math.max(topPad + 220, h - bottomPad)
    };
  }

  /**
   * ANSICHTSMODUS 1: ÜBERSICHTS-MODUS
   * Alle Himmelskörper und Bahnen schematisch skaliert, gleichzeitig sichtbar und anklickbar.
   */
  function renderOverviewMode() {
    const bounds = getUsableStageBounds();
    const usableW = bounds.right - bounds.left;
    const usableH = bounds.bottom - bounds.top;

    const centerX = bounds.left + usableW / 2;
    const centerY = bounds.top + usableH / 2;

    // Leicht ovale Perspektive auf Breitbildschirmen für elegante Raumwirkung
    const maxRadiusX = Math.max(120, usableW * 0.46);
    const maxRadiusY = Math.max(110, usableH * 0.45);
    const baseMaxOrbit = Math.min(maxRadiusX, maxRadiusY);
    const ellipseRatioX = Math.min(1.24, Math.max(1.0, maxRadiusX / baseMaxOrbit));
    const ellipseRatioY = 0.94;

    const bodyScale = Math.max(0.62, Math.min(1.18, baseMaxOrbit / 335));

    state.hitTargets = [];

    // 1. Dezenter Asteroidengürtel zwischen Mars und Jupiter
    ctx.save();
    for (const rock of state.asteroidBelt) {
      const rx = baseMaxOrbit * rock.orbitFactor * ellipseRatioX;
      const ry = baseMaxOrbit * rock.orbitFactor * ellipseRatioY;
      const ax = centerX + Math.cos(rock.angle) * rx;
      const ay = centerY + Math.sin(rock.angle) * ry;
      ctx.fillStyle = `rgba(148, 163, 184, ${rock.alpha})`;
      ctx.beginPath();
      ctx.arc(ax, ay, rock.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 2. Umlaufbahnen zeichnen
    for (const body of CELESTIAL_BODIES) {
      if (body.visual.schematicOrbitFactor <= 0) continue;

      const rx = baseMaxOrbit * body.visual.schematicOrbitFactor * ellipseRatioX;
      const ry = baseMaxOrbit * body.visual.schematicOrbitFactor * ellipseRatioY;
      const isFocused = state.selectedBodyId === body.id || state.hoveredBodyId === body.id;

      // Pluto bekommt eine leicht exzentrische, gestrichelte Umlaufbahn (Zwergplanet!)
      const plutoOffsetX = body.isDwarfPlanet ? rx * 0.045 : 0;
      const plutoOffsetY = body.isDwarfPlanet ? -ry * 0.03 : 0;

      ctx.save();
      ctx.beginPath();
      if (body.isDwarfPlanet) {
        ctx.setLineDash([7, 6]);
        ctx.strokeStyle = isFocused ? 'rgba(192, 132, 252, 0.85)' : 'rgba(192, 132, 252, 0.44)';
        ctx.lineWidth = isFocused ? 1.8 : 1.25;
      } else {
        ctx.strokeStyle = isFocused ? 'rgba(56, 189, 248, 0.65)' : 'rgba(148, 163, 184, 0.19)';
        ctx.lineWidth = isFocused ? 1.6 : 1;
      }
      ctx.ellipse(centerX + plutoOffsetX, centerY + plutoOffsetY, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Himmelskörper zeichnen und Hitboxen registrieren
    for (const body of CELESTIAL_BODIES) {
      const orbitFactor = body.visual.schematicOrbitFactor;
      const visualRadius = body.visual.schematicRadius * bodyScale;

      let bx = centerX;
      let by = centerY;

      if (orbitFactor > 0) {
        const rx = baseMaxOrbit * orbitFactor * ellipseRatioX;
        const ry = baseMaxOrbit * orbitFactor * ellipseRatioY;
        const plutoOffsetX = body.isDwarfPlanet ? rx * 0.045 : 0;
        const plutoOffsetY = body.isDwarfPlanet ? -ry * 0.03 : 0;
        const angle = state.orbitAngles.get(body.id) || 0;
        bx = centerX + plutoOffsetX + Math.cos(angle) * rx;
        by = centerY + plutoOffsetY + Math.sin(angle) * ry;
      }

      const spinPhase = state.spinPhases.get(body.id) || 0;
      const isSelected = state.selectedBodyId === body.id;
      const isHovered = state.hoveredBodyId === body.id;

      drawCelestialBody(ctx, body, bx, by, visualRadius, spinPhase, {
        showSpinIndicator: body.category !== 'star',
        isSelected,
        isHovered
      });

      // Beschriftung direkt unter dem Himmelskörper
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = isSelected || isHovered ? '700 12px "Segoe UI", system-ui, sans-serif' : '600 11px "Segoe UI", system-ui, sans-serif';
      const labelY = by + visualRadius + (body.visual.rings ? 9 : 7);
      ctx.fillStyle = body.isDwarfPlanet
        ? isSelected || isHovered
          ? '#f3e8ff'
          : '#d8b4fe'
        : isSelected || isHovered
          ? '#ffffff'
          : 'rgba(226, 232, 240, 0.82)';

      // Leichter dunkler Textschatten für optimale Lesbarkeit
      ctx.shadowColor = 'rgba(2, 6, 23, 0.9)';
      ctx.shadowBlur = 6;
      ctx.fillText(body.name, bx, labelY);

      if (body.isDwarfPlanet) {
        ctx.font = '600 9.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = 'rgba(216, 180, 254, 0.85)';
        ctx.fillText('(Zwergplanet)', bx, labelY + 13);
      }
      ctx.restore();

      state.hitTargets.push({
        id: body.id,
        x: bx,
        y: by,
        visualRadius,
        hitRadius: Math.max(visualRadius + 10, 19)
      });
    }
  }

  /**
   * ANSICHTSMODUS 2: GRÖSSENVERGLEICH-MODUS
   * Zeigt die 8 Planeten und Pluto nebeneinander im EXAKTEN Durchmesser-Verhältnis zueinander
   * sowie den maßstabsgetreuen Sonnenrand links als eindrucksvollen Größenvergleich.
   */
  function renderScaleMode() {
    const bounds = getUsableStageBounds();
    const usableW = bounds.right - bounds.left;
    const usableH = bounds.bottom - bounds.top;

    const planetsAndPluto = CELESTIAL_BODIES.filter((b) => b.category !== 'star');
    const sun = BODY_BY_ID.get('sonne');

    state.hitTargets = [];

    // Kopfzeile im Canvas zur Einordnung des Maßstabs
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.86)';
    ctx.fillText(
      'Exaktes Durchmesser-Verhältnis (Abstände schematisch)',
      bounds.left + usableW / 2,
      bounds.top + 8
    );
    ctx.restore();

    // Platz links für den gigantischen Sonnenrand reservieren
    const sunVisibleWidth = Math.min(74, Math.max(40, usableW * 0.065));
    const lineStartX = bounds.left + sunVisibleWidth + 20;
    const lineEndX = bounds.right - 28;
    const availableLineWidth = Math.max(240, lineEndX - lineStartX);

    // Responsive Mindestabstände & Slotbreiten (passen sich z. B. bei offener Info-Karte an)
    const isCompact = availableLineWidth < 860;
    const minGapPx = isCompact ? 10 : 18;
    const minSlotWidthPx = isCompact ? 34 : 46;

    // Hilfsfunktion: exakte benötigte Gesamtbreite für einen gegebenen Maßstab (pxPerKm)
    const computeRowWidth = (scale) => {
      let total = minGapPx * (planetsAndPluto.length - 1);
      for (const b of planetsAndPluto) {
        const spanMultiplier = b.id === 'saturn' ? 2.32 : 1.0;
        const planetSpanPx = b.metrics.diameterKm * spanMultiplier * scale;
        total += Math.max(minSlotWidthPx, planetSpanPx);
      }
      return total;
    };

    // Größtmöglichen exakten Maßstab per Binärsuche bestimmen, sodass ALLE 9 Körper (Merkur bis Pluto) garantiert passen
    const maxPxPerKmByHeight = (usableH * 0.44) / 139820; // Jupiter max. ~44% der nutzbaren Höhe
    let lowScale = 0.0001;
    let highScale = maxPxPerKmByHeight;
    if (computeRowWidth(highScale) > availableLineWidth) {
      for (let iter = 0; iter < 24; iter++) {
        const mid = (lowScale + highScale) / 2;
        if (computeRowWidth(mid) <= availableLineWidth) {
          lowScale = mid;
        } else {
          highScale = mid;
        }
      }
    } else {
      lowScale = highScale;
    }
    const pxPerKm = lowScale;

    const baselineY = bounds.top + usableH * 0.52;

    // 1. Maßstabsgetreuen Sonnenrand ganz links zeichnen (1.392.700 km Durchmesser!)
    const sunExactRadius = (sun.metrics.diameterKm / 2) * pxPerKm;
    const sunCenterX = bounds.left + sunVisibleWidth - sunExactRadius;
    const sunCenterY = baselineY;
    const sunSpin = state.spinPhases.get('sonne') || 0;
    const isSunSelected = state.selectedBodyId === 'sonne';
    const isSunHovered = state.hoveredBodyId === 'sonne';

    ctx.save();
    // Clip sauber zwischen Top-HUD und unterer Legende/Dock
    ctx.beginPath();
    ctx.rect(0, bounds.top - 4, state.viewportWidth, usableH - 18);
    ctx.clip();

    // Korona der Sonne
    const coronaGrad = ctx.createRadialGradient(
      sunCenterX,
      sunCenterY,
      sunExactRadius * 0.96,
      sunCenterX,
      sunCenterY,
      sunExactRadius + 50
    );
    coronaGrad.addColorStop(0, 'rgba(251, 191, 36, 0.52)');
    coronaGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
    coronaGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coronaGrad;
    ctx.beginPath();
    ctx.arc(sunCenterX, sunCenterY, sunExactRadius + 50, 0, Math.PI * 2);
    ctx.fill();

    // Sonnenkugel im exakten Maßstab
    const sunFill = ctx.createRadialGradient(
      sunCenterX + sunExactRadius * 0.82,
      sunCenterY - sunExactRadius * 0.08,
      10,
      sunCenterX,
      sunCenterY,
      sunExactRadius
    );
    sunFill.addColorStop(0, '#fffbeb');
    sunFill.addColorStop(0.55, '#fde047');
    sunFill.addColorStop(0.88, '#f59e0b');
    sunFill.addColorStop(1, '#ea580c');
    ctx.fillStyle = sunFill;
    ctx.beginPath();
    ctx.arc(sunCenterX, sunCenterY, sunExactRadius, 0, Math.PI * 2);
    ctx.fill();

    // Subtile rotierende Sonnen-Oberflächenstruktur am Rand
    ctx.save();
    ctx.beginPath();
    ctx.arc(sunCenterX, sunCenterY, sunExactRadius, 0, Math.PI * 2);
    ctx.clip();
    const flareY = Math.sin(sunSpin * 2.5) * usableH * 0.2;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.22)';
    ctx.beginPath();
    ctx.arc(bounds.left + sunVisibleWidth - 24, baselineY + flareY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (isSunSelected || isSunHovered) {
      ctx.strokeStyle = isSunSelected ? 'rgba(56, 189, 248, 0.95)' : 'rgba(255, 255, 255, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(sunCenterX, sunCenterY, sunExactRadius + 3, -0.5, 0.5);
      ctx.stroke();
    }
    ctx.restore();

    // Kontrastreiche Beschriftungs-Plakette für den Sonnenrand
    ctx.save();
    const badgeX = bounds.left + 8;
    const badgeY = bounds.top + 32;
    const badgeW = 114;
    const badgeH = 44;
    ctx.fillStyle = 'rgba(7, 12, 26, 0.84)';
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('Sonne', badgeX + 10, badgeY + 7);
    ctx.font = '600 10px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('109× Erde (Maßstab)', badgeX + 10, badgeY + 23);
    ctx.restore();

    // Hitbox für den sichtbaren Sonnenrand
    state.hitTargets.push({
      id: 'sonne',
      x: bounds.left + sunVisibleWidth * 0.5,
      y: baselineY,
      visualRadius: sunVisibleWidth * 0.5,
      hitRadius: Math.max(46, sunVisibleWidth * 0.72),
      isSunLimb: true,
      limbRightX: bounds.left + sunVisibleWidth + 8,
      limbTopY: bounds.top,
      limbBottomY: bounds.bottom - 18
    });

    // 2. Exakte Größen und horizontale Slots für alle 8 Planeten + Pluto berechnen
    const layoutItems = planetsAndPluto.map((body) => {
      const exactRadius = (body.metrics.diameterKm / 2) * pxPerKm;
      const horizontalExtent = body.id === 'saturn' ? exactRadius * 2.32 : exactRadius;
      const slotWidth = Math.max(minSlotWidthPx, horizontalExtent * 2);
      return {
        body,
        exactRadius,
        horizontalExtent,
        slotWidth
      };
    });

    const totalSlotsWidth =
      layoutItems.reduce((sum, item) => sum + item.slotWidth, 0) + minGapPx * (layoutItems.length - 1);
    const extraSpread = Math.max(0, availableLineWidth - totalSlotsWidth);
    const dynamicGap = minGapPx + extraSpread / (planetsAndPluto.length + 1);

    let cursorX = lineStartX + extraSpread / (planetsAndPluto.length + 1);

    // Dezente Äquator-Vergleichslinie
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(lineStartX - 10, baselineY);
    ctx.lineTo(lineEndX + 10, baselineY);
    ctx.stroke();
    ctx.restore();

    // 3. Planeten & Pluto im exakten Maßstab zeichnen
    layoutItems.forEach((item, index) => {
      const { body, exactRadius, slotWidth } = item;
      const cx = cursorX + slotWidth / 2;
      const cy = baselineY;
      cursorX += slotWidth + dynamicGap;

      const spinPhase = state.spinPhases.get(body.id) || 0;
      const isSelected = state.selectedBodyId === body.id;
      const isHovered = state.hoveredBodyId === body.id;

      // Visueller Radius ist streng maßstabsgetreu! (Mindestwert 1.4px nur bei extrem winzigem Fenster)
      const drawRadius = Math.max(1.4, exactRadius);

      // Für sehr kleine Körper (z. B. Merkur, Mars, Pluto) dezente Markierungshilfe zeichnen
      if (drawRadius < 7) {
        ctx.save();
        ctx.beginPath();
        if (body.isDwarfPlanet) ctx.setLineDash([3, 3]);
        ctx.arc(cx, cy, Math.max(drawRadius + 5, 8.5), 0, Math.PI * 2);
        ctx.strokeStyle = body.isDwarfPlanet
          ? 'rgba(192, 132, 252, 0.5)'
          : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      drawCelestialBody(ctx, body, cx, cy, drawRadius, spinPhase, {
        showSpinIndicator: drawRadius >= 9,
        isSelected,
        isHovered
      });

      // Saubere Beschriftungen: Kleine innere Planeten leicht versetzt (oben/unten) für null Überlappung
      const placeAbove = drawRadius < 18 && index % 2 === 1;
      const stemBaseOffset = Math.max(drawRadius + 10, 16);
      const labelAnchorY = placeAbove
        ? cy - Math.max(stemBaseOffset + 34, 62)
        : cy + Math.max(drawRadius + 24, 58);

      ctx.save();
      // Feine Verbindungslinie vom Körper zur Beschriftung
      ctx.strokeStyle = body.isDwarfPlanet
        ? 'rgba(192, 132, 252, 0.45)'
        : isSelected || isHovered
          ? 'rgba(56, 189, 248, 0.7)'
          : 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (placeAbove) {
        ctx.moveTo(cx, cy - stemBaseOffset);
        ctx.lineTo(cx, labelAnchorY + 26);
      } else {
        ctx.moveTo(cx, cy + stemBaseOffset);
        ctx.lineTo(cx, labelAnchorY - 6);
      }
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.shadowColor = 'rgba(2, 6, 23, 0.95)';
      ctx.shadowBlur = 6;

      // Planetenname
      ctx.font = isSelected || isHovered ? '700 12.5px "Segoe UI", system-ui, sans-serif' : '600 11.5px "Segoe UI", system-ui, sans-serif';
      ctx.fillStyle = body.isDwarfPlanet
        ? '#e9d5ff'
        : isSelected || isHovered
          ? '#ffffff'
          : '#e2e8f0';
      const titleY = placeAbove ? labelAnchorY - 12 : labelAnchorY;
      ctx.fillText(body.name, cx, titleY);

      // Durchmesser + Zwergplanet-Hinweis
      ctx.font = '500 10px "Consolas", monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.92)';
      ctx.fillText(body.display.diameter, cx, titleY + 14);

      if (body.isDwarfPlanet) {
        ctx.font = '700 9.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = '#c084fc';
        ctx.fillText('Zwergplanet', cx, titleY + 27);
      }
      ctx.restore();

      state.hitTargets.push({
        id: body.id,
        x: cx,
        y: cy,
        visualRadius: drawRadius,
        hitRadius: Math.max(drawRadius + 12, 24)
      });
    });

    // 4. Maßstabsleiste (Scale Bar) unten rechts im Bühnenbereich
    const scaleKm = pxPerKm * 50000 >= 55 ? 50000 : 100000;
    const scalePx = scaleKm * pxPerKm;
    const barX = bounds.right - scalePx - 28;
    const barY = bounds.bottom - 22;

    if (scalePx >= 28 && barX > bounds.left + 120) {
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(barX, barY - 5);
      ctx.lineTo(barX, barY);
      ctx.lineTo(barX + scalePx, barY);
      ctx.lineTo(barX + scalePx, barY - 5);
      ctx.stroke();

      ctx.font = '600 10.5px "Consolas", monospace';
      ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`Maßstab: ${scaleKm.toLocaleString('de-DE')} km`, barX + scalePx / 2, barY - 6);
      ctx.restore();
    }
  }

  /** Zeichnet die Live-Vorschau des ausgewählten Himmelskörpers in der Info-Karte. */
  function renderPreviewCanvas() {
    if (!state.selectedBodyId) return;
    const body = BODY_BY_ID.get(state.selectedBodyId);
    if (!body) return;

    const width = 220;
    const height = 158;
    previewCtx.clearRect(0, 0, width, height);

    // Zarter Hintergrund-Sternenglanz in der Vorschau
    previewCtx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    const dots = [
      [24, 28, 1.1],
      [188, 34, 1.3],
      [42, 128, 0.9],
      [198, 114, 1.1],
      [152, 22, 0.8],
      [20, 82, 0.8]
    ];
    for (const [dx, dy, dr] of dots) {
      previewCtx.beginPath();
      previewCtx.arc(dx, dy, dr, 0, Math.PI * 2);
      previewCtx.fill();
    }

    const previewRadius = body.visual.rings ? 36 : 48;
    const spinPhase = state.spinPhases.get(body.id) || 0;

    drawCelestialBody(previewCtx, body, width / 2, height / 2, previewRadius, spinPhase, {
      showSpinIndicator: body.category !== 'star',
      isSelected: false,
      isHovered: false
    });
  }

  /* ========================================================================
     6. HAUPT-ANIMATIONSSCHLEIFE
     ======================================================================== */

  let lastFrameTime = performance.now();

  function tick(now) {
    const dtSec = Math.min(0.05, Math.max(0, (now - lastFrameTime) / 1000));
    lastFrameTime = now;
    state.animationClockSec += dtSec;

    const daysPerSec = sliderToDaysPerSecond(state.sliderValue);
    const deltaDays = daysPerSec * dtSec;

    if (deltaDays > 0) {
      state.elapsedDays += deltaDays;

      // Komprimierte visuelle Rotationsgeschwindigkeit bei starkem Zeitraffer,
      // damit Eigenrotation flüssig lesbar bleibt und relative Geschwindigkeit + Richtung stimmen.
      const effectiveSpinDaysPerSec =
        daysPerSec <= 1 ? daysPerSec : 1 + Math.log1p(daysPerSec - 1) * 0.48;

      for (const body of CELESTIAL_BODIES) {
        // 1. Realistisches Umlaufgeschwindigkeits-Verhältnis: ω = 2π / Umlaufzeit(Tage)
        if (body.metrics.orbitalPeriodDays) {
          const prevAngle = state.orbitAngles.get(body.id) || 0;
          const deltaAngle = (deltaDays / body.metrics.orbitalPeriodDays) * Math.PI * 2;
          state.orbitAngles.set(body.id, (prevAngle + deltaAngle) % (Math.PI * 2));
        }

        // 2. Eigenrotation (Tageslänge & Drehrichtung prograd/rückläufig)
        const dir = body.metrics.retrograde ? -1 : 1;
        const rotationsPerEarthDay = 24 / body.metrics.rotationPeriodHours;
        // Sanfte Sichtbarkeits-Untergrenze für extrem langsame Dreher (Venus/Merkur), damit Drehung erlebbar bleibt
        const visualRate = Math.sign(rotationsPerEarthDay) * Math.max(0.06, Math.pow(rotationsPerEarthDay, 0.55));
        const prevSpin = state.spinPhases.get(body.id) || 0;
        const deltaSpin = dir * visualRate * effectiveSpinDaysPerSec * dtSec * 1.15;
        state.spinPhases.set(body.id, prevSpin + deltaSpin);
      }

      // Asteroidengürtel sanft mitdrehen
      for (const rock of state.asteroidBelt) {
        rock.angle = (rock.angle + rock.speedFactor * deltaDays) % (Math.PI * 2);
      }

      dom.simClockDisplay.textContent = formatSimClock(state.elapsedDays);
    }

    // Szene rendern
    drawStarfield(state.viewportWidth, state.viewportHeight);
    if (state.mode === 'overview') {
      renderOverviewMode();
    } else {
      renderScaleMode();
    }

    if (state.selectedBodyId) {
      renderPreviewCanvas();
    }

    requestAnimationFrame(tick);
  }

  /* ========================================================================
     7. UI-STEUERUNG, INFO-KARTE & INTERAKTION
     ======================================================================== */

  /** Baut die untere Schnellauswahl-Leiste (Dock) aus der zentralen Datenstruktur. */
  function buildBodyDock() {
    const fragment = document.createDocumentFragment();
    for (const body of CELESTIAL_BODIES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `dock-pill${body.isDwarfPlanet ? ' dock-pill--dwarf' : ''}`;
      btn.dataset.bodyId = body.id;
      btn.setAttribute('aria-label', `${body.name} (${body.classification}) auswählen`);

      const swatch = document.createElement('span');
      swatch.className = 'dock-pill__swatch';
      swatch.style.backgroundColor = body.visual.swatch;
      swatch.style.boxShadow = `0 0 8px ${body.visual.swatch}`;

      const label = document.createElement('span');
      label.textContent = body.name;

      btn.appendChild(swatch);
      btn.appendChild(label);

      if (body.isDwarfPlanet) {
        const tag = document.createElement('span');
        tag.className = 'dock-pill__tag';
        tag.textContent = 'Zwerg';
        btn.appendChild(tag);
      }

      btn.addEventListener('click', () => selectBody(body.id));
      fragment.appendChild(btn);
    }
    dom.bodyDockList.innerHTML = '';
    dom.bodyDockList.appendChild(fragment);
  }

  /** Aktualisiert den aktiven Zustand im Dock. */
  function syncDockSelection() {
    const pills = dom.bodyDockList.querySelectorAll('.dock-pill');
    for (const pill of pills) {
      const active = pill.dataset.bodyId === state.selectedBodyId;
      pill.classList.toggle('is-selected', active);
      pill.setAttribute('aria-pressed', String(active));
    }
  }

  /** Öffnet die Info-Karte für den gewählten Himmelskörper und füllt alle Felder. */
  function selectBody(bodyId) {
    const body = BODY_BY_ID.get(bodyId);
    if (!body) return;

    state.selectedBodyId = body.id;
    if (!state.hasInteracted) {
      state.hasInteracted = true;
      dom.introHint.classList.add('is-hidden');
    }

    // Klassifizierungs-Badge aktualisieren
    dom.infoBadge.textContent = body.classification;
    dom.infoBadge.className = `classification-badge classification-badge--${body.category}`;

    dom.infoName.textContent = body.name;
    dom.infoDescription.textContent = body.shortDescription;

    // Zwergplanet-Hinweis (Pluto)
    if (body.specialNote) {
      dom.infoSpecialNote.hidden = false;
      dom.infoSpecialNoteText.textContent = body.specialNote;
    } else {
      dom.infoSpecialNote.hidden = true;
      dom.infoSpecialNoteText.textContent = '';
    }

    // Eckdaten füllen
    dom.factDiameter.textContent = body.display.diameter;
    dom.factDiameterRel.textContent = body.display.diameterComparison;
    dom.factDistance.textContent = body.display.distance;
    dom.factDistanceSub.textContent = body.display.distanceSub;
    dom.factRotation.textContent = body.display.rotation;
    dom.factRotationSub.textContent = body.display.rotationSub;
    dom.factOrbit.textContent = body.display.orbit;
    dom.factOrbitSub.textContent = body.display.orbitSub;
    dom.factTemp.textContent = body.display.temperature;
    dom.factTempSub.textContent = body.display.temperatureSub;
    dom.factMoons.textContent = body.display.moons;
    dom.factMoonsSub.textContent = body.display.moonsSub;
    dom.infoFunFact.textContent = body.funFact;

    // Rotations-Badge in der Live-Vorschau
    const spinArrow = body.metrics.retrograde ? '↺ rückläufig' : '↻ Eigenrotation';
    dom.previewSpinBadge.textContent = `${spinArrow} · ${body.display.rotation}`;

    dom.infoPanel.classList.add('is-open');
    dom.infoPanel.setAttribute('aria-hidden', 'false');
    const panelBody = dom.infoPanel.querySelector('.info-panel__body');
    if (panelBody) {
      panelBody.scrollTop = 0;
    }
    syncDockSelection();
  }

  /** Schließt die Info-Karte. */
  function closeInfoPanel() {
    state.selectedBodyId = null;
    dom.infoPanel.classList.remove('is-open');
    dom.infoPanel.setAttribute('aria-hidden', 'true');
    syncDockSelection();
  }

  /** Blättert in der Info-Karte zum vorherigen oder nächsten Himmelskörper. */
  function stepSelectedBody(direction) {
    const currentIndex = CELESTIAL_BODIES.findIndex((b) => b.id === state.selectedBodyId);
    const startIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = (startIndex + direction + CELESTIAL_BODIES.length) % CELESTIAL_BODIES.length;
    selectBody(CELESTIAL_BODIES[nextIndex].id);
  }

  /** Wechselt zwischen Übersichts-Modus und Größenvergleich-Modus. */
  function setViewMode(mode) {
    if (mode !== 'overview' && mode !== 'scale') return;
    state.mode = mode;

    const isOverview = mode === 'overview';
    dom.btnModeOverview.classList.toggle('is-active', isOverview);
    dom.btnModeOverview.setAttribute('aria-selected', String(isOverview));
    dom.btnModeScale.classList.toggle('is-active', !isOverview);
    dom.btnModeScale.setAttribute('aria-selected', String(!isOverview));

    // Legende an den aktiven Modus anpassen
    if (isOverview) {
      dom.modeLegend.innerHTML = `
        <span class="legend-chip__item">
          <span class="legend-line legend-line--solid" aria-hidden="true"></span>
          Planetenbahn
        </span>
        <span class="legend-chip__item">
          <span class="legend-line legend-line--dashed" aria-hidden="true"></span>
          Zwergplanet (Pluto)
        </span>
        <span class="legend-chip__item">
          <span class="legend-dot-spin" aria-hidden="true"></span>
          Eigenrotation
        </span>
      `;
    } else {
      dom.modeLegend.innerHTML = `
        <span class="legend-chip__item">
          <span class="legend-line legend-line--solid" aria-hidden="true"></span>
          Korrektes Durchmesser-Verhältnis
        </span>
        <span class="legend-chip__item">
          <span class="legend-line legend-line--dashed" aria-hidden="true"></span>
          Zwergplanet (Pluto)
        </span>
      `;
    }
  }

  /** Aktualisiert die Geschwindigkeit über Slider oder Pause-Button. */
  function setSliderSpeed(newValue) {
    const clamped = Math.max(0, Math.min(100, Math.round(Number(newValue))));
    state.sliderValue = clamped;
    if (clamped > 0) {
      state.lastNonZeroSlider = clamped;
    }
    dom.speedSlider.value = String(clamped);

    const daysPerSec = sliderToDaysPerSecond(clamped);
    dom.speedValue.textContent = formatSpeedLabel(daysPerSec);

    const isPaused = clamped === 0;
    dom.playPauseIcon.textContent = isPaused ? '▶' : '❚❚';
    dom.btnPlayPause.setAttribute('aria-label', isPaused ? 'Simulation fortsetzen' : 'Simulation pausieren');
  }

  /** Schaltet zwischen Pause und Abspielen um. */
  function togglePlayPause() {
    if (state.sliderValue === 0) {
      setSliderSpeed(state.lastNonZeroSlider || DEFAULT_SLIDER_VALUE);
    } else {
      setSliderSpeed(0);
    }
  }

  /** Setzt Simulation, Geschwindigkeit und Startpositionen zurück. */
  function resetSimulation() {
    resetSimulationAngles();
    setSliderSpeed(DEFAULT_SLIDER_VALUE);
    dom.simClockDisplay.textContent = formatSimClock(0);
  }

  /* ========================================================================
     8. HIT-TESTING & POINTER-EREIGNISSE AUF DEM CANVAS
     ======================================================================== */

  /** Ermittelt den Himmelskörper unter den angegebenen Canvas-Koordinaten. */
  function findBodyAtPoint(x, y) {
    let bestMatch = null;
    let bestDist = Infinity;

    for (const target of state.hitTargets) {
      if (target.isSunLimb) {
        if (x <= target.limbRightX && y >= target.limbTopY && y <= target.limbBottomY) {
          return target.id;
        }
        continue;
      }

      const dx = x - target.x;
      const dy = y - target.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= target.hitRadius && dist < bestDist) {
        bestDist = dist;
        bestMatch = target.id;
      }
    }
    return bestMatch;
  }

  function handleCanvasPointerMove(event) {
    const rect = dom.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const hitId = findBodyAtPoint(x, y);

    state.hoveredBodyId = hitId;
    dom.canvas.style.cursor = hitId ? 'pointer' : 'default';

    if (hitId) {
      const body = BODY_BY_ID.get(hitId);
      dom.tooltip.innerHTML = `
        <strong>${body.name}</strong>
        <span class="canvas-tooltip__sub">${body.classification} · ${body.display.diameter}</span>
      `;
      dom.tooltip.hidden = false;

      // Tooltip sicher im sichtbaren Viewport halten
      const tooltipX = Math.min(window.innerWidth - 190, Math.max(12, event.clientX));
      const tooltipY = Math.min(window.innerHeight - 60, Math.max(70, event.clientY));
      dom.tooltip.style.left = `${tooltipX}px`;
      dom.tooltip.style.top = `${tooltipY}px`;
    } else {
      dom.tooltip.hidden = true;
    }
  }

  function handleCanvasClick(event) {
    const rect = dom.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const hitId = findBodyAtPoint(x, y);

    if (hitId) {
      selectBody(hitId);
    }
  }

  /* ========================================================================
     9. CANVAS-GRÖSSENANPASSUNG (HIGH-DPI) & EVENT-BINDUNG
     ======================================================================== */

  function resizeCanvases() {
    state.viewportWidth = window.innerWidth;
    state.viewportHeight = window.innerHeight;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    dom.canvas.width = Math.round(state.viewportWidth * state.dpr);
    dom.canvas.height = Math.round(state.viewportHeight * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    // Vorschau-Canvas ebenfalls für scharfe HiDPI-Darstellung konfigurieren
    dom.previewCanvas.width = Math.round(220 * state.dpr);
    dom.previewCanvas.height = Math.round(158 * state.dpr);
    previewCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function bindEvents() {
    window.addEventListener('resize', resizeCanvases);

    dom.canvas.addEventListener('pointermove', handleCanvasPointerMove);
    dom.canvas.addEventListener('pointerleave', () => {
      state.hoveredBodyId = null;
      dom.tooltip.hidden = true;
      dom.canvas.style.cursor = 'default';
    });
    dom.canvas.addEventListener('click', handleCanvasClick);

    dom.btnModeOverview.addEventListener('click', () => setViewMode('overview'));
    dom.btnModeScale.addEventListener('click', () => setViewMode('scale'));

    dom.btnPlayPause.addEventListener('click', togglePlayPause);
    dom.speedSlider.addEventListener('input', (e) => setSliderSpeed(e.target.value));
    dom.btnReset.addEventListener('click', resetSimulation);

    dom.btnClosePanel.addEventListener('click', closeInfoPanel);
    dom.btnPrevBody.addEventListener('click', () => stepSelectedBody(-1));
    dom.btnNextBody.addEventListener('click', () => stepSelectedBody(1));

    // Tastaturkürzel: Escape schließt Info-Karte, Pfeiltasten blättern, Leertaste pausiert
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.selectedBodyId) {
        closeInfoPanel();
      } else if (e.key === 'ArrowRight' && state.selectedBodyId) {
        stepSelectedBody(1);
      } else if (e.key === 'ArrowLeft' && state.selectedBodyId) {
        stepSelectedBody(-1);
      } else if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        togglePlayPause();
      }
    });
  }

  /* ========================================================================
     10. START DER ANWENDUNG
     ======================================================================== */

  function bootstrap() {
    initSimulationData();
    buildBodyDock();
    resizeCanvases();
    setSliderSpeed(DEFAULT_SLIDER_VALUE);
    setViewMode('overview');
    bindEvents();
    requestAnimationFrame(tick);
  }

  bootstrap();
})();
