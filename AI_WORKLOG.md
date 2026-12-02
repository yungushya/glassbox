# AI_WORKLOG

Журнал процесса. Время взято командой `date -Iseconds`, промпты записаны
дословно. Подробные записи лежат в `worklog/`.

## Инструменты

- Claude Code в VS Code для разработки, основная сессия на Sonnet 5.5
- агент reviewer на Sonnet для ревью диффа

## Этап 0. Основа

Старт: 2026-12-03T02:11:09+06:00. Конец работы над кодом:
2026-12-03T02:20:40+06:00.

Что сделано: проект Next.js (App Router, src, Turbopack) на pnpm 10.34.9 с
`minimumReleaseAge`, TypeScript strict с тремя дополнительными флагами, ESLint,
Prettier, Lefthook, commitlint, Vitest с Testing Library, Playwright с axe,
структура папок из CODE_STYLE.md, блок `# project` в `.gitignore`, GitHub
Actions (lint, typecheck, test, build).

Решения и отклонения:

- pnpm обновлен с 10.13.1 до 10.34.9, потому что старая версия не знает
  `minimumReleaseAge`
- Next 16.5.0 вышел за несколько часов до установки и не проходил задержку
  свежих версий, поэтому `next`, `@next/*` и `eslint-config-next` добавлены в
  `minimumReleaseAgeExclude`
- scaffold включил `cacheComponents`, `partialPrefetching`, `reactCompiler` и
  загрузчик `@tailwindcss/turbopack`, они оставлены как есть до решения
  владельца
- simple-import-sort не ставит `import type` перед значениями внутри группы,
  оставлен порядок по умолчанию; добавлена группа `@/messages` после `@/data`
- страница `/` временная, текст берется из `src/messages/ru.json`

Проверки: lint, typecheck, test, build и e2e с axe проходят. Публикация на
Vercel и push в origin не выполнялись, ссылки пока нет.

Ошибки ИИ и правки владельца: см. `worklog/001-project-foundation.json`. Поле
`ownerFixes` пустое до остановки владельца.
