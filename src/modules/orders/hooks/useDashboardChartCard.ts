import { useState } from 'react';

export const useDashboardChartCard = () => {
  const [isOpen, setIsOpen] = useState(false);

  const onToggle = () => {
    setIsOpen((value) => !value);
  };

  return { isOpen, onToggle };
};
