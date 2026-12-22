import { cn } from '@/lib/cn';

interface IBrandMarkProps {
  className?: string;
}

export const BrandMark = ({ className }: IBrandMarkProps) => (
  <svg
    aria-hidden='true'
    viewBox='0 0 64 64'
    className={cn('size-10 shrink-0', className)}
  >
    <rect
      width='64'
      height='64'
      rx='18'
      className='fill-accent-fill'
    />

    <path
      d='M32 11 50 21.500 32 32 14 21.500z'
      className='fill-mark-glass opacity-55'
    />

    <path
      d='M14 21.500 32 32l18-10.500M32 32v21'
      fill='none'
      strokeWidth='2.500'
      strokeLinejoin='round'
      className='stroke-on-accent-fill opacity-50'
    />

    <path
      d='M32 11 50 21.500v21L32 53 14 42.500v-21z'
      fill='none'
      strokeWidth='4'
      strokeLinejoin='round'
      className='stroke-on-accent-fill'
    />

    <rect
      x='4'
      y='28'
      width='56'
      height='9'
      rx='4.500'
      className='fill-mark-band'
    />

    <rect
      x='4'
      y='31.800'
      width='56'
      height='1.400'
      className='fill-mark-glass'
    />
  </svg>
);
