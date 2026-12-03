import { beforeEach, describe, expect, it } from 'vitest';

import { createGlassStore } from './glassStore';

describe('glassStore', () => {
  let store: ReturnType<typeof createGlassStore>;

  beforeEach(() => {
    store = createGlassStore();
  });

  it('starts idle', () => {
    expect(store.getState()).toMatchObject({
      isActive: false,
      phase: 'idle',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null
    });
  });

  it('activate starts scanning and resets view state', () => {
    store.getState().toggleNotes();
    store.getState().toggleCollapsed('a');
    store.getState().openSheet('a');
    store.getState().activate();

    expect(store.getState()).toMatchObject({
      isActive: true,
      phase: 'scanning',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null
    });
  });

  it('finishScan works only when active', () => {
    store.getState().finishScan();
    expect(store.getState().phase).toBe('idle');

    store.getState().activate();
    store.getState().finishScan();
    expect(store.getState().phase).toBe('ready');
  });

  it('deactivate resets everything', () => {
    store.getState().activate();
    store.getState().finishScan();
    store.getState().openSheet('a');
    store.getState().collapseAll(['a']);
    store.getState().toggleNotes();
    store.getState().deactivate();

    expect(store.getState()).toMatchObject({
      isActive: false,
      phase: 'idle',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null
    });
  });

  it('setActive delegates to activate and deactivate', () => {
    store.getState().setActive(true);
    expect(store.getState().phase).toBe('scanning');

    store.getState().setActive(false);
    expect(store.getState().isActive).toBe(false);
  });

  it('toggles notes', () => {
    store.getState().toggleNotes();
    expect(store.getState().areNotesVisible).toBe(false);

    store.getState().toggleNotes();
    expect(store.getState().areNotesVisible).toBe(true);
  });

  it('toggles, collapses and expands ids', () => {
    store.getState().toggleCollapsed('a');
    store.getState().toggleCollapsed('b');
    expect(store.getState().collapsedIds).toEqual(['a', 'b']);

    store.getState().toggleCollapsed('a');
    expect(store.getState().collapsedIds).toEqual(['b']);

    store.getState().collapseAll(['x', 'y']);
    expect(store.getState().collapsedIds).toEqual(['x', 'y']);

    store.getState().expandAll();
    expect(store.getState().collapsedIds).toEqual([]);
  });

  it('opens and closes sheet', () => {
    store.getState().openSheet('a');
    expect(store.getState().sheetId).toBe('a');

    store.getState().closeSheet();
    expect(store.getState().sheetId).toBeNull();
  });

  it('restartScan returns to scanning and keeps collapsed ids', () => {
    store.getState().activate();
    store.getState().finishScan();
    store.getState().collapseAll(['a']);
    store.getState().openSheet('a');
    store.getState().restartScan();

    expect(store.getState()).toMatchObject({
      isActive: true,
      phase: 'scanning',
      sheetId: null,
      collapsedIds: ['a']
    });
  });

  it('restartScan does nothing when inactive', () => {
    store.getState().restartScan();

    expect(store.getState().phase).toBe('idle');
  });
});
