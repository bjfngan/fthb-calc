// AlignUI Divider (simple)
import * as React from 'react';
import { cn } from '@/utils/cn';

export function Divider({ className }: { className?: string }) {
  return (
    <div
      className={cn('h-px w-full bg-(--color-stroke-soft-200)', className)}
    />
  );
}
