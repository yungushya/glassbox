import { type KeyboardEvent, useRef, useState } from 'react';

import { resolveSelectKey } from '@/lib/selectNavigation';

export interface ISelectOption {
  value: string;
  label: string;
}

interface IUseSelectArgs {
  options: readonly ISelectOption[];
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

export const useSelect = ({
  options,
  value,
  onChange,
  onBlur
}: IUseSelectArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedIndex = options.findIndex((option) => option.value === value);
  const labels = options.map((option) => option.label);

  const onSelect = (index: number) => {
    const option = options[index];

    setIsOpen(false);

    if (option) onChange(option.value);
  };

  const onToggle = () => {
    if (isOpen) {
      setIsOpen(false);

      return;
    }

    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    setIsOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const result = resolveSelectKey({
      key: event.key,
      isOpen,
      activeIndex,
      selectedIndex,
      labels
    });

    if (!result) return;

    if (result.isHandled) event.preventDefault();

    if (result.action === 'select') {
      onSelect(result.index);

      return;
    }

    if (result.action === 'close') {
      setIsOpen(false);

      return;
    }

    setActiveIndex(result.index);
    setIsOpen(true);
  };

  const onTriggerBlur = () => {
    setIsOpen(false);
    onBlur?.();
  };

  return {
    isOpen,
    activeIndex,
    selectedIndex,
    rootRef,
    onToggle,
    onSelect,
    onKeyDown,
    onTriggerBlur,
    onHover: setActiveIndex
  };
};
