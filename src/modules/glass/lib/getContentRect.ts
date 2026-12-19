import {
  VISIBLE_BOX_TAGS,
  XRAY_IGNORE_ATTRIBUTE
} from '@/modules/glass/constants/layout';
import { clipRect } from '@/modules/glass/lib/clipRect';
import { getDocumentRect } from '@/modules/glass/lib/getDocumentRect';
import { unionRects } from '@/modules/glass/lib/unionRects';
import type { IRect } from '@/modules/glass/types/glass.types';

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

const clipsContent = (style: CSSStyleDeclaration) =>
  style.overflowX !== 'visible' || style.overflowY !== 'visible';

const collect = (element: Element, rects: IRect[], clip: IRect | null) => {
  if (element.hasAttribute(XRAY_IGNORE_ATTRIBUTE)) return;

  const style = getComputedStyle(element);

  if (style.display === 'none' || style.visibility === 'hidden') return;

  const own = toRect(element.getBoundingClientRect());

  if (hasOwnBox(element, style)) {
    const visible = clipRect(own, clip);

    if (visible) rects.push(visible);
  }

  const clips = clipsContent(style);
  const childClip = clips ? clipRect(own, clip) : clip;

  if (clips && !childClip) return;

  if (element.tagName.toLowerCase() === 'svg') return;

  const isClosedDetails =
    element instanceof HTMLDetailsElement && !element.open;

  element.childNodes.forEach((node) => {
    if (node instanceof Element) {
      if (isClosedDetails && node.tagName.toLowerCase() !== 'summary') return;

      collect(node, rects, childClip);

      return;
    }

    if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) return;

    const range = document.createRange();

    range.selectNodeContents(node);
    const visible = clipRect(toRect(range.getBoundingClientRect()), childClip);

    if (visible) rects.push(visible);
  });
};

export function getContentRects(
  element: HTMLElement,
  body: HTMLElement
): IRect[] {
  const base = getDocumentRect(element, body);
  const rootRect = element.getBoundingClientRect();
  const rects: IRect[] = [];

  collect(element, rects, null);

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
