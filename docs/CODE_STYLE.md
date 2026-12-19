# CODE_STYLE.md - архитектура и стиль кода

Это правила проекта. Следовать им, не придумывать свое. Если правило неясно или противоречит другому, спросить владельца.

## Структура

```
src/
  app/            маршруты и только тонкие page.tsx, layout.tsx, sitemap.ts, robots.ts, manifest.ts, иконки. Страницы одним набором в [locale]/
  proxy.ts        подключение языка по routing (next-intl, правила as-needed)
  screens/        композиции страниц (не pages: папка src/pages зарезервирована в Next)
  modules/        домены: glass, orders, landing, workflow ...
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
- `contexts/intl`: `IntlProvider.tsx` (клиентская обертка), `useIntl.ts` (переэкспорт под тем же именем), `IntlText.tsx` (текст по типизированному ключу `TMessagePath`, values, html), `helpers/getDictionary.ts` (server-only, динамический import словаря), `index.ts`. Типы `TLocale` и `TMessagePath` в `@types/intl.d.ts`, ключи берутся из `ru.json`. Под капотом next-intl, снаружи API остается нашим
- `contexts/intl` маршрутизация: `routing.ts` (defineRouting: список локалей, defaultLocale ru, localePrefix as-needed, без определения языка по заголовкам и cookie, чтобы адреса были статичными), `navigation.ts` (Link, usePathname, getPathname через createNavigation; useRouter и redirect добавлять при первом использовании), `request.ts` (конфигурация сервера для плагина в next.config.ts), `helpers/resolveLocale.ts` (проверка локали из params, notFound и setRequestLocale). Нативные Link и роутер Next не использовать, только из `@/contexts/intl`
- `contexts/theme`: обертка над next-themes, `useTheme`, режимы light, dark, system, анимация круга через View Transitions из точки клика. Без вспышки темы при загрузке

## Именование и код

- Интерфейсы с префиксом `I` (`ITodoItem`, в том числе интерфейс пропсов компонента), псевдонимы типов `type` с префиксом `T` (`TTodoItem`), перечисления `enum` с префиксом `E` (`ETodoStatus`). Параметры универсальных типов (generic) и импортируемые внешние типы правилом не затрагиваются. Общие типы в `src/types/*.types.ts`, типы модуля в его `types/`, интерфейс пропсов над компонентом
- Сторы Zustand: `IИмяStates` (данные), `IИмяActions` (действия), `IИмяStore extends IИмяStates, IИмяActions`, начальные данные в константе `initStates`, стор собирается как `...initStates` и действия. Исключение для имен типов: `AppConfig` в `src/types/intl.d.ts`, имя диктует next-intl
- Константы в верхнем регистре с `as const`
- Пропсы-обработчики `onSomething`, внутренние тоже `onSubmit`
- Ранние возвраты: `if (!trimmed) return;`
- Перед `return` внутри блока пустая строка. Исключения: однострочный ранний возврат `if (!x) return;` и `return` первым оператором блока
- Импорты внутри `src/` только через алиас `@/`, относительные `../` запрещены. `./` из той же папки разрешены, но в `src/` в файлах, где уже есть импорты через алиас, соседние модули тоже подключаются через `@/`. `./` остаются в баррелях (`index.ts`), для JSON и других ассетов и в тестах без алиасных импортов. Правило eslint запрещает только `../`. В e2e и конфигурациях алиас не настроен, правило там не действует, как и на трех файлах, которые тянут `package.json` и `scripts/contrast.mjs` из-за пределов `src`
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

Конфигурация лежит в `.prettierrc` (JSON без расширения). Проверка: `pnpm format:check`.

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

typescript-eslint, react-hooks, jsx-a11y, eslint-plugin-react только с правилом react/jsx-newline (prevent: false, то есть пустая строка между всеми соседними JSX-элементами обязательна; prevent: true делает обратное), naming-convention (интерфейсы с I, type с T, enum с E), padding-line-between-statements (пустая строка перед return), no-restricted-imports (запрет `../` в `src/`, нужен алиас `@/`), no-console (разрешены warn и error). Порядок импортов задает eslint-plugin-simple-import-sort (правила imports и exports) по группам из раздела выше. Все эти правила проверяет `pnpm lint` и lint-staged в Lefthook. Исправляется командой `eslint --fix` и при сохранении в VS Code.

## Тесты

Тестируется только чувствительное: чистая логика, хуки с логикой, схемы Zod, сторы, алгоритмы (раскладка аннотаций, фильтры), несколько сквозных сценариев Playwright, axe на ключевых страницах. Не тестируются стили, анимации и тривиальные компоненты. Процент покрытия не цель. Логику пишем через TDD.
## Языки

Страницы лежат один раз в `src/app/[locale]/`. Русский открывается без префикса (`/orders`), остальные языки с префиксом (`/en/orders`), `/ru/...` перенаправляет на адрес без префикса. Типы `TLocale` и списки языков берутся из `routing.locales`, жесткие условия вида `locale === 'ru'` в коде не пишутся: для исходного языка есть `DEFAULT_LOCALE`.

Чтобы добавить язык:
1. дописать код языка в `locales` в `src/contexts/intl/routing.ts`
2. добавить словарь `src/messages/<код>.json` с теми же ключами, что в `ru.json`, включая `layout.language.short.<код>` и `layout.language.switchTo.<код>` во всех словарях
3. тип проверит остальное: `INTL_TAGS` и `OG_LOCALES` в `src/constants/intl.ts` и `ZONE_LABELS` в `src/lib/formatDateTime.ts` требуют записи для нового языка; имена клиентов в `src/data/orderClients.ts` необязательны (без них берется русский вариант), их добавить вручную

Новых папок и страниц, sitemap и hreflang руками править не нужно.

## Стек проекта

- pnpm, поле packageManager в package.json, настройка задержки свежих версий пакетов (minimumReleaseAge, проверить актуальное имя в документации pnpm)
- Next.js (App Router, src, Turbopack по умолчанию, отдельных файлов конфигурации Turbopack не создавать), React с включенным React Compiler (reactCompiler: true), TypeScript strict
- Tailwind, cva, clsx и tailwind-merge (функция cn), Typography как единая типографика
- Zustand, React Hook Form, Zod
- Radix или shadcn: брать только нужные компоненты (Dialog, Popover, Tooltip, Switch, Slider, Tabs, DropdownMenu) и полностью перерабатывать под нашу дизайн-систему
- Motion для переходов интерфейса, GSAP для таймлайна сканирования и сцен лендинга, оба грузить лениво. Перед использованием GSAP проверить актуальную лицензию
- Floating UI (@floating-ui/react-dom) для позиционирования списка Select и подсказок: список выбора не обрезается блоками с overflow и умещается в экран
- Sonner для тостов (один Toaster, оформление под дизайн-систему через unstyled и classNames)
- lucide-react для иконок (только используемые, никаких самодельных значков)
- Lenis для плавного тяжелого скролла (правила в docs/DESIGN.md)
- next-themes для темы, next-intl для локализации
- Vitest, Testing Library, Playwright, axe
- ESLint (typescript-eslint, react-hooks, jsx-a11y, naming-convention), eslint-plugin-simple-import-sort (порядок импортов по группам из docs/CODE_STYLE.md), Prettier с prettier-plugin-tailwindcss (форматирование и сортировка классов Tailwind), Lefthook, commitlint
- Деплой статикой на Vercel
