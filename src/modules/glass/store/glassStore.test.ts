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

  it('deactivate starts closing and keeps the visible state', () => {
    store.getState().activate();
    store.getState().finishScan();
    store.getState().openSheet('a');
    store.getState().collapseAll(['a']);
    store.getState().deactivate();

    expect(store.getState()).toMatchObject({
      isActive: false,
      isClosing: true,
      phase: 'ready',
      collapsedIds: ['a'],
      sheetId: null
    });
  });

  it('finishClose resets everything after the closing animation', () => {
    store.getState().activate();
    store.getState().finishScan();
    store.getState().collapseAll(['a']);
    store.getState().toggleNotes();
    store.getState().deactivate();
    store.getState().finishClose();

    expect(store.getState()).toMatchObject({
      isActive: false,
      isClosing: false,
      phase: 'idle',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null
    });
  });

  it('activate during closing cancels it and scans again', () => {
    store.getState().activate();
    store.getState().finishScan();
    store.getState().deactivate();
    store.getState().activate();
    store.getState().finishClose();

    expect(store.getState()).toMatchObject({
      isActive: true,
      isClosing: false,
      phase: 'scanning'
    });
  });

  it('deactivate does nothing while inactive', () => {
    store.getState().deactivate();

    expect(store.getState().isClosing).toBe(false);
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

describe('glassStore noteIds', () => {
  it('starts empty and stores the mapping', () => {
    const store = createGlassStore();

    expect(store.getState().noteIds).toEqual({});

    store.getState().setNoteIds({ a: 'note-1', b: 'note-1' });

    expect(store.getState().noteIds).toEqual({ a: 'note-1', b: 'note-1' });
  });

  it('keeps the same reference for an equal mapping', () => {
    const store = createGlassStore();

    store.getState().setNoteIds({ a: 'note-1' });

    const before = store.getState().noteIds;

    store.getState().setNoteIds({ a: 'note-1' });

    expect(store.getState().noteIds).toBe(before);
  });

  it('is cleared on deactivate', () => {
    const store = createGlassStore();

    store.getState().activate();
    store.getState().setNoteIds({ a: 'note-1' });
    store.getState().deactivate();

    expect(store.getState().noteIds).toEqual({});
  });
});
