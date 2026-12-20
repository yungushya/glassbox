'use client';

import { createContext, useContext } from 'react';

interface ISiteMenuControls {
  close: () => void;
}

export const SiteMenuContext = createContext<ISiteMenuControls>({
  close: () => undefined
});

export const useSiteMenuControls = () => useContext(SiteMenuContext);
