import { IntlText } from '@/contexts/intl';

import { Typography } from '@/components/ui';

import { useBlockTitle } from '../hooks/useBlockTitle';

interface IGroupBlockNameProps {
  blockId: string;
}

const GroupBlockName = ({ blockId }: IGroupBlockNameProps) => {
  const title = useBlockTitle(blockId, undefined);

  return (
    <Typography
      as='li'
      variant='caption'
      tone='text'
    >
      {title}
    </Typography>
  );
};

interface IGroupBlocksProps {
  blockIds: string[];
}

export const GroupBlocks = ({ blockIds }: IGroupBlocksProps) => (
  <div className='grid gap-1'>
    <Typography variant='caption'>
      <IntlText
        path='glass.note.blocksCount'
        values={{ count: blockIds.length }}
      />
    </Typography>

    <ul className='m-0 grid list-disc gap-1 pl-4'>
      {blockIds.map((blockId) => (
        <GroupBlockName
          key={blockId}
          blockId={blockId}
        />
      ))}
    </ul>
  </div>
);
