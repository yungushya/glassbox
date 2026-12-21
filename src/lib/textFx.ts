import { TEXT_FX } from '@/constants/decor';

const LOWER = 'абвгдеклмнопрстухцчшяabcdeghkmnoprstuxyz';
const UPPER = 'АБВГДЕКЛМНОПРСТУХЦЧШЯABCDEGHKMNOPRSTUXYZ';

export const splitWords = (text: string) =>
  text.split(/\s+/).filter((word) => word.length > 0);

export const revealDelay = (index: number, count: number) => {
  if (count <= 1) return 0;

  const step = Math.min(TEXT_FX.revealStep, TEXT_FX.revealSpread / (count - 1));

  return Number((step * index).toFixed(3));
};

const isLetter = (char: string) => char.toLowerCase() !== char.toUpperCase();

const pickGlyph = (char: string, random: () => number) => {
  if (!isLetter(char)) return char;

  const pool = char === char.toUpperCase() ? UPPER : LOWER;

  return pool[Math.floor(random() * pool.length)] ?? char;
};

export const scrambleFrame = (
  chars: readonly string[],
  progress: number,
  random: () => number
) => {
  const fixed = Math.floor(Math.min(Math.max(progress, 0), 1) * chars.length);

  return chars.map((char, index) =>
    index < fixed ? char : pickGlyph(char, random)
  );
};

export interface IFxLetter {
  key: string;
  char: string;
  delay: number;
}

export interface IFxWord {
  key: string;
  letters: IFxLetter[];
}

export const buildFxWords = (text: string): IFxWord[] => {
  const words = splitWords(text);
  const total = words.reduce((sum, word) => sum + [...word].length, 0);
  let index = 0;

  return words.map((word, wordIndex) => ({
    key: `${wordIndex}`,
    letters: [...word].map((char) => {
      const letter = {
        key: `${index}`,
        char,
        delay: revealDelay(index, total)
      };

      index += 1;

      return letter;
    })
  }));
};
