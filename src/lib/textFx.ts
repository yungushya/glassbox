import { TEXT_FX } from '@/constants/decor';

export const splitWords = (text: string) =>
  text.split(/\s+/).filter((word) => word.length > 0);

export const revealDelay = (index: number, count: number) => {
  if (count <= 1) return 0;

  const step = Math.min(TEXT_FX.revealStep, TEXT_FX.revealSpread / (count - 1));

  return Number((step * index).toFixed(3));
};

export const proximityWeight = (distance: number) => {
  const k = Math.max(0, 1 - distance / TEXT_FX.weightReach);

  return Math.round(
    TEXT_FX.weightRest + (TEXT_FX.weightNear - TEXT_FX.weightRest) * k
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
