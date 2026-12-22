import { useEffect, useState } from 'react';

export const useScrollY = (isEnabled: boolean) => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (!isEnabled) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      setScrollY(window.scrollY);
    };

    const onScroll = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [isEnabled]);

  return scrollY;
};
