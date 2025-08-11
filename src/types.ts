export type LetterFeedback = 'green' | 'yellow' | 'grey';

export interface GuessResult {
  letter: string;
  feedback: LetterFeedback;
}

export type WordList = string[];
