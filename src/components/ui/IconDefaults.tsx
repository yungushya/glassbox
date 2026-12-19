'use client';

import { LucideProvider } from 'lucide-react';
import type { ReactNode } from 'react';

interface IIconDefaultsProps {
  children: ReactNode;
}

export const ICON_CLASS_NAME = 'shrink-0 aspect-square';

export const IconDefaults = ({ children }: IIconDefaultsProps) => (
  <LucideProvider className={ICON_CLASS_NAME}>{children}</LucideProvider>
);
