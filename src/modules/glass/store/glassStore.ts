import { create } from 'zustand';
import type { StateCreator } from 'zustand/vanilla';
import { createStore } from 'zustand/vanilla';

export type TGlassPhase = 'idle' | 'scanning' | 'ready';

export interface IGlassState {
  isActive: boolean;
  isClosing: boolean;
  phase: TGlassPhase;
  areNotesVisible: boolean;
  collapsedIds: string[];
  sheetId: string | null;
  noteIds: Record<string, string>;
  activate: () => void;
  deactivate: () => void;
  finishClose: () => void;
  setActive: (value: boolean) => void;
  finishScan: () => void;
  restartScan: () => void;
  toggleNotes: () => void;
  toggleCollapsed: (id: string) => void;
  collapseAll: (ids: string[]) => void;
  expandAll: () => void;
  openSheet: (id: string) => void;
  closeSheet: () => void;
  setNoteIds: (ids: Record<string, string>) => void;
}

const INITIAL_STATE = {
  isActive: false,
  isClosing: false,
  phase: 'idle',
  areNotesVisible: true,
  collapsedIds: [],
  sheetId: null
} as const;

const isSameRecord = (a: Record<string, string>, b: Record<string, string>) => {
  const keys = Object.keys(a);

  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => a[key] === b[key])
  );
};

const creator: StateCreator<IGlassState> = (set, get) => ({
  isActive: INITIAL_STATE.isActive,
  isClosing: INITIAL_STATE.isClosing,
  phase: INITIAL_STATE.phase,
  areNotesVisible: INITIAL_STATE.areNotesVisible,
  collapsedIds: [],
  sheetId: INITIAL_STATE.sheetId,
  noteIds: {},
  activate: () =>
    set({
      isActive: true,
      isClosing: false,
      phase: 'scanning',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null
    }),
  deactivate: () => {
    if (!get().isActive) return;

    set({ isActive: false, isClosing: true, sheetId: null, noteIds: {} });
  },
  finishClose: () => {
    if (get().isActive) return;

    set({
      isClosing: false,
      phase: 'idle',
      areNotesVisible: true,
      collapsedIds: [],
      sheetId: null,
      noteIds: {}
    });
  },
  setActive: (value) => {
    if (value) get().activate();
    else get().deactivate();
  },
  finishScan: () => {
    if (!get().isActive) return;

    set({ phase: 'ready' });
  },
  restartScan: () => {
    if (!get().isActive) return;

    set({ phase: 'scanning', sheetId: null });
  },
  toggleNotes: () => set({ areNotesVisible: !get().areNotesVisible }),
  toggleCollapsed: (id) => {
    const { collapsedIds } = get();

    set({
      collapsedIds: collapsedIds.includes(id)
        ? collapsedIds.filter((item) => item !== id)
        : [...collapsedIds, id]
    });
  },
  collapseAll: (ids) => set({ collapsedIds: [...ids] }),
  expandAll: () => set({ collapsedIds: [] }),
  openSheet: (id) => set({ sheetId: id }),
  closeSheet: () => set({ sheetId: null }),
  setNoteIds: (ids) => {
    if (isSameRecord(get().noteIds, ids)) return;

    set({ noteIds: ids });
  }
});

export const createGlassStore = () => createStore<IGlassState>()(creator);

export const useGlassStore = create<IGlassState>()(creator);
