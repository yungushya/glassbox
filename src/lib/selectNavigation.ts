export type TSelectKeyAction = 'open' | 'move' | 'select' | 'close';

export interface ISelectKeyResult {
  action: TSelectKeyAction;
  index: number;
  isHandled: boolean;
}

interface IResolveSelectKeyArgs {
  key: string;
  isOpen: boolean;
  activeIndex: number;
  selectedIndex: number;
  labels: readonly string[];
}

export const findByInitial = (
  labels: readonly string[],
  char: string,
  from: number
) => {
  const initial = char.toLocaleLowerCase();

  for (let step = 1; step <= labels.length; step += 1) {
    const index = (from + step + labels.length) % labels.length;

    if (labels[index]?.toLocaleLowerCase().startsWith(initial)) return index;
  }

  return -1;
};

export const resolveSelectKey = ({
  key,
  isOpen,
  activeIndex,
  selectedIndex,
  labels
}: IResolveSelectKeyArgs): ISelectKeyResult | null => {
  const last = labels.length - 1;

  if (last < 0) return null;

  const isChar = key.length === 1 && key !== ' ';

  if (!isOpen) {
    if (key === 'ArrowDown' || key === 'Enter' || key === ' ') {
      return {
        action: 'open',
        index: selectedIndex >= 0 ? selectedIndex : 0,
        isHandled: true
      };
    }

    if (key === 'ArrowUp') {
      return {
        action: 'open',
        index: selectedIndex >= 0 ? selectedIndex : last,
        isHandled: true
      };
    }

    if (key === 'Home') return { action: 'open', index: 0, isHandled: true };

    if (key === 'End') return { action: 'open', index: last, isHandled: true };

    if (isChar) {
      const index = findByInitial(labels, key, selectedIndex);

      return index < 0 ? null : { action: 'open', index, isHandled: true };
    }

    return null;
  }

  if (key === 'ArrowDown') {
    return {
      action: 'move',
      index: Math.min(activeIndex + 1, last),
      isHandled: true
    };
  }

  if (key === 'ArrowUp') {
    return {
      action: 'move',
      index: Math.max(activeIndex - 1, 0),
      isHandled: true
    };
  }

  if (key === 'Home') return { action: 'move', index: 0, isHandled: true };

  if (key === 'End') return { action: 'move', index: last, isHandled: true };

  if (key === 'Enter' || key === ' ') {
    return { action: 'select', index: activeIndex, isHandled: true };
  }

  if (key === 'Escape') {
    return { action: 'close', index: activeIndex, isHandled: true };
  }

  if (key === 'Tab') {
    return { action: 'close', index: activeIndex, isHandled: false };
  }

  if (isChar) {
    const index = findByInitial(labels, key, activeIndex);

    return index < 0 ? null : { action: 'move', index, isHandled: true };
  }

  return null;
};
