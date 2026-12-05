import { describe, expect, it } from 'vitest';

import { findByInitial, resolveSelectKey } from './selectNavigation';

const LABELS = ['Новый сайт', 'Веб-приложение', 'Обновление дизайна', 'Другое'];

const resolve = (
  key: string,
  isOpen: boolean,
  activeIndex = -1,
  selectedIndex = -1
) =>
  resolveSelectKey({ key, isOpen, activeIndex, selectedIndex, labels: LABELS });

describe('resolveSelectKey', () => {
  it('opens a closed list on arrows, Enter and Space', () => {
    expect(resolve('ArrowDown', false)).toMatchObject({
      action: 'open',
      index: 0
    });
    expect(resolve('Enter', false)).toMatchObject({ action: 'open', index: 0 });
    expect(resolve(' ', false)).toMatchObject({ action: 'open', index: 0 });
    expect(resolve('ArrowUp', false)).toMatchObject({
      action: 'open',
      index: 3
    });
  });

  it('opens on the selected option when there is one', () => {
    expect(resolve('ArrowDown', false, -1, 2)).toMatchObject({
      action: 'open',
      index: 2
    });
  });

  it('moves the active option and stays within bounds', () => {
    expect(resolve('ArrowDown', true, 0)).toMatchObject({
      action: 'move',
      index: 1
    });
    expect(resolve('ArrowDown', true, 3)).toMatchObject({
      action: 'move',
      index: 3
    });
    expect(resolve('ArrowUp', true, 0)).toMatchObject({
      action: 'move',
      index: 0
    });
    expect(resolve('Home', true, 2)).toMatchObject({
      action: 'move',
      index: 0
    });
    expect(resolve('End', true, 1)).toMatchObject({ action: 'move', index: 3 });
  });

  it('selects on Enter and Space, closes on Escape', () => {
    expect(resolve('Enter', true, 1)).toMatchObject({
      action: 'select',
      index: 1
    });
    expect(resolve(' ', true, 2)).toMatchObject({ action: 'select', index: 2 });
    expect(resolve('Escape', true, 2)).toMatchObject({ action: 'close' });
  });

  it('lets Tab continue its default behavior while closing the list', () => {
    expect(resolve('Tab', true, 1)).toMatchObject({
      action: 'close',
      isHandled: false
    });
  });

  it('jumps to the next option starting with the typed letter', () => {
    expect(resolve('д', true, 0)).toMatchObject({ action: 'move', index: 3 });
    expect(resolve('в', true, 0)).toMatchObject({ action: 'move', index: 1 });
    expect(resolve('я', true, 0)).toBeNull();
  });

  it('ignores unrelated keys', () => {
    expect(resolve('Shift', true, 0)).toBeNull();
    expect(resolve('F5', false)).toBeNull();
  });
});

describe('findByInitial', () => {
  it('wraps around and ignores letter case', () => {
    expect(findByInitial(LABELS, 'Н', 2)).toBe(0);
    expect(findByInitial(LABELS, 'н', -1)).toBe(0);
  });
});
