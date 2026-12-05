import { useState } from 'react';

import { ChevronDown, ScanLine, X } from 'lucide-react';

import { IntlText, useIntl } from '@/contexts/intl';

import { ThemeToggle } from '@/components/layout';
import {
  Button,
  Card,
  Field,
  IconButton,
  SectionMark,
  StatusBadge,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Typography
} from '@/components/ui';

import { STATUSES } from '@/screens/design/constants';

export const UiSection = () => {
  const { t } = useIntl();
  const [isOn, setIsOn] = useState(true);
  const [isPressed, setIsPressed] = useState(false);

  return (
    <div className='grid gap-12'>
      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.buttonsTitle' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='design.ui.buttonsHint' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='design.ui.linkHint' />
        </Typography>

        <div className='flex flex-wrap gap-4 pb-2'>
          <Button variant='primary'>
            <IntlText path='design.buttons.primary' />
          </Button>

          <Button variant='secondary'>
            <IntlText path='design.buttons.secondary' />
          </Button>

          <Button variant='link'>
            <IntlText path='design.buttons.link' />
          </Button>

          <Button
            variant='primary'
            disabled
          >
            <IntlText path='design.buttons.disabled' />
          </Button>
        </div>
      </div>

      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.iconButtonsTitle' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='design.ui.iconButtonsHint' />
        </Typography>

        <div className='flex flex-wrap gap-4 pb-2'>
          <IconButton aria-label={t('design.ui.iconDefault')}>
            <X
              aria-hidden='true'
              className='size-5'
            />
          </IconButton>

          <IconButton aria-label={t('design.ui.iconExpand')}>
            <ChevronDown
              aria-hidden='true'
              className='size-5'
            />
          </IconButton>

          <IconButton
            aria-label={t('design.ui.iconPressed')}
            isPressed={isPressed}
            onClick={() => setIsPressed((prev) => !prev)}
          >
            <ScanLine
              aria-hidden='true'
              className='size-5'
            />
          </IconButton>
        </div>
      </div>

      <div
        className='grid max-w-md gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.fieldsTitle' />
        </Typography>

        <Field
          label={t('design.field.label')}
          placeholder={t('design.field.placeholder')}
          hint={t('design.field.hint')}
          type='email'
        />

        <Field
          label={t('design.field.label')}
          placeholder={t('design.field.placeholder')}
          defaultValue={t('design.field.invalidValue')}
          error={t('design.field.error')}
          type='email'
        />
      </div>

      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.switchTitle' />
        </Typography>

        <Switch
          checked={isOn}
          onCheckedChange={setIsOn}
          label={t('design.ui.switchLabel')}
        />
      </div>

      <div
        className='grid gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.tabsTitle' />
        </Typography>

        <Tabs defaultValue='brief'>
          <TabsList>
            <TabsTrigger value='brief'>
              <IntlText path='design.ui.tabBrief' />
            </TabsTrigger>

            <TabsTrigger value='result'>
              <IntlText path='design.ui.tabResult' />
            </TabsTrigger>

            <TabsTrigger value='log'>
              <IntlText path='design.ui.tabLog' />
            </TabsTrigger>
          </TabsList>

          <TabsContent value='brief'>
            <Typography variant='body'>
              <IntlText path='design.ui.tabBriefBody' />
            </Typography>
          </TabsContent>

          <TabsContent value='result'>
            <Typography variant='body'>
              <IntlText path='design.ui.tabResultBody' />
            </Typography>
          </TabsContent>

          <TabsContent value='log'>
            <Typography variant='body'>
              <IntlText path='design.ui.tabLogBody' />
            </Typography>
          </TabsContent>
        </Tabs>
      </div>

      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.badgesTitle' />
        </Typography>

        <ul className='m-0 flex list-none flex-wrap gap-3 p-0'>
          {STATUSES.map((status) => (
            <li key={status}>
              <StatusBadge status={status} />
            </li>
          ))}
        </ul>
      </div>

      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.marksTitle' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='design.ui.marksHint' />
        </Typography>

        <div className='flex gap-4'>
          <SectionMark>1</SectionMark>

          <SectionMark isActive>2</SectionMark>
        </div>
      </div>

      <div
        className='grid max-w-md gap-4'
        data-reveal-target
      >
        <Card>
          <Typography variant='eyebrow'>
            <IntlText path='design.ui.cardKicker' />
          </Typography>

          <Typography variant='h3'>
            <IntlText path='design.ui.cardTitle' />
          </Typography>

          <Typography variant='body'>
            <IntlText path='design.ui.cardText' />
          </Typography>

          <Typography variant='caption'>
            <IntlText path='design.ui.cardMeta' />
          </Typography>
        </Card>
      </div>

      <div
        className='grid justify-items-start gap-4'
        data-reveal-target
      >
        <Typography variant='h3'>
          <IntlText path='design.ui.themeTitle' />
        </Typography>

        <Typography variant='body'>
          <IntlText path='design.ui.themeHint' />
        </Typography>

        <ThemeToggle />
      </div>
    </div>
  );
};
