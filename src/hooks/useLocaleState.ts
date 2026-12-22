import { useEffect } from 'react';

import { registerLocaleState } from '@/lib/localeSwitch';

export const useLocaleState = (key: string, value: unknown) => {
  useEffect(() => registerLocaleState(key, () => value), [key, value]);
};
