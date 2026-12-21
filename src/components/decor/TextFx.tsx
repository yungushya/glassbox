'use client';

import { buildFxWords } from '@/lib/textFx';

import type { TTextEffect } from '@/constants/decor';

import { useTextFx } from '@/components/decor/hooks/useTextFx';

interface ITextFxProps {
  text: string;
  effect: TTextEffect;
}

export const TextFx = ({ text, effect }: ITextFxProps) => {
  const { ref } = useTextFx(effect);
  const words = buildFxWords(text);

  return (
    <span
      ref={ref}
      aria-hidden='true'
      data-text-fx={effect}
      className='group/fx'
    >
      {words.map((word, wordIndex) => (
        <span key={word.key}>
          {wordIndex > 0 && ' '}

          <span className='inline-block whitespace-nowrap'>
            {word.letters.map((letter) => (
              <span
                key={letter.key}
                data-ch=''
                style={
                  effect === 'reveal'
                    ? { animationDelay: `${letter.delay}s` }
                    : undefined
                }
                className='inline-block group-data-[fx=armed]/fx:opacity-0 group-data-[fx=in]/fx:animate-enter group-data-[fx=in]/fx:in-data-[glass=on]:animate-none'
              >
                {letter.char}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
};
