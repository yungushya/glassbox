import { VISIBLE_BOX_TAGS, XRAY_IGNORE_ATTRIBUTE } from '../constants/layout';
import type { IRect } from '../types/glass.types';
import { getDocumentRect } from './getDocumentRect';
import { unionRects } from './unionRects';

const BORDER_SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;

const hasVisibleAlpha = (color: string) => {
  if (color === 'transparent') return false;

  const match =
    /\/\s*([\d.]+%?)\s*\)$/.exec(color) ??
    /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)$/.exec(color);

  if (!match?.[1]) return true;

  return parseFloat(match[1]) > 0;
};

const hasVisibleBorder = (style: CSSStyleDeclaration) =>
  BORDER_SIDES.some(
    (side) =>
      parseFloat(style[`border${side}Width`]) > 0 &&
      style[`border${side}Style`] !== 'none'
  );

const hasOwnBox = (element: Element, style: CSSStyleDeclaration) =>
  (VISIBLE_BOX_TAGS as readonly string[]).includes(
    element.tagName.toUpperCase()
  ) ||
  hasVisibleBorder(style) ||
  hasVisibleAlpha(style.backgroundColor);

const toRect = (rect: DOMRect): IRect => ({
  top: rect.top,
  left: rect.left,
  width: rect.width,
  height: rect.height
});

const collect = (element: Element, rects: IRect[]) => {
  if (element.hasAttribute(XRAY_IGNORE_ATTRIBUTE)) return;

  const style = getComputedStyle(element);

  if (style.display === 'none' || style.visibility === 'hidden') return;

  if (hasOwnBox(element, style)) {
    rects.push(toRect(element.getBoundingClientRect()));
  }

  if (element.tagName.toLowerCase() === 'svg') return;

  element.childNodes.forEach((node) => {
    if (node instanceof Element) {
      collect(node, rects);

      return;
    }

    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return;

    const range = document.createRange();

    range.selectNodeContents(node);
    rects.push(toRect(range.getBoundingClientRect()));
  });
};

export function getContentRects(
  element: HTMLElement,
  body: HTMLElement
): IRect[] {
  const base = getDocumentRect(element, body);
  const rootRect = element.getBoundingClientRect();
  const rects: IRect[] = [];

  collect(element, rects);

  return rects.map((rect) => ({
    top: rect.top - rootRect.top + base.top,
    left: rect.left - rootRect.left + base.left,
    width: rect.width,
    height: rect.height
  }));
}

export function getContentRect(element: HTMLElement, body: HTMLElement): IRect {
  return (
    unionRects(getContentRects(element, body)) ?? getDocumentRect(element, body)
  );
}
