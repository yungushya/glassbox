import { useLocale, useTranslations } from 'next-intl';

export const useIntl = () => {
  const t = useTranslations();
  const locale = useLocale();

  return { t, locale };
};
