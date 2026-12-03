import { IntlText, useIntl } from '@/contexts/intl';

import type { MessagePath } from '@/types/intl';

import { Button } from '@/components/ui';

interface IExpandToggleProps {
  term: MessagePath;
  controls: string;
  isExpanded: boolean;
  expandPath: MessagePath;
  expandLabelPath: MessagePath;
  onToggle: () => void;
}

export const ExpandToggle = ({
  term,
  controls,
  isExpanded,
  expandPath,
  expandLabelPath,
  onToggle
}: IExpandToggleProps) => {
  const { t } = useIntl();

  return (
    <Button
      variant='ghost'
      className='-my-2 px-0'
      aria-label={t(isExpanded ? 'glass.note.showLessLabel' : expandLabelPath, {
        field: t(term)
      })}
      aria-expanded={isExpanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      <IntlText path={isExpanded ? 'glass.note.showLess' : expandPath} />
    </Button>
  );
};
