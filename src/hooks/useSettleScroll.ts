import { type RefObject, useLayoutEffect } from 'react';

export const SETTLING_ATTRIBUTE = 'data-settling';
export const SETTLE_SCOPE_ATTRIBUTE = 'data-settle-scope';

const SETTLE_LIMIT_MS = 1200;
const LAYOUT_PROPERTIES = ['grid-template-rows', 'max-height'];

const isFiniteAnimation = (animation: Animation) =>
  animation.effect?.getComputedTiming().iterations !== Infinity;

const isLayoutAnimation = (animation: Animation) =>
  (animation.playState === 'running' || animation.playState === 'paused') &&
  isFiniteAnimation(animation) &&
  (animation instanceof CSSAnimation ||
    (animation instanceof CSSTransition &&
      LAYOUT_PROPERTIES.includes(animation.transitionProperty)));

export const useSettleScroll = (
  targetRef: RefObject<HTMLElement | null>,
  stateKey: string
) => {
  useLayoutEffect(() => {
    const target = targetRef.current;

    if (!target) return;

    const scope = target.closest(`[${SETTLE_SCOPE_ATTRIBUTE}]`) ?? target;
    let isCancelled = false;
    let isWaiting = false;
    let startedAt = 0;

    const settle = (isMarked: boolean) => {
      const animations = scope
        .getAnimations({ subtree: true })
        .filter(isLayoutAnimation);

      if (!isWaiting) startedAt = performance.now();

      const remaining = SETTLE_LIMIT_MS - (performance.now() - startedAt);

      if (animations.length === 0 || remaining <= 0) {
        target.removeAttribute(SETTLING_ATTRIBUTE);
        isWaiting = false;

        return;
      }

      if (isMarked) target.setAttribute(SETTLING_ATTRIBUTE, '');

      isWaiting = true;

      const limit = new Promise<void>((resolve) => {
        window.setTimeout(resolve, remaining);
      });

      void Promise.race([
        Promise.allSettled(animations.map((item) => item.finished)),
        limit
      ]).then(() => {
        if (!isCancelled) settle(isMarked);
      });
    };

    const onAnimationStart = () => {
      if (!isWaiting) settle(false);
    };

    scope.addEventListener('animationstart', onAnimationStart);
    scope.addEventListener('transitionrun', onAnimationStart);
    settle(true);

    return () => {
      isCancelled = true;
      scope.removeEventListener('animationstart', onAnimationStart);
      scope.removeEventListener('transitionrun', onAnimationStart);
    };
  }, [targetRef, stateKey]);
};
