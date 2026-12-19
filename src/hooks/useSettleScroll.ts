import { type RefObject, useLayoutEffect } from 'react';

export const SETTLING_ATTRIBUTE = 'data-settling';
export const SETTLE_SCOPE_ATTRIBUTE = 'data-settle-scope';

const COLLAPSE_PROPERTY = 'grid-template-rows';

const isLayoutAnimation = (animation: Animation) =>
  (animation.playState === 'running' || animation.playState === 'paused') &&
  (animation instanceof CSSAnimation ||
    (animation instanceof CSSTransition &&
      animation.transitionProperty === COLLAPSE_PROPERTY));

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

    const settle = () => {
      const animations = scope
        .getAnimations({ subtree: true })
        .filter(isLayoutAnimation);

      if (animations.length === 0) {
        target.removeAttribute(SETTLING_ATTRIBUTE);
        isWaiting = false;

        return;
      }

      target.setAttribute(SETTLING_ATTRIBUTE, '');
      isWaiting = true;

      void Promise.allSettled(animations.map((item) => item.finished)).then(
        () => {
          if (!isCancelled) settle();
        }
      );
    };

    const onAnimationStart = () => {
      if (!isWaiting) settle();
    };

    scope.addEventListener('animationstart', onAnimationStart);
    settle();

    return () => {
      isCancelled = true;
      scope.removeEventListener('animationstart', onAnimationStart);
    };
  }, [targetRef, stateKey]);
};
