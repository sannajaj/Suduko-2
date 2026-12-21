export type Lang = 'sv' | 'en';

export const LANGS: { code: Lang; flag: string; name: string }[] = [
  { code: 'sv', flag: '🇸🇪', name: 'Svenska' },
  { code: 'en', flag: '🇬🇧', name: 'English' },
];

export interface Texts {
  language: string;
  size: string;
  difficulty: string;
  easy: string;
  medium: string;
  hard: string;
  boardLabel: (n: number) => string;
  rowCol: (r: number, c: number) => string;
  solved: string;
  conflict: string;
  hint: (n: number, box: number) => string;
  clear: string;
  newPuzzle: string;
}

export const TEXTS: Record<Lang, Texts> = {
  sv: {
    language: 'Språk',
    size: 'Pusselstorlek',
    difficulty: 'Svårighetsgrad',
    easy: 'Lätt',
    medium: 'Medel',
    hard: 'Svår',
    boardLabel: (n) => `Sudokubräde ${n}x${n}`,
    rowCol: (r, c) => `Rad ${r}, kolumn ${c}`,
    solved: '🎉 Löst! Bra jobbat.',
    conflict: 'Några siffror upprepas i en rad, kolumn eller ruta.',
    hint: (n, b) => `Fyll varje ruta med 1–${n}. Inga upprepningar i en rad, kolumn eller ${b}x${b}-ruta.`,
    clear: 'Rensa mina svar',
    newPuzzle: 'Skapa nytt pussel',
  },
  en: {
    language: 'Language',
    size: 'Puzzle size',
    difficulty: 'Difficulty',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    boardLabel: (n) => `${n}x${n} sudoku board`,
    rowCol: (r, c) => `Row ${r}, column ${c}`,
    solved: '🎉 Solved! Well done.',
    conflict: 'Some numbers repeat in a row, column or box.',
    hint: (n, b) => `Fill every square with 1–${n}. No repeats in a row, column or ${b}x${b} box.`,
    clear: 'Clear my entries',
    newPuzzle: 'Create new puzzle',
  },
};
