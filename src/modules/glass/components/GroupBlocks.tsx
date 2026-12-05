import { IntlText } from '@/contexts/intl';

import { cn } from '@/lib/cn';

import { useBlockTitle } from '@/modules/glass/hooks/useBlockTitle';

import { Typography } from '@/components/ui';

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
  <div className='flex flex-wrap items-baseline gap-x-2 gap-y-1'>
    <Typography variant='caption'>
      <IntlText
        path='glass.note.blocksCount'
        values={{ count: blockIds.length }}
      />
    </Typography>

    <ul
      className={cn(
        'm-0 grid gap-1',
        blockIds.length > 1 ? 'w-full list-disc pl-4' : 'list-none p-0'
      )}
    >
      {blockIds.map((blockId) => (
        <GroupBlockName
          key={blockId}
          blockId={blockId}
        />
      ))}
    </ul>
  </div>
);
