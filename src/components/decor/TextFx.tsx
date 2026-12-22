'use client';

import { buildFxWords } from '@/lib/textFx';

import { useTextFx } from '@/components/decor/hooks/useTextFx';

interface ITextFxProps {
  text: string;
}

export const TextFx = ({ text }: ITextFxProps) => {
  const { ref } = useTextFx();
  const words = buildFxWords(text);

  return (
    <span
      ref={ref}
      aria-hidden='true'
      data-text-fx='reveal'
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
                style={{ animationDelay: `${letter.delay}s` }}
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
