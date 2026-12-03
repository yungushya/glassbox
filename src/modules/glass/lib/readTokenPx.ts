export function readTokenPx(token: string): number {
  const probe = document.createElement('div');

  probe.setAttribute('aria-hidden', 'true');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.paddingLeft = `var(${token})`;
  document.body.append(probe);

  const value = parseFloat(getComputedStyle(probe).paddingLeft);

  probe.remove();

  return Number.isFinite(value) ? value : 0;
}
