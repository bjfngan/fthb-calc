// AlignUI Button v0.0.0
'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { tv, type VariantProps } from '@/utils/tv';
import { recursiveCloneChildren } from '@/utils/recursive-clone-children';
import type { PolymorphicComponentProps } from '@/utils/polymorphic';

const BUTTON_ROOT_NAME = 'ButtonRoot';
const BUTTON_ICON_NAME = 'ButtonIcon';

export const buttonVariants = tv({
  slots: {
    root: [
      'relative inline-flex items-center justify-center whitespace-nowrap',
      'font-medium tracking-tight',
      'transition duration-200 ease-out',
      'outline-none focus:outline-none',
      'disabled:pointer-events-none disabled:opacity-50',
    ],
    icon: 'shrink-0 size-5',
  },
  variants: {
    variant: {
      primary: {},
      neutral: {},
      error: {},
    },
    mode: {
      filled: {},
      stroke: {},
      lighter: {},
      ghost: {},
    },
    size: {
      medium: {
        root: 'h-10 gap-3 px-3.5 rounded-10 text-(--text-label-sm)',
      },
      small: {
        root: 'h-9 gap-3 px-3 rounded-lg text-(--text-label-sm)',
      },
      xsmall: {
        root: 'h-8 gap-2.5 px-2.5 rounded-lg text-(--text-label-xs)',
      },
      xxsmall: {
        root: 'h-7 gap-2.5 px-2 rounded-lg text-(--text-label-2xs)',
      },
    },
  },
  compoundVariants: [
    // Primary filled
    {
      variant: 'primary',
      mode: 'filled',
      class: {
        root: [
          'bg-(--color-primary-base) text-(--color-static-white)',
          'hover:bg-(--color-primary-dark)',
          'focus:shadow-(--shadow-button-primary-focus)',
          'shadow-(--shadow-regular-xs)',
        ],
      },
    },
    // Primary stroke
    {
      variant: 'primary',
      mode: 'stroke',
      class: {
        root: [
          'bg-(--color-bg-white-0) text-(--color-primary-base)',
          'ring-1 ring-inset ring-(--color-primary-base)',
          'hover:bg-(--color-bg-weak-50)',
        ],
      },
    },
    // Primary lighter
    {
      variant: 'primary',
      mode: 'lighter',
      class: {
        root: [
          'bg-(--color-primary-lighter) text-(--color-primary-base)',
          'hover:bg-(--color-primary-light)',
        ],
      },
    },
    // Primary ghost
    {
      variant: 'primary',
      mode: 'ghost',
      class: {
        root: [
          'bg-transparent text-(--color-primary-base)',
          'hover:bg-(--color-primary-lighter)',
        ],
      },
    },
    // Neutral filled
    {
      variant: 'neutral',
      mode: 'filled',
      class: {
        root: [
          'bg-(--color-bg-strong-950) text-(--color-static-white)',
          'hover:bg-(--color-bg-surface-800)',
          'shadow-(--shadow-regular-xs)',
        ],
      },
    },
    // Neutral stroke
    {
      variant: 'neutral',
      mode: 'stroke',
      class: {
        root: [
          'bg-(--color-bg-white-0) text-(--color-text-strong-950)',
          'ring-1 ring-inset ring-(--color-stroke-soft-200)',
          'hover:bg-(--color-bg-weak-50)',
          'shadow-(--shadow-regular-xs)',
        ],
      },
    },
    // Neutral lighter
    {
      variant: 'neutral',
      mode: 'lighter',
      class: {
        root: [
          'bg-(--color-bg-weak-50) text-(--color-text-strong-950)',
          'hover:bg-(--color-bg-soft-200)',
        ],
      },
    },
    // Neutral ghost
    {
      variant: 'neutral',
      mode: 'ghost',
      class: {
        root: [
          'bg-transparent text-(--color-text-strong-950)',
          'hover:bg-(--color-bg-weak-50)',
        ],
      },
    },
    // Error filled
    {
      variant: 'error',
      mode: 'filled',
      class: {
        root: [
          'bg-(--color-error-base) text-(--color-static-white)',
          'hover:bg-(--color-error-dark)',
          'shadow-(--shadow-regular-xs)',
        ],
      },
    },
    // Error stroke
    {
      variant: 'error',
      mode: 'stroke',
      class: {
        root: [
          'bg-(--color-bg-white-0) text-(--color-error-base)',
          'ring-1 ring-inset ring-(--color-error-base)',
          'hover:bg-(--color-error-lighter)',
        ],
      },
    },
  ],
  defaultVariants: {
    variant: 'neutral',
    mode: 'stroke',
    size: 'medium',
  },
});

type ButtonSharedProps = VariantProps<typeof buttonVariants>;

function ButtonRoot({
  className,
  children,
  variant,
  mode,
  size,
  asChild,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonSharedProps & {
    asChild?: boolean;
  }) {
  const uniqueId = React.useId();
  const Component = asChild ? Slot : 'button';
  const { root } = buttonVariants({ variant, mode, size });
  const sharedProps: ButtonSharedProps = { variant, mode, size };

  const extendedChildren = recursiveCloneChildren(
    children as React.ReactElement[],
    sharedProps,
    [BUTTON_ICON_NAME],
    uniqueId,
    asChild,
  );

  return (
    <Component className={root({ class: className })} {...rest}>
      {extendedChildren}
    </Component>
  );
}
ButtonRoot.displayName = BUTTON_ROOT_NAME;

function ButtonIcon<T extends React.ElementType = 'div'>({
  variant,
  mode,
  size,
  as,
  className,
  ...rest
}: PolymorphicComponentProps<T, ButtonSharedProps>) {
  const Component = as || 'div';
  const { icon } = buttonVariants({ variant, mode, size });
  return <Component className={icon({ class: className })} {...rest} />;
}
ButtonIcon.displayName = BUTTON_ICON_NAME;

export { ButtonRoot as Root, ButtonIcon as Icon };
