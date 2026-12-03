import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

interface IAnnotationListProps {
  items: string[];
}

export const AnnotationList = ({ items }: IAnnotationListProps) => {
  if (items.length === 0) return <IntlText path='glass.note.empty' />;

  return (
    <ul className='m-0 grid list-disc gap-1 pl-4'>
      {items.map((item, index) => (
        <Typography
          as='li'
          variant='caption'
          tone='text'
          key={`${index}-${item}`}
        >
          {item}
        </Typography>
      ))}
    </ul>
  );
};
