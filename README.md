# Wordle Helper

Ein TypeScript-Tool, das beim Lösen von Wordle-Rätseln hilft.

## Installation

```bash
npm install
```

## Verwendung

### Entwicklungsmodus

```bash
npm start
```

### Produktionsmodus

```bash
npm run build
node dist/index.js
```

## Funktionen

1. **Neues Spiel starten**: Initialisiert ein neues Wordle-Spiel und gibt den ersten Wortvorschlag
2. **Hinweis eingeben**: Verarbeitet deine Eingaben und filtert die möglichen Lösungen
3. **Intelligente Vorschläge**: Nutzt optimierte Startwörter und filtert basierend auf deinen Hinweisen

## Eingabeformat

Wenn du einen Hinweis eingibst, verwende folgendes Format:

```bash
<wort> <feedback>
```

Beispiel: `slate gygxx`

### Feedback-Zeichen

- `g` = Grün (richtige Position)
- `y` = Gelb (im Wort, aber falsche Position)
- `x` = Grau (nicht im Wort)

## Beispiel

```bash
=== WORDLE HELPER GESTARTET ===
Dieses Tool hilft dir beim Lösen von Wordle-Rätseln!

--- WORDLE HELPER ---
1: Neues Spiel starten
2: Hinweis eingeben
3: Beenden
Was möchtest du tun?: 1

=== NEUES SPIEL GESTARTET ===
Erster Vorschlag: SLATE
Gib das Wort ein und das Feedback (g=grün, y=gelb, x=grau)
Beispiel: slate gygxx

--- WORDLE HELPER ---
1: Neues Spiel starten
2: Hinweis eingeben
3: Beenden
Was möchtest du tun?: 2
Gib deinen letzten Versuch und das Feedback ein (z.B. "slate gygxx"): slate xygxx

Mögliche Wörter übrig: 124
Nächster Vorschlag: ROUND
```

## Algorithmus

Das Tool verwendet eine intelligente Filterung basierend auf:

- Optimierten Startwörtern (slate, round, chimp)
- Ausschluss unmöglicher Wörter basierend auf dem Feedback
- Berücksichtigung von Buchstabenpositionen und -häufigkeiten
