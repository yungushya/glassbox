import type { Page } from '@playwright/test';

export interface IScanContentReport {
  samples: number;
  blocks: number;
  sawPending: boolean;
  sawShown: boolean;
  earlyText: string[];
  earlyReachable: string[];
  earlyMarks: string[];
  partialCards: string[];
  finalShownCards: number;
  finalDots: number;
}

export const sampleScanContent = (page: Page): Promise<IScanContentReport> =>
  page.evaluate(
    () =>
      new Promise<IScanContentReport>((resolve) => {
        const report: IScanContentReport = {
          samples: 0,
          blocks: 0,
          sawPending: false,
          sawShown: false,
          earlyText: [],
          earlyReachable: [],
          earlyMarks: [],
          partialCards: [],
          finalShownCards: 0,
          finalDots: 0
        };
        const startedAt = performance.now();
        const button = Array.from(
          document.querySelectorAll<HTMLButtonElement>(
            '[data-site-header] button'
          )
        ).find((item) => item.getAttribute('aria-pressed') !== null);

        button?.click();

        const isShown = (element: Element) => {
          const own = getComputedStyle(element).visibility;

          if (own === 'hidden' || own === 'collapse') return false;

          for (
            let node: Element | null = element;
            node;
            node = node.parentElement
          ) {
            const style = getComputedStyle(node);

            if (style.display === 'none' || parseFloat(style.opacity) === 0)
              return false;
          }

          return true;
        };

        const isReachable = (element: Element) =>
          !element.closest('[inert]') && !element.closest('[aria-hidden=true]');

        const textElements = (root: Element) => {
          const found: Element[] = [];
          const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

          for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.textContent?.trim() && node.parentElement)
              found.push(node.parentElement);
          }

          return found;
        };

        const tick = () => {
          const line = document.querySelector('[data-glass-scan-line]');
          const layer = document.querySelector('[data-glass-layer]');
          const elapsed = performance.now() - startedAt;

          if (layer && line) {
            report.samples += 1;

            const lineY = line.getBoundingClientRect().top + window.scrollY;
            const blocks = Array.from(
              document.querySelectorAll<HTMLElement>('[data-glass-content]')
            ).map((element) => ({
              id: element.dataset.glassContent ?? '',
              bottom:
                parseFloat(element.style.top) + parseFloat(element.style.height)
            }));
            const passedCount = blocks.filter(
              (block) => block.bottom <= lineY + 1
            ).length;
            const byId = new Map(blocks.map((block) => [block.id, block]));

            report.blocks = document.querySelectorAll('[data-xray-id]').length;

            let shownCards = 0;

            for (const card of document.querySelectorAll<HTMLElement>(
              'article[data-glass-note]'
            )) {
              const blockId = card.id.replace(/^glass-note-/, '');
              const block = byId.get(blockId);
              const cardShown = isShown(card);
              const texts = textElements(card);
              const shownTexts = texts.filter(isShown);
              const isEarly = !!block && lineY < block.bottom - 1;

              if (cardShown) shownCards += 1;

              if (isEarly) {
                report.sawPending = true;

                if (cardShown || shownTexts.length > 0)
                  report.earlyText.push(blockId);

                if (isReachable(card)) report.earlyReachable.push(blockId);
              } else if (cardShown) {
                report.sawShown = true;

                const style = getComputedStyle(card);
                const hasBackground =
                  style.backgroundColor !== 'rgba(0, 0, 0, 0)' &&
                  style.backgroundColor !== 'transparent';
                const hasBorder = parseFloat(style.borderTopWidth) > 0;

                if (shownTexts.length > 0 && !(hasBackground && hasBorder))
                  report.partialCards.push(blockId);
              }
            }

            const marks = [
              ...document.querySelectorAll('[data-glass-dot]'),
              ...document.querySelectorAll('[data-glass-layer] svg g g')
            ].filter(isShown);

            if (marks.length > passedCount)
              report.earlyMarks.push(`${marks.length}>${passedCount}`);

            if (shownCards > passedCount)
              report.earlyMarks.push(`cards ${shownCards}>${passedCount}`);
          }

          const isDone = report.samples > 5 && !line;

          if (isDone || elapsed > 40_000) {
            report.finalShownCards = Array.from(
              document.querySelectorAll<HTMLElement>('article[data-glass-note]')
            ).filter(isShown).length;
            report.finalDots =
              document.querySelectorAll('[data-glass-dot]').length;
            resolve(report);

            return;
          }

          requestAnimationFrame(tick);
        };

        requestAnimationFrame(tick);
      })
  );
