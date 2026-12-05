import { IntlText } from '@/contexts/intl';

import { CodeBlock, Typography } from '@/components/ui';

import { TYPE_SAMPLES } from '@/screens/design/constants';

export const TypeSection = () => (
  <div className='grid gap-6'>
    {TYPE_SAMPLES.map((sample) => (
      <div
        key={sample.variant}
        className='grid gap-1'
        data-reveal-target
      >
        <Typography
          variant='code'
          tone='muted'
        >
          {sample.variant}
        </Typography>

        <Typography
          as='p'
          variant={sample.variant}
        >
          <IntlText path={sample.text} />
        </Typography>
      </div>
    ))}

    <div
      className='grid gap-3'
      data-reveal-target
    >
      <Typography
        variant='code'
        tone='muted'
      >
        code
      </Typography>

      <pre className='m-0'>
        <CodeBlock>
          <IntlText path='design.type.code' />
        </CodeBlock>
      </pre>

      <Typography variant='caption'>
        <IntlText path='design.type.fonts' />
      </Typography>
    </div>
  </div>
);
