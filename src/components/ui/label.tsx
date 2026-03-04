// AlignUI Label v0.0.0
'use client';

import * as React from 'react';
import * as LabelPrimitives from '@radix-ui/react-label';
import { cn } from '@/utils/cn';

const LabelRoot = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitives.Root> & {
    disabled?: boolean;
  }
>(({ className, disabled, ...rest }, forwardedRef) => {
  return (
    <LabelPrimitives.Root
      ref={forwardedRef}
      className={cn(
        'group cursor-pointer text-(--text-label-sm) text-(--color-text-strong-950)',
        'flex items-center gap-px',
        'aria-disabled:text-(--color-text-disabled-300)',
        className,
      )}
      aria-disabled={disabled}
      {...rest}
    />
  );
});
LabelRoot.displayName = 'LabelRoot';

function LabelAsterisk({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'text-(--color-primary-base)',
        'group-aria-disabled:text-(--color-text-disabled-300)',
        className,
      )}
      {...rest}
    >
      {children || '*'}
    </span>
  );
}

function LabelSub({
  children,
  className,
  ...rest
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'text-(--text-paragraph-sm) text-(--color-text-sub-600)',
        'group-aria-disabled:text-(--color-text-disabled-300)',
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}

export { LabelRoot as Root, LabelAsterisk as Asterisk, LabelSub as Sub };
