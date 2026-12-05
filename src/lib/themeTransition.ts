import { flushSync } from 'react-dom';

import { DURATION_MS, EASE } from '@/constants/motion';
import { REDUCED_MOTION_QUERY } from '@/constants/motion-queries';

export interface IThemeOrigin {
  x: number;
  y: number;
}

export const getRevealRadius = (
  origin: IThemeOrigin,
  width: number,
  height: number
) =>
  Math.hypot(
    Math.max(origin.x, width - origin.x),
    Math.max(origin.y, height - origin.y)
  );

export const runThemeTransition = async (
  update: VoidFunction,
  origin?: IThemeOrigin
) => {
  const canAnimate =
    origin !== undefined &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches;

  if (!canAnimate) {
    update();

    return;
  }

  const radius = getRevealRadius(origin, window.innerWidth, window.innerHeight);
  const transition = document.startViewTransition(() => {
    flushSync(update);
  });

  const reveal = transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${origin.x}px ${origin.y}px)`,
          `circle(${radius}px at ${origin.x}px ${origin.y}px)`
        ]
      },
      {
        duration: DURATION_MS.reveal,
        easing: `cubic-bezier(${EASE.reveal.join(', ')})`,
        pseudoElement: '::view-transition-new(root)'
      }
    );
  });

  await Promise.allSettled([reveal, transition.finished]);
};
