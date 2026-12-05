import { useState } from 'react';

export const useHeldValue = <T>(value: T | null | undefined) => {
  const [held, setHeld] = useState<T | null>(value ?? null);

  if (value && value !== held) setHeld(value);

  return held;
};
