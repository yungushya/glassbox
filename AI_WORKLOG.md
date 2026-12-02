# AI_WORKLOG

Журнал процесса. Время взято командой `date -Iseconds`, промпты записаны
дословно. Подробные записи лежат в `worklog/`.

## Инструменты

- Claude Code в VS Code для разработки, основная сессия на Sonnet 5.5
- агент reviewer на Sonnet для ревью диффа

## Этап 0. Основа

Старт: 2026-12-03T02:11:09+06:00. Конец работы над кодом:
2026-12-03T02:47:16+06:00.

Что сделано: проект Next.js (App Router, src, Turbopack) на pnpm 10.34.9 с
`minimumReleaseAge`, TypeScript strict с тремя дополнительными флагами, ESLint,
Prettier, Lefthook, commitlint, Vitest с Testing Library, Playwright с axe,
структура папок из CODE_STYLE.md, блок `# project` в `.gitignore`, GitHub
Actions (lint, typecheck, test, build).

Решения и отклонения:

- pnpm обновлен с 10.13.1 до 10.34.9, потому что старая версия не знает
  `minimumReleaseAge`
- Next 16.5.0 не проходил задержку свежих версий, по решению владельца взят Next
  16.4.6 без `minimumReleaseAgeExclude`
- по решению владельца оставлен `reactCompiler: true`, убраны `cacheComponents`
  и `partialPrefetching`, вместо `@tailwindcss/turbopack` стоит
  `@tailwindcss/postcss`
- глобальный css собран по разделу "Глобальные стили" из CODE_STYLE.md: `@theme`
  и `@layer base`, токены цвета временные до этапа 1
- simple-import-sort не ставит `import type` перед значениями внутри группы,
  оставлен порядок по умолчанию; добавлена группа `@/messages` после `@/data`
- страница `/` временная, текст берется из `src/messages/ru.json`

Проверки: lint, typecheck, test, build и e2e с axe проходят. Деплой на Vercel
успешен, публичная ссылка: https://glassbox-kappa.vercel.app/ (владелец
подключил репозиторий и поменял Framework Preset с Other на Next.js).

Ошибки ИИ и правки владельца: см. `worklog/001-project-foundation.json`. Этап
принят владельцем, `review`: fixed-after-review.

Этап 0 полностью закрыт. Теги: `milestone/0-foundation` (на `7813192`) и
`milestone/0-foundation-final` (на `e08cb90`, последний коммит этапа). После
тега коммитом `805bfcc` файл `commitlint.config.mjs` добавлен в игнор ESLint,
чтобы `pnpm lint` проходил без предупреждения.
