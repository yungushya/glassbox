import type { ReactNode } from 'react';

import type { MessagePath } from '@/types/intl';

import { useIntl } from './useIntl';

type TValues = Record<string, string | number>;

interface IIntlTextProps {
  path: MessagePath;
  values?: TValues;
  html?: boolean;
}

export const IntlText = ({ path, values, html = false }: IIntlTextProps) => {
  const { t } = useIntl();

  if (!html) return t(path, values);

  return t.rich(path, {
    ...values,
    b: (chunks: ReactNode) => <b>{chunks}</b>,
    i: (chunks: ReactNode) => <i>{chunks}</i>,
    code: (chunks: ReactNode) => <code>{chunks}</code>,
    br: () => <br />
  });
};
