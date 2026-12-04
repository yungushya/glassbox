import { scrollToPosition } from './smoothScroll';

const STABLE_MS = 400;
const TIMEOUT_MS = 2500;
const USER_EVENTS = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;

const getMaxScroll = () =>
  Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

export function restoreScroll(target: number): () => void {
  if (target <= 0) {
    scrollToPosition(0);

    return () => undefined;
  }

  const startedAt = performance.now();
  let frame = 0;
  let lastHeight = -1;
  let stableSince = startedAt;
  let isCancelled = false;

  const stop = () => {
    isCancelled = true;
    cancelAnimationFrame(frame);

    for (const name of USER_EVENTS) {
      window.removeEventListener(name, stop);
    }
  };

  const tick = (now: number) => {
    if (isCancelled) return;

    const height = document.documentElement.scrollHeight;

    if (height !== lastHeight) {
      lastHeight = height;
      stableSince = now;
      scrollToPosition(Math.min(target, getMaxScroll()));
    }

    const isDone =
      now - startedAt > TIMEOUT_MS ||
      (getMaxScroll() >= target && now - stableSince > STABLE_MS);

    if (isDone) {
      stop();

      return;
    }

    frame = requestAnimationFrame(tick);
  };

  for (const name of USER_EVENTS) {
    window.addEventListener(name, stop, { passive: true });
  }

  frame = requestAnimationFrame(tick);

  return stop;
}
