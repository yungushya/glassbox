import { IntlText, useIntl } from '@/contexts/intl';

import { formatMoscowDateTime } from '@/lib/formatDateTime';

import type { TLocale, TMessagePath } from '@/types/intl';

import { JOURNAL_ORIGINAL } from '@/constants/intl';

import type { IWorklogEntry } from '@/modules/glass/types/glass.types';
import { REVIEW_STATUS } from '@/modules/workflow/constants/workflow';
import { useFormatDuration } from '@/modules/workflow/hooks/useFormatDuration';

import {
  CodeBlock,
  JournalNote,
  StatusBadge,
  Typography
} from '@/components/ui';

interface IEntryDetailsProps {
  entry: IWorklogEntry;
}

interface IListBlockProps {
  title: TMessagePath;
  items: readonly string[];
  name: string;
}

const LIST_CLASS =
  'm-0 grid max-w-(--measure) list-disc gap-2 pl-6 marker:text-accent-text';

const ListBlock = ({ title, items, name }: IListBlockProps) => (
  <div
    data-entry-block={name}
    className='grid content-start gap-3'
  >
    <Typography
      as='h2'
      variant='h3'
    >
      <IntlText path={title} />
    </Typography>

    {items.length === 0 ? (
      <Typography
        variant='body'
        tone='muted'
      >
        <IntlText path='workflow.entry.empty' />
      </Typography>
    ) : (
      <ul
        className={LIST_CLASS}
        {...JOURNAL_ORIGINAL}
      >
        {items.map((item) => (
          <li key={item}>
            <Typography
              as='span'
              variant='body'
            >
              {item}
            </Typography>
          </li>
        ))}
      </ul>
    )}
  </div>
);

interface IField {
  key: string;
  label: TMessagePath;
  pick: (entry: IWorklogEntry, duration: string, locale: TLocale) => string;
}

const FIELDS: readonly IField[] = [
  {
    key: 'author',
    label: 'workflow.entry.author',
    pick: (entry) => entry.author
  },
  {
    key: 'started',
    label: 'workflow.entry.started',
    pick: (entry, _duration, locale) =>
      formatMoscowDateTime(entry.startedAt, locale) ?? entry.startedAt
  },
  {
    key: 'finished',
    label: 'workflow.entry.finished',
    pick: (entry, _duration, locale) =>
      formatMoscowDateTime(entry.endedAt, locale) ?? entry.endedAt
  },
  {
    key: 'time',
    label: 'workflow.entry.time',
    pick: (_entry, duration) => duration
  }
];

const toMinutes = (entry: IWorklogEntry) => {
  const total = Date.parse(entry.endedAt) - Date.parse(entry.startedAt);

  return Number.isNaN(total) || total < 0 ? 0 : Math.round(total / 60000);
};

export const EntryDetails = ({ entry }: IEntryDetailsProps) => {
  const { locale } = useIntl();
  const formatDuration = useFormatDuration();
  const minutes = toMinutes(entry);

  return (
    <div className='grid gap-8'>
      <div className='flex flex-wrap items-center gap-3'>
        <Typography variant='eyebrow'>
          <IntlText
            path='workflow.entry.stage'
            values={{ stage: entry.stage }}
          />
        </Typography>

        <StatusBadge status={REVIEW_STATUS[entry.review]} />
      </div>

      <dl className='m-0 grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-6'>
        {FIELDS.map(({ key, label, pick }) => (
          <div
            key={key}
            className='grid content-start gap-1 border-t border-border-strong pt-4'
          >
            <Typography
              as='dt'
              variant='caption'
            >
              <IntlText path={label} />
            </Typography>

            <Typography
              as='dd'
              variant='body'
              className='tabular-nums'
            >
              {pick(entry, formatDuration(minutes), locale)}
            </Typography>
          </div>
        ))}

        {entry.title !== entry.shortTitle ? (
          <div className='col-span-full grid content-start gap-1 border-t border-border-strong pt-4'>
            <Typography
              as='dt'
              variant='caption'
            >
              <IntlText path='workflow.entry.fullTitle' />
            </Typography>

            <Typography
              as='dd'
              variant='caption'
              tone='muted'
              {...JOURNAL_ORIGINAL}
            >
              {entry.title}
            </Typography>
          </div>
        ) : null}
      </dl>

      <div className='grid content-start gap-3'>
        <Typography
          as='h2'
          variant='h3'
        >
          <IntlText path='workflow.entry.promptsTitle' />
        </Typography>

        {entry.prompts.length === 0 ? (
          <Typography
            variant='body'
            tone='muted'
          >
            <IntlText path='workflow.entry.empty' />
          </Typography>
        ) : (
          entry.prompts.map((prompt) => (
            <CodeBlock
              key={prompt}
              {...JOURNAL_ORIGINAL}
            >
              {prompt}
            </CodeBlock>
          ))
        )}
      </div>

      <div className='grid gap-8 md:grid-cols-2'>
        <ListBlock
          name='mistakes'
          title='workflow.entry.mistakesTitle'
          items={entry.aiMistakes}
        />

        <ListBlock
          name='fixes'
          title='workflow.entry.fixesTitle'
          items={entry.ownerFixes}
        />

        <ListBlock
          name='checks'
          title='workflow.entry.checksTitle'
          items={entry.checks}
        />

        <ListBlock
          name='tools'
          title='workflow.entry.toolsTitle'
          items={entry.tools}
        />
      </div>

      <JournalNote />
    </div>
  );
};
