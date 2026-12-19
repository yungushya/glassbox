'use client';

import { createContext, useContext, useState } from 'react';

import * as TabsPrimitive from '@radix-ui/react-tabs';
import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/cn';

import {
  SegmentedGroup,
  SegmentedItemContent,
  segmentedItemVariants
} from '@/components/ui/SegmentedParts';

const ActiveTabContext = createContext<string | undefined>(undefined);

export const Tabs = ({
  value,
  defaultValue,
  onValueChange,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Root>) => {
  const [innerValue, setInnerValue] = useState(defaultValue);
  const activeValue = value ?? innerValue;

  const onChange = (next: string) => {
    setInnerValue(next);
    onValueChange?.(next);
  };

  return (
    <ActiveTabContext.Provider value={activeValue}>
      <SegmentedGroup>
        <TabsPrimitive.Root
          value={activeValue}
          onValueChange={onChange}
          {...props}
        />
      </SegmentedGroup>
    </ActiveTabContext.Provider>
  );
};

export const TabsList = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.List>) => (
  <TabsPrimitive.List
    className={cn('flex flex-wrap gap-2', className)}
    {...props}
  />
);

export const TabsTrigger = ({
  className,
  value,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) => {
  const isActive = useContext(ActiveTabContext) === value;

  return (
    <TabsPrimitive.Trigger
      value={value}
      className={cn(segmentedItemVariants({ isActive }), className)}
      {...props}
    >
      <SegmentedItemContent isActive={isActive}>
        {children}
      </SegmentedItemContent>
    </TabsPrimitive.Trigger>
  );
};

export const TabsContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) => (
  <TabsPrimitive.Content
    className={cn('mt-4', className)}
    {...props}
  />
);
