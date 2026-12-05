import { XRAY_SELECTOR } from '@/modules/glass/constants/layout';

export const INERT_ATTRIBUTE = 'data-glass-inert';

const KEEP_SELECTOR = [
  '[data-site-header]',
  '[data-glass-layer]',
  '[role="dialog"]',
  '[data-radix-portal]',
  'nextjs-portal',
  'next-route-announcer'
].join(',');

const PASSIVE_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'LINK',
  'TEMPLATE',
  'NOSCRIPT'
]);

const hasInteractiveInside = (element: Element) =>
  element.querySelector(XRAY_SELECTOR) !== null ||
  element.querySelector(KEEP_SELECTOR) !== null;

export function clearGlassInert(root: ParentNode): void {
  root.querySelectorAll(`[${INERT_ATTRIBUTE}]`).forEach((element) => {
    element.removeAttribute('inert');
    element.removeAttribute(INERT_ATTRIBUTE);
  });
}

export function applyGlassInert(root: HTMLElement): void {
  clearGlassInert(root);

  const visit = (parent: Element) => {
    for (const child of Array.from(parent.children)) {
      if (PASSIVE_TAGS.has(child.tagName)) continue;
      if (child.matches(XRAY_SELECTOR) || child.matches(KEEP_SELECTOR))
        continue;
      if (child.hasAttribute('inert')) continue;

      if (hasInteractiveInside(child)) {
        visit(child);
        continue;
      }

      child.setAttribute('inert', '');
      child.setAttribute(INERT_ATTRIBUTE, '');
    }
  };

  visit(root);
}
