import * as readline from 'readline';
import { GuessResult, WordList } from './types';
import { WORD_LIST } from './words';

class Main {
  START_WORDS = ['slate', 'round', 'chimp'];

  CLI_OPTIONS = {
    '1': 'Neues Spiel starten',
    '2': 'Hinweis eingeben',
    '3': 'Beenden',
  };

  private currentWord: string | null = null;

  private previousGuesses: GuessResult[][] = [];

  private possibleWords: WordList = [];
  private rl: readline.Interface;

  constructor() {
    this.possibleWords = [...WORD_LIST];
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  private question(prompt: string): Promise<string> {
    return new Promise((resolve) => {
      this.rl.question(prompt, resolve);
    });
  }

  /**
   * Filtert die Wortliste basierend auf den bisherigen Hinweisen
   */
  private filterWords(words: WordList, guesses: GuessResult[][]): WordList {
    return words.filter((word) => {
      return guesses.every((guess) => {
        return guess.every((g, i) => {
          const letter = g.letter;
          if (g.feedback === 'green') {
            return word[i] === letter;
          }
          if (g.feedback === 'yellow') {
            return word.includes(letter) && word[i] !== letter;
          }
          if (g.feedback === 'grey') {
            // Falls der Buchstabe schon grün/gelb woanders ist, darf er vorkommen
            const isLetterElsewhere = guess.some(
              (x, idx) =>
                x.letter === letter &&
                (x.feedback === 'green' || x.feedback === 'yellow') &&
                idx !== i
            );
            return isLetterElsewhere
              ? word[i] !== letter
              : !word.includes(letter);
          }
          return true;
        });
      });
    });
  }

  /**
   * Wählt den nächsten Vorschlag
   */
  private getNextGuess(
    guesses: GuessResult[][],
    possibleWords: WordList
  ): string {
    // Falls wir noch Startwörter übrig haben, nimm das nächste
    for (const start of this.START_WORDS) {
      if (!guesses.some((g) => g.map((x) => x.letter).join('') === start)) {
        return start;
      }
    }
    // Sonst nimm das erste mögliche Wort
    return possibleWords[0];
  }

  /**
   * Parst die Eingabe des Benutzers für einen Hinweis
   */
  private parseGuessInput(input: string): GuessResult[] | null {
    const parts = input.trim().split(' ');
    if (parts.length !== 2) {
      console.log('Ungültige Eingabe. Format: <wort> <feedback>');
      console.log('Beispiel: slate gyggg (g=grün, y=gelb, x=grau)');
      return null;
    }

    const word = parts[0].toLowerCase();
    const feedback = parts[1].toLowerCase();

    if (word.length !== 5 || feedback.length !== 5) {
      console.log('Wort und Feedback müssen jeweils 5 Zeichen haben.');
      return null;
    }

    const result: GuessResult[] = [];
    for (let i = 0; i < 5; i++) {
      const letter = word[i];
      const feedbackChar = feedback[i];

      let feedbackType: 'green' | 'yellow' | 'grey';
      if (feedbackChar === 'g') {
        feedbackType = 'green';
      } else if (feedbackChar === 'y') {
        feedbackType = 'yellow';
      } else if (feedbackChar === 'x') {
        feedbackType = 'grey';
      } else {
        console.log(
          `Ungültiges Feedback-Zeichen: ${feedbackChar}. Verwende g/y/x.`
        );
        return null;
      }

      result.push({ letter, feedback: feedbackType });
    }

    return result;
  }

  /**
   * Startet ein neues Spiel
   */
  private startNewGame(): void {
    console.log('\n=== NEUES SPIEL GESTARTET ===');
    this.currentWord = null;
    this.previousGuesses = [];
    this.possibleWords = [...WORD_LIST];

    const suggestion = this.getNextGuess(
      this.previousGuesses,
      this.possibleWords
    );
    console.log(`Erster Vorschlag: ${suggestion.toUpperCase()}`);
    console.log('Gib das Wort ein und das Feedback (g=grün, y=gelb, x=grau)');
    console.log('Beispiel: slate gygxx');
  }

  /**
   * Verarbeitet einen Hinweis
   */
  private async processHint(): Promise<void> {
    if (this.possibleWords.length === 0) {
      console.log('Keine möglichen Wörter mehr! Starte ein neues Spiel.');
      return;
    }

    const input = await this.question(
      'Gib deinen letzten Versuch und das Feedback ein (z.B. "slate gygxx"): '
    );
    if (!input) {
      console.log('Eingabe abgebrochen.');
      return;
    }

    const guess = this.parseGuessInput(input);
    if (!guess) {
      return;
    }

    this.previousGuesses.push(guess);
    this.possibleWords = this.filterWords(
      this.possibleWords,
      this.previousGuesses
    );

    console.log(`\nMögliche Wörter übrig: ${this.possibleWords.length}`);

    if (this.possibleWords.length === 0) {
      console.log('Keine passenden Wörter gefunden! Überprüfe deine Eingaben.');
      return;
    }

    if (this.possibleWords.length === 1) {
      console.log(
        `Das gesuchte Wort ist: ${this.possibleWords[0].toUpperCase()}`
      );
      return;
    }

    if (this.possibleWords.length <= 10) {
      console.log(
        'Mögliche Wörter:',
        this.possibleWords.map((w) => w.toUpperCase()).join(', ')
      );
    }

    const nextGuess = this.getNextGuess(
      this.previousGuesses,
      this.possibleWords
    );
    console.log(`Nächster Vorschlag: ${nextGuess.toUpperCase()}`);
  }

  private async cli(): Promise<boolean> {
    console.log('\n--- WORDLE HELPER ---');
    console.log('1: Neues Spiel starten');
    console.log('2: Hinweis eingeben');
    console.log('3: Beenden');

    const input = await this.question('Was möchtest du tun?: ');
    switch (input) {
      case '1':
        this.startNewGame();
        break;

      case '2':
        await this.processHint();
        break;

      case '3':
        console.log('Auf Wiedersehen!');
        this.rl.close();
        return false;

      default:
        console.log('Ungültige Eingabe. Bitte wähle 1, 2 oder 3.');
        break;
    }
    return true;
  }

  public async run(): Promise<void> {
    console.log('=== WORDLE HELPER GESTARTET ===');
    console.log('Dieses Tool hilft dir beim Lösen von Wordle-Rätseln!');

    while (true) {
      if (!(await this.cli())) {
        break;
      }
    }
  }
}

// Entry Point
const app = new Main();
app.run();
