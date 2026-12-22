import { afterEach, describe, expect, it } from 'vitest';

import {
  beginLocaleSwitch,
  endLocaleSwitch,
  isLocaleSwitching,
  readLocaleState,
  registerLocaleState
} from './localeSwitch';

describe('localeSwitch', () => {
  afterEach(() => endLocaleSwitch());

  it('hands registered state to the next tree only during a switch', () => {
    const unregister = registerLocaleState('field', () => 'value');

    expect(readLocaleState('field')).toBeUndefined();
    expect(isLocaleSwitching()).toBe(false);

    beginLocaleSwitch();

    expect(isLocaleSwitching()).toBe(true);
    expect(readLocaleState('field')).toBe('value');

    endLocaleSwitch();

    expect(readLocaleState('field')).toBeUndefined();

    unregister();
  });

  it('forgets state of unmounted components', () => {
    registerLocaleState('gone', () => 1)();
    beginLocaleSwitch();

    expect(readLocaleState('gone')).toBeUndefined();
  });
});
