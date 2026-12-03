import { IntlText } from '@/contexts/intl';

import { AUTHOR } from '@/data/author';

import { Section } from '@/components/layout';
import { TextLink, Typography } from '@/components/ui';

import { AUTHOR_REASONS } from '../constants/authorReasons';

interface IAuthorSectionProps {
  id: string;
  isActive: boolean;
}

export const AuthorSection = ({ id, isActive }: IAuthorSectionProps) => (
  <Section
    id={id}
    mark={3}
    title='landing.author.title'
    isActive={isActive}
  >
    <Typography variant='lead'>
      <IntlText path='landing.author.lead' />
    </Typography>
    <ol className='m-0 grid list-none gap-6 p-0'>
      {AUTHOR_REASONS.map((reason, index) => (
        <li
          key={reason.id}
          data-reveal-target
          className='grid gap-2 border-t border-border pt-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8'
        >
          <div className='grid content-start gap-2'>
            <Typography variant='eyebrow'>
              <IntlText
                path='landing.author.reason'
                values={{ number: index + 1 }}
              />
            </Typography>
            <Typography
              as='h3'
              variant='h3'
            >
              <IntlText path={reason.title} />
            </Typography>
          </div>
          <Typography variant='body'>
            <IntlText path={reason.text} />
          </Typography>
        </li>
      ))}
    </ol>
    <ul className='m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0'>
      <li>
        <Typography
          as='span'
          variant='body'
        >
          <TextLink href={AUTHOR.githubProfileUrl}>
            <IntlText path='landing.author.github' />
          </TextLink>
        </Typography>
      </li>
      <li>
        <Typography
          as='span'
          variant='body'
        >
          <TextLink href={AUTHOR.repositoryUrl}>
            <IntlText path='landing.author.repository' />
          </TextLink>
        </Typography>
      </li>
    </ul>
  </Section>
);
