import { useEffect, useState } from 'react';

const TOP_THIRD_MARGIN = '-33% 0px -66% 0px';

export const useActiveSection = (ids: readonly string[]) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    const firstSection = sections[0];

    if (!firstSection) return;

    const crossing = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) crossing.add(entry.target.id);
          else crossing.delete(entry.target.id);
        });

        const active = sections.find((el) => crossing.has(el.id));
        setActiveId(active?.id ?? firstSection.id);
      },
      { rootMargin: TOP_THIRD_MARGIN }
    );

    sections.forEach((el) => {
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [ids]);

  return activeId;
};
