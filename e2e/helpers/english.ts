import type { Page } from '@playwright/test';

export const EN_PATHS = [
  '/en',
  '/en/design',
  '/en/orders',
  '/en/orders/form',
  '/en/orders/table',
  '/en/orders/dashboard',
  '/en/ai-workflow',
  '/en/stack'
] as const;

export const toRuPath = (path: string) => path.replace(/^\/en/, '') || '/';

export const findCyrillicOutsideJournal = (page: Page) =>
  page.evaluate(() => {
    const CYRILLIC = /[А-Яа-яЁё]/;
    const found: string[] = [];
    const inJournal = (node: Node) =>
      Boolean(
        (node instanceof Element ? node : node.parentElement)?.closest(
          '[data-journal-original]'
        )
      );

    const walker = document.createTreeWalker(
      document.documentElement,
      NodeFilter.SHOW_TEXT
    );

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      const text = node.textContent ?? '';

      if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
      if (!CYRILLIC.test(text) || inJournal(node)) continue;

      found.push(`text: ${text.trim().slice(0, 80)}`);
    }

    for (const element of document.querySelectorAll('*')) {
      if (inJournal(element)) continue;

      for (const name of ['aria-label', 'title', 'alt', 'placeholder']) {
        const value = element.getAttribute(name) ?? '';

        if (CYRILLIC.test(value)) found.push(`${name}: ${value.slice(0, 80)}`);
      }
    }

    if (CYRILLIC.test(document.title)) found.push(`title: ${document.title}`);

    for (const meta of document.querySelectorAll('meta[content]')) {
      const value = meta.getAttribute('content') ?? '';

      if (CYRILLIC.test(value)) found.push(`meta: ${value.slice(0, 80)}`);
    }

    return found;
  });

export const findIsoDatesOutsideJournal = (page: Page) =>
  page.evaluate(() => {
    const ISO = /\d{4}-\d{2}-\d{2}/;
    const found: string[] = [];
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT
    );

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;
      const text = node.textContent ?? '';

      if (!parent || ['SCRIPT', 'STYLE'].includes(parent.tagName)) continue;
      if (!ISO.test(text)) continue;
      if (parent.closest('[data-journal-original]')) continue;

      found.push(text.trim().slice(0, 80));
    }

    return found;
  });
