import type { IStackItem } from '@/types/stack.types';

export const STACK_GROUPS = [
  'framework',
  'styles',
  'ui',
  'data',
  'tests',
  'checks',
  'delivery'
] as const;

export const STACK_ITEMS = [
  {
    id: 'next',
    group: 'framework',
    name: 'Next.js',
    pkg: 'next',
    covers: ['server-only'],
    where: 'stack.items.next.where',
    why: 'stack.items.next.why'
  },
  {
    id: 'react',
    group: 'framework',
    name: 'React',
    pkg: 'react',
    covers: ['react-dom'],
    where: 'stack.items.react.where',
    why: 'stack.items.react.why'
  },
  {
    id: 'reactCompiler',
    group: 'framework',
    name: 'React Compiler',
    pkg: 'babel-plugin-react-compiler',
    covers: [],
    where: 'stack.items.reactCompiler.where',
    why: 'stack.items.reactCompiler.why'
  },
  {
    id: 'typescript',
    group: 'framework',
    name: 'TypeScript',
    pkg: 'typescript',
    covers: ['@types/node', '@types/react', '@types/react-dom'],
    where: 'stack.items.typescript.where',
    why: 'stack.items.typescript.why'
  },
  {
    id: 'tailwind',
    group: 'styles',
    name: 'Tailwind CSS',
    pkg: 'tailwindcss',
    covers: ['@tailwindcss/postcss'],
    where: 'stack.items.tailwind.where',
    why: 'stack.items.tailwind.why'
  },
  {
    id: 'cva',
    group: 'styles',
    name: 'cva, clsx, tailwind-merge',
    pkg: 'class-variance-authority',
    covers: ['clsx', 'tailwind-merge'],
    where: 'stack.items.cva.where',
    why: 'stack.items.cva.why'
  },
  {
    id: 'radix',
    group: 'ui',
    name: 'Radix UI',
    pkg: '@radix-ui/react-dialog',
    covers: ['@radix-ui/react-switch', '@radix-ui/react-tabs'],
    where: 'stack.items.radix.where',
    why: 'stack.items.radix.why'
  },
  {
    id: 'lucide',
    group: 'ui',
    name: 'lucide-react',
    pkg: 'lucide-react',
    covers: [],
    where: 'stack.items.lucide.where',
    why: 'stack.items.lucide.why'
  },
  {
    id: 'sonner',
    group: 'ui',
    name: 'Sonner',
    pkg: 'sonner',
    covers: [],
    where: 'stack.items.sonner.where',
    why: 'stack.items.sonner.why'
  },
  {
    id: 'floatingUi',
    group: 'ui',
    name: 'Floating UI',
    pkg: '@floating-ui/react-dom',
    covers: [],
    where: 'stack.items.floatingUi.where',
    why: 'stack.items.floatingUi.why'
  },
  {
    id: 'motion',
    group: 'ui',
    name: 'Motion',
    pkg: 'motion',
    covers: [],
    where: 'stack.items.motion.where',
    why: 'stack.items.motion.why'
  },
  {
    id: 'gsap',
    group: 'ui',
    name: 'GSAP',
    pkg: 'gsap',
    covers: [],
    where: 'stack.items.gsap.where',
    why: 'stack.items.gsap.why'
  },
  {
    id: 'lenis',
    group: 'ui',
    name: 'Lenis',
    pkg: 'lenis',
    covers: [],
    where: 'stack.items.lenis.where',
    why: 'stack.items.lenis.why'
  },
  {
    id: 'nextThemes',
    group: 'ui',
    name: 'next-themes',
    pkg: 'next-themes',
    covers: [],
    where: 'stack.items.nextThemes.where',
    why: 'stack.items.nextThemes.why'
  },
  {
    id: 'nextIntl',
    group: 'ui',
    name: 'next-intl',
    pkg: 'next-intl',
    covers: [],
    where: 'stack.items.nextIntl.where',
    why: 'stack.items.nextIntl.why'
  },
  {
    id: 'hookForm',
    group: 'data',
    name: 'React Hook Form',
    pkg: 'react-hook-form',
    covers: ['@hookform/resolvers'],
    where: 'stack.items.hookForm.where',
    why: 'stack.items.hookForm.why'
  },
  {
    id: 'zod',
    group: 'data',
    name: 'Zod',
    pkg: 'zod',
    covers: [],
    where: 'stack.items.zod.where',
    why: 'stack.items.zod.why'
  },
  {
    id: 'zustand',
    group: 'data',
    name: 'Zustand',
    pkg: 'zustand',
    covers: [],
    where: 'stack.items.zustand.where',
    why: 'stack.items.zustand.why'
  },
  {
    id: 'table',
    group: 'data',
    name: 'TanStack Table',
    pkg: '@tanstack/react-table',
    covers: [],
    where: 'stack.items.table.where',
    why: 'stack.items.table.why'
  },
  {
    id: 'recharts',
    group: 'data',
    name: 'Recharts',
    pkg: 'recharts',
    covers: [],
    where: 'stack.items.recharts.where',
    why: 'stack.items.recharts.why'
  },
  {
    id: 'vitest',
    group: 'tests',
    name: 'Vitest',
    pkg: 'vitest',
    covers: ['jsdom', '@vitejs/plugin-react'],
    where: 'stack.items.vitest.where',
    why: 'stack.items.vitest.why'
  },
  {
    id: 'testingLibrary',
    group: 'tests',
    name: 'Testing Library',
    pkg: '@testing-library/react',
    covers: ['@testing-library/jest-dom', '@testing-library/user-event'],
    where: 'stack.items.testingLibrary.where',
    why: 'stack.items.testingLibrary.why'
  },
  {
    id: 'playwright',
    group: 'tests',
    name: 'Playwright',
    pkg: '@playwright/test',
    covers: [],
    where: 'stack.items.playwright.where',
    why: 'stack.items.playwright.why'
  },
  {
    id: 'axe',
    group: 'tests',
    name: 'axe-core',
    pkg: '@axe-core/playwright',
    covers: [],
    where: 'stack.items.axe.where',
    why: 'stack.items.axe.why'
  },
  {
    id: 'eslint',
    group: 'checks',
    name: 'ESLint',
    pkg: 'eslint',
    covers: [
      'eslint-config-next',
      'eslint-plugin-jsx-a11y',
      'eslint-plugin-react',
      'eslint-plugin-simple-import-sort',
      'typescript-eslint'
    ],
    where: 'stack.items.eslint.where',
    why: 'stack.items.eslint.why'
  },
  {
    id: 'prettier',
    group: 'checks',
    name: 'Prettier',
    pkg: 'prettier',
    covers: ['prettier-plugin-tailwindcss'],
    where: 'stack.items.prettier.where',
    why: 'stack.items.prettier.why'
  },
  {
    id: 'lefthook',
    group: 'checks',
    name: 'Lefthook, commitlint',
    pkg: 'lefthook',
    covers: ['@commitlint/cli', '@commitlint/config-conventional'],
    where: 'stack.items.lefthook.where',
    why: 'stack.items.lefthook.why'
  },
  {
    id: 'pnpm',
    group: 'delivery',
    name: 'pnpm',
    pkg: null,
    covers: [],
    where: 'stack.items.pnpm.where',
    why: 'stack.items.pnpm.why'
  },
  {
    id: 'githubActions',
    group: 'delivery',
    name: 'GitHub Actions',
    pkg: null,
    covers: [],
    where: 'stack.items.githubActions.where',
    why: 'stack.items.githubActions.why'
  },
  {
    id: 'vercel',
    group: 'delivery',
    name: 'Vercel',
    pkg: null,
    covers: [],
    where: 'stack.items.vercel.where',
    why: 'stack.items.vercel.why'
  }
] as const satisfies readonly IStackItem[];

export const STACK_IGNORED_PACKAGES = [] as const satisfies readonly string[];

export const STACK_AREAS = [
  'frontend',
  'backend',
  'libraries',
  'ai',
  'mcp',
  'extensions',
  'hosting',
  'database',
  'services'
] as const;
