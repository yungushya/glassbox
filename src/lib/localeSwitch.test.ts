import { afterEach, describe, expect, it } from 'vitest';

import {
  beginLocaleSwitch,
  endLocaleSwitch,
  getLocaleSwitchGeneration,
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

  it('keeps state of unmounted components on a repeated switch', () => {
    const unregister = registerLocaleState('field', () => 'typed');

    beginLocaleSwitch();
    unregister();
    beginLocaleSwitch();

    expect(readLocaleState('field')).toBe('typed');
  });

  it('prefers fresh values on a repeated switch', () => {
    let value = 'old';

    registerLocaleState('field', () => value);
    beginLocaleSwitch();
    value = 'new';
    beginLocaleSwitch();

    expect(readLocaleState('field')).toBe('new');
  });

  it('ignores an end from an earlier switch', () => {
    beginLocaleSwitch();

    const first = getLocaleSwitchGeneration();

    beginLocaleSwitch();
    endLocaleSwitch(first);

    expect(isLocaleSwitching()).toBe(true);
  });
});
