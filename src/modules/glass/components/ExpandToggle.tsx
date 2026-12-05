import { IntlText, useIntl } from '@/contexts/intl';

import type { TMessagePath } from '@/types/intl';

import { Button } from '@/components/ui';

interface IExpandToggleProps {
  term: TMessagePath;
  controls: string;
  isExpanded: boolean;
  expandPath: TMessagePath;
  expandLabelPath: TMessagePath;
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
      variant='link'
      className='-my-1'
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
