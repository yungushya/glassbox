import { type ClassValue, clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

import { CUSTOM_TRANSITIONS, THEME_TOKENS } from '@/constants/tailwind-merge';

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...THEME_TOKENS.text],
      shadow: [...THEME_TOKENS.shadow],
      radius: [...THEME_TOKENS.radius],
      ease: [...THEME_TOKENS.ease],
      animate: [...THEME_TOKENS.animate],
      container: [...THEME_TOKENS.container],
      tracking: [...THEME_TOKENS.tracking],
      font: [...THEME_TOKENS.font]
    },
    classGroups: {
      transition: [...CUSTOM_TRANSITIONS]
    }
  }
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
