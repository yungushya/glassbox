import type { Page } from '@playwright/test';

export interface IAppearance {
  id: string;
  animationName: string;
  duration: number;
  easing: string;
  middleOpacity: boolean;
  middleTransform: boolean;
  rowAnimations: number;
  rowMiddleOpacity: boolean;
  animatedWhilePending: boolean;
  seenPending: boolean;
}

export interface IAppearanceReport {
  cards: IAppearance[];
  dots: IAppearance[];
}

export const sampleAppearance = (page: Page): Promise<IAppearanceReport> =>
  page.evaluate(
    () =>
      new Promise<IAppearanceReport>((resolve) => {
        const records = new Map<string, IAppearance>();
        const startedAt = performance.now();
        let lineGoneAt = 0;
        const button = Array.from(
          document.querySelectorAll<HTMLButtonElement>(
            '[data-site-header] button'
          )
        ).find((item) => item.getAttribute('aria-pressed') !== null);

        button?.click();

        const isMiddle = (value: string) => {
          const number = parseFloat(value);

          return number > 0.02 && number < 0.98;
        };

        const hasShift = (value: string) => {
          if (value === 'none') return false;

          const parts = value
            .replace(/^matrix\(|\)$/g, '')
            .split(',')
            .map(Number);
          const x = parts[4] ?? 0;
          const y = parts[5] ?? 0;

          return Math.abs(x) > 0.01 || Math.abs(y) > 0.01;
        };

        const entryOf = (key: string) => {
          let record = records.get(key);

          if (!record) {
            record = {
              id: key,
              animationName: '',
              duration: 0,
              easing: '',
              middleOpacity: false,
              middleTransform: false,
              rowAnimations: 0,
              rowMiddleOpacity: false,
              animatedWhilePending: false,
              seenPending: false
            };
            records.set(key, record);
          }

          return record;
        };

        const entering = (element: Element) =>
          element
            .getAnimations()
            .filter(
              (animation): animation is CSSAnimation =>
                animation instanceof CSSAnimation &&
                ['enter', 'enter-x', 'dim-in'].includes(animation.animationName)
            );

        const tick = () => {
          const line = document.querySelector('[data-glass-scan-line]');
          const layer = document.querySelector('[data-glass-layer]');

          for (const card of document.querySelectorAll<HTMLElement>(
            'article[data-glass-note]'
          )) {
            const record = entryOf(card.id);
            const animations = entering(card);

            if (card.dataset.visible !== 'true') {
              record.seenPending = true;

              if (animations.length > 0) record.animatedWhilePending = true;

              for (const row of card.querySelectorAll('[class*=animate-row]'))
                if (row.getAnimations().length > 0)
                  record.animatedWhilePending = true;

              continue;
            }

            const [animation] = animations;

            if (animation) {
              const timing = animation.effect?.getComputedTiming();
              const style = getComputedStyle(card);

              record.animationName = animation.animationName;
              record.duration = Number(timing?.duration ?? 0);
              record.easing = timing?.easing ?? '';

              if (isMiddle(style.opacity)) record.middleOpacity = true;

              if (hasShift(style.transform)) record.middleTransform = true;
            }

            const rows = Array.from(
              card.querySelectorAll<HTMLElement>('dl > div')
            );

            for (const row of rows) {
              const rowAnimations = row
                .getAnimations()
                .filter(
                  (item): item is CSSAnimation =>
                    item instanceof CSSAnimation && item.animationName === 'row'
                );

              record.rowAnimations = Math.max(
                record.rowAnimations,
                rowAnimations.length
              );

              if (
                rowAnimations.length > 0 &&
                isMiddle(getComputedStyle(row).opacity)
              )
                record.rowMiddleOpacity = true;
            }
          }

          for (const dot of document.querySelectorAll<HTMLElement>(
            '[data-glass-dot]'
          )) {
            const record = entryOf(dot.dataset.glassDot ?? '');
            const [animation] = entering(dot);

            if (!animation) continue;

            const timing = animation.effect?.getComputedTiming();

            record.animationName = animation.animationName;
            record.duration = Number(timing?.duration ?? 0);
            record.easing = timing?.easing ?? '';

            if (isMiddle(getComputedStyle(dot).opacity))
              record.middleOpacity = true;
          }

          const elapsed = performance.now() - startedAt;
          if (!line && layer && !lineGoneAt) lineGoneAt = performance.now();

          const isDone = lineGoneAt > 0 && performance.now() - lineGoneAt > 900;

          if (isDone || elapsed > 40_000) {
            const all = Array.from(records.values());

            resolve({
              cards: all.filter((item) => item.id.startsWith('glass-note-')),
              dots: all.filter((item) => !item.id.startsWith('glass-note-'))
            });

            return;
          }

          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      })
  );
