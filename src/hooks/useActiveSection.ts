import { useEffect, useState } from 'react';

import { getActiveLine, getHeaderHeight } from '@/lib/header';

import { HEADER_SELECTOR } from '@/constants/header';

const buildMargin = () => {
  const viewportHeight = window.innerHeight;
  const line = getActiveLine(getHeaderHeight(), viewportHeight);

  return `-${line}px 0px -${Math.max(viewportHeight - line - 1, 0)}px 0px`;
};

export const useActiveSection = (ids: readonly string[]) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const firstSection = sections[0];

    if (!firstSection) return;

    const crossing = new Set<string>();
    let observer: IntersectionObserver | null = null;
    let margin = '';
    let frame = 0;

    const observe = () => {
      frame = 0;
      const nextMargin = buildMargin();

      if (observer && nextMargin === margin) return;

      margin = nextMargin;
      observer?.disconnect();
      crossing.clear();

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) crossing.add(entry.target.id);
            else crossing.delete(entry.target.id);
          });

          const active = sections.find((el) => crossing.has(el.id));
          setActiveId(active?.id ?? firstSection.id);
        },
        { rootMargin: margin }
      );

      sections.forEach((el) => {
        observer?.observe(el);
      });
    };

    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(observe);
    };

    const header = document.querySelector(HEADER_SELECTOR);
    const resizeObserver = new ResizeObserver(schedule);

    observe();
    if (header) resizeObserver.observe(header);
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('resize', schedule);
      resizeObserver.disconnect();
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [ids]);

  return activeId;
};
