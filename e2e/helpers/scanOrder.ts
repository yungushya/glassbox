import type { Page } from '@playwright/test';

export interface IScanOrderReport {
  samples: number;
  blocks: number;
  cardsAtStart: number;
  dotsAtStart: number;
  earlyFrames: string[];
  earlyAnnotations: string[];
  annotationsBeforeFrame: string[];
  hiddenButReachable: string[];
  orderViolations: string[];
  duplicates: string[];
  finalFrames: number;
  finalCards: number;
  finalDots: number;
  sawPartial: boolean;
}

export const sampleScanOrder = (
  page: Page,
  options: { clickToggle: boolean; timeoutMs?: number }
): Promise<IScanOrderReport> =>
  page.evaluate(
    ({ clickToggle, timeoutMs }) =>
      new Promise<IScanOrderReport>((resolve) => {
        const report: IScanOrderReport = {
          samples: 0,
          blocks: 0,
          cardsAtStart: -1,
          dotsAtStart: -1,
          earlyFrames: [],
          earlyAnnotations: [],
          annotationsBeforeFrame: [],
          hiddenButReachable: [],
          orderViolations: [],
          duplicates: [],
          finalFrames: 0,
          finalCards: 0,
          finalDots: 0,
          sawPartial: false
        };
        const firstSeen = new Map<string, number>();
        const startedAt = performance.now();

        if (clickToggle) {
          const button = Array.from(
            document.querySelectorAll<HTMLButtonElement>(
              '[data-site-header] button'
            )
          ).find((item) => item.getAttribute('aria-pressed') !== null);

          button?.click();
        }

        const readBlocks = () =>
          Array.from(
            document.querySelectorAll<HTMLElement>('[data-glass-content]')
          ).map((element) => {
            const top = parseFloat(element.style.top);

            return {
              id: element.dataset.glassContent ?? '',
              top,
              bottom: top + parseFloat(element.style.height)
            };
          });

        const tick = () => {
          const line = document.querySelector('[data-glass-scan-line]');
          const layer = document.querySelector('[data-glass-layer]');
          const elapsed = performance.now() - startedAt;

          if (layer && line) {
            report.samples += 1;

            const lineY = line.getBoundingClientRect().top + window.scrollY;
            const blocks = readBlocks();
            const byId = new Map(blocks.map((block) => [block.id, block]));
            const frames = new Set(
              Array.from(
                document.querySelectorAll<HTMLElement>('[data-glass-frame]')
              ).map((element) => element.dataset.glassFrame ?? '')
            );
            const cards = Array.from(
              document.querySelectorAll<HTMLElement>('article[data-glass-note]')
            );
            const visibleCards = cards.filter(
              (card) => getComputedStyle(card).visibility === 'visible'
            );
            const dots = Array.from(
              document.querySelectorAll<HTMLElement>('[data-glass-dot]')
            );
            const annotations = [
              ...visibleCards.map((card) => ({
                key: `card:${card.id}`,
                blockId: card.id.replace(/^glass-note-/, '')
              })),
              ...dots.map((dot) => ({
                key: `dot:${dot.dataset.glassDot ?? ''}`,
                blockId: dot.dataset.glassDot ?? ''
              }))
            ];

            report.blocks = document.querySelectorAll('[data-xray-id]').length;

            if (report.cardsAtStart < 0) {
              report.cardsAtStart = visibleCards.length;
              report.dotsAtStart = dots.length;
            }

            for (const card of cards) {
              const isVisible = getComputedStyle(card).visibility === 'visible';

              if (!isVisible && !card.hasAttribute('inert'))
                report.hiddenButReachable.push(card.id);
            }

            for (const frame of frames) {
              const block = byId.get(frame);

              if (block && lineY < block.top - 1)
                report.earlyFrames.push(frame);
            }

            for (const { key, blockId } of annotations) {
              const block = byId.get(blockId);

              if (block && lineY < block.bottom - 1)
                report.earlyAnnotations.push(key);

              if (!frames.has(blockId)) report.annotationsBeforeFrame.push(key);

              if (!firstSeen.has(key)) firstSeen.set(key, report.samples);
            }

            const total = frames.size;

            if (total > 0 && total < report.blocks) report.sawPartial = true;
          }

          const isDone = report.samples > 5 && !line;

          if (isDone || elapsed > timeoutMs) {
            const blocks = readBlocks();
            const ordered = blocks
              .filter((block) => firstSeen.has(`card:glass-note-${block.id}`))
              .sort((a, b) => a.top - b.top);

            for (let index = 1; index < ordered.length; index += 1) {
              const previous = ordered[index - 1];
              const current = ordered[index];

              if (!previous || !current) continue;

              const before = firstSeen.get(`card:glass-note-${previous.id}`);
              const after = firstSeen.get(`card:glass-note-${current.id}`);

              if (before !== undefined && after !== undefined && after < before)
                report.orderViolations.push(`${previous.id}>${current.id}`);
            }

            const dotOrdered = blocks
              .filter((block) => firstSeen.has(`dot:${block.id}`))
              .sort((a, b) => a.top - b.top);

            for (let index = 1; index < dotOrdered.length; index += 1) {
              const previous = dotOrdered[index - 1];
              const current = dotOrdered[index];

              if (!previous || !current) continue;

              const before = firstSeen.get(`dot:${previous.id}`);
              const after = firstSeen.get(`dot:${current.id}`);

              if (before !== undefined && after !== undefined && after < before)
                report.orderViolations.push(`${previous.id}>${current.id}`);
            }

            const frameIds = Array.from(
              document.querySelectorAll<HTMLElement>('[data-glass-frame]')
            ).map((element) => element.dataset.glassFrame ?? '');
            const cardIds = Array.from(
              document.querySelectorAll('article[data-glass-note]')
            ).map((element) => element.id);
            const dotIds = Array.from(
              document.querySelectorAll<HTMLElement>('[data-glass-dot]')
            ).map((element) => element.dataset.glassDot ?? '');

            for (const ids of [frameIds, cardIds, dotIds]) {
              if (new Set(ids).size !== ids.length)
                report.duplicates.push(ids.join(','));
            }

            report.finalFrames = frameIds.length;
            report.finalCards = Array.from(
              document.querySelectorAll<HTMLElement>('article[data-glass-note]')
            ).filter(
              (card) => getComputedStyle(card).visibility === 'visible'
            ).length;
            report.finalDots = dotIds.length;
            resolve(report);

            return;
          }

          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      }),
    { clickToggle: options.clickToggle, timeoutMs: options.timeoutMs ?? 40_000 }
  );
