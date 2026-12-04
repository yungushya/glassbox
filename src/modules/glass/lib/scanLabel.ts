const BLOCKER_SELECTOR =
  '[data-glass-dock], [data-glass-note][data-visible="true"], [data-glass-dot]';

interface IBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export function isBoxOverlap(a: IBox, b: IBox): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

export function syncScanLabel(line: HTMLElement): void {
  const label = line.querySelector<HTMLElement>('[data-glass-scan-label]');

  if (!label) return;

  const box = label.getBoundingClientRect();
  const isBlocked = Array.from(
    document.querySelectorAll<HTMLElement>(BLOCKER_SELECTOR)
  ).some((element) => isBoxOverlap(box, element.getBoundingClientRect()));

  label.style.visibility = isBlocked ? 'hidden' : '';
}
