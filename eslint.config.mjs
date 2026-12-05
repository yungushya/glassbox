import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import simpleImportSort from 'eslint-plugin-simple-import-sort';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: {
      react,
      'simple-import-sort': simpleImportSort
    },
    rules: {
      ...jsxA11y.flatConfigs.recommended.rules,
      'jsx-a11y/no-noninteractive-tabindex': [
        'error',
        { roles: ['tabpanel', 'region'] }
      ],
      'react/jsx-newline': [
        'error',
        { prevent: false, allowMultilines: false }
      ],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { fixStyle: 'separate-type-imports' }
      ],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: { regex: '^I[A-Z]', match: true },
          filter: { regex: '^AppConfig$', match: false }
        },
        {
          selector: 'typeAlias',
          format: ['PascalCase'],
          custom: { regex: '^T[A-Z]', match: true }
        },
        {
          selector: 'enum',
          format: ['PascalCase'],
          custom: { regex: '^E[A-Z]', match: true }
        }
      ],
      'padding-line-between-statements': [
        'error',
        { blankLine: 'always', prev: '*', next: 'return' }
      ],
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^react$', '^react/'],
            ['^next'],
            [String.raw`^@?\w`],
            ['^@/contexts'],
            ['^@/lib'],
            ['^@/hooks'],
            ['^@/types'],
            ['^@/constants'],
            ['^@/data'],
            ['^@/messages'],
            ['^@/modules'],
            ['^@/components'],
            ['^@/screens'],
            ['^@/styles'],
            [String.raw`^\.`]
          ]
        }
      ],
      'simple-import-sort/exports': 'error'
    }
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*', '..'],
              message: 'Использовать алиас @/ вместо относительного пути ../'
            }
          ]
        }
      ]
    }
  },
  {
    files: [
      'src/lib/contrast.test.ts',
      'src/modules/stack/lib/buildStackRows.test.ts',
      'src/screens/routes/StackRoute.tsx'
    ],
    rules: { 'no-restricted-imports': 'off' }
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'commitlint.config.mjs',
    'playwright-report/**',
    'test-results/**',
    'tmp/**'
  ])
]);

export default eslintConfig;
