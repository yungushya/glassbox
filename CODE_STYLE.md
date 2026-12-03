# CODE_STYLE.md - архитектура и стиль кода

Это правила проекта. Следовать им, не придумывать свое. Если правило неясно или противоречит другому, спросить владельца.

## Структура

```
src/
  app/            маршруты и только тонкие page.tsx, layout.tsx, sitemap.ts, robots.ts, manifest.ts, иконки
  screens/        композиции страниц (не pages: папка src/pages зарезервирована в Next)
  modules/        домены: glass, orders, landing, timeline ...
    <domain>/
      components/ компоненты домена, hooks/ рядом с ними
      hooks/ types/ constants/ lib/   (только то, что нужно домену)
      index.ts    публичная граница модуля
  components/
    ui/           Button.tsx, Input.tsx, Typography.tsx ..., index.ts. Плоско, без папки на каждый компонент
    layout/       Header, Footer и подобное
  contexts/
    intl/         обертка над next-intl
    theme/        обертка над next-themes
  hooks/          общие хуки
  constants/      общие константы
  types/          общие типы, файлы *.types.ts
  lib/            утилиты (cn и прочее)
  messages/       ru.json, en.json
  data/           stack.ts и сгенерированные commits.json, snapshots.json
  styles/         глобальные стили, токены
worklog/          записи журнала
```

Если появляется папка, которой тут нет, ее место выбирается по смыслу и сообщается владельцу. Алиас `@/*` указывает на `src/*`.

## Баррели (index.ts)

- Баррель есть там, где папка является публичной границей группы и на нее ссылаются снаружи: `components/ui`, `components/layout`, `contexts/intl`, `contexts/theme`, корень каждого модуля, `screens`
- Внутри только `export * from './File'`, никакой логики
- Баррелей нет в `types`, `hooks`, `constants`, `lib`, `data`. Импорт по полному пути: `@/types/message.types`, `@/hooks/usePolling`, `@/constants/routes`
- Баррель на уровне выше не добавляет дублей: если в папке всего один файл и снаружи его никто не импортирует массово, баррель не нужен
- Из баррелей нельзя экспортировать то, что используется только внутри папки

## Хуки компонентов

Логика, которой в компоненте больше нескольких строк (состояние, эффекты, обработчики), выносится в хук рядом: `hooks/useИмяКомпонента.ts`, возвращает объект с нужным. Хук на три строки это шум. Баррелей в `hooks/` нет. Такие хуки удобно тестировать.

## Контексты

Каждый контекст это мини-модуль с `index.ts` и публичным API.
- `contexts/intl`: `IntlProvider.tsx` (клиентская обертка), `useIntl.ts` (переэкспорт под тем же именем), `IntlText.tsx` (текст по типизированному ключу `MessagePath`, values, html), `helpers/getDictionary.ts` (server-only, динамический import словаря), `index.ts`. Типы `Locale` и `MessagePath` в `@types/intl.d.ts`, ключи берутся из `ru.json`. Под капотом next-intl, снаружи API остается нашим
- `contexts/theme`: обертка над next-themes, `useTheme`, режимы light, dark, system, анимация круга через View Transitions из точки клика. Без вспышки темы при загрузке

## Именование и код

- Интерфейсы с префиксом `I`: `ITodoItem`. Общие типы в `src/types/*.types.ts`, типы модуля в его `types/`, интерфейс пропсов над компонентом
- Константы в верхнем регистре с `as const`
- Пропсы-обработчики `onSomething`, внутренние тоже `onSubmit`
- Ранние возвраты: `if (!trimmed) return;`
- Между логическими блоками внутри функции пустая строка
- В JSX между всеми соседними элементами и компонентами (тегами одного уровня) пустая строка, без исключений, в том числе у однострочных. Одиночный дочерний элемент и текст пустых строк не требуют
- Классы Tailwind склеивать утилитой `cn`, условные передавать аргументами, без шаблонных строк. Компоненты, принимающие `className`, тоже собирают класс через `cn`
- Варианты компонентов через cva. Все стили из дизайн-системы, ничего одноразового. Текст только через компонент Typography
- Нативные элементы: `form`, `input`, `button`, `ul` и `li`
- React Compiler включен, поэтому useMemo, useCallback и memo не писать, пока нет измеренной причины. Если компилятор пропускает компонент, разобраться, а не обходить вручную
- `'use client'` только там, где нужен
- Комментарии в коде не писать
- Именованные экспорты, не default (кроме файлов, где этого требует Next)

## TypeScript

`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`. Без `any`. `as` только с обоснованием.

## Глобальные стили

Один глобальный css-файл в `src/styles`, структура на директивах Tailwind 4. Директивы `@base` в Tailwind нет, вместо нее `@layer base`.
- `@import 'tailwindcss'` в начале. Он уже включает Preflight, это встроенный сброс и нормализация стилей, второй ресет поверх не добавлять, только дополнять
- `@theme` для всех токенов дизайн-системы: цвета, шрифты, размеры, отступы, радиусы, тени, брейкпоинты, длительности и кривые анимаций
- `@layer base` для базовых стилей: размер и сглаживание шрифта на html и body, плавная прокрутка (отключается при reduced-motion), стили фокуса `:focus-visible` из дизайн-системы, выделение текста, цвет схемы для темы
- `@layer components` только для того, что нельзя выразить компонентом с cva и утилитами
- `@utility` для собственных утилит, `@custom-variant` для вариантов вроде темной темы
- переменные темы через `@theme` и переопределение для темной темы, чтобы компоненты не зависели от значений
- одноразовых значений в компонентах нет, все берется из `@theme`

## Форматирование (Prettier)

- semi: true
- singleQuote: true, jsxSingleQuote: true
- trailingComma: none
- tabWidth: 2, useTabs: false
- printWidth: 80
- endOfLine: lf
- arrowParens: always
- bracketSpacing: true, bracketSameLine: false
- singleAttributePerLine: true
- proseWrap: always для md
- сортировка классов Tailwind: prettier-plugin-tailwindcss, опция tailwindStylesheet (путь к глобальному css, нужна для Tailwind 4) и tailwindFunctions: cn, cva, clsx. Проверить имена опций по актуальной документации плагина

## Порядок импортов

Группы по порядку, между группами пустая строка. Группы без существующей папки в проекте убирать, при новой папке вставлять по смыслу.
1. react
2. next
3. пакеты (`^@?\w`)
4. `@/contexts`
5. `@/lib`
6. `@/hooks`
7. `@/types`
8. `@/constants`
9. `@/data`
10. `@/modules`
11. `@/components`
12. `@/screens`
13. `@/styles`
14. относительные (`./`, `../`)

В пределах группы импорты типов (`import type`) стоят перед импортами значений. Если simple-import-sort так не умеет из коробки, оставить его порядок по умолчанию и сообщить владельцу.

## ESLint

typescript-eslint, react-hooks, jsx-a11y, eslint-plugin-react только с правилом react/jsx-newline (prevent: false, allowMultilines: false), naming-convention (интерфейсы с I), no-console (разрешены warn и error). Порядок импортов задает eslint-plugin-simple-import-sort (правила imports и exports) по группам из раздела выше. Исправляется командой `eslint --fix` и при сохранении в VS Code.

## Тесты

Тестируется только чувствительное: чистая логика, хуки с логикой, схемы Zod, сторы, алгоритмы (раскладка аннотаций, лента, фильтры), несколько сквозных сценариев Playwright, axe на ключевых страницах. Не тестируются стили, анимации и тривиальные компоненты. Процент покрытия не цель. Логику пишем через TDD.