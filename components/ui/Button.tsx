
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-xl text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-100 focus-visible:ring-[#003888] disabled:opacity-50 disabled:pointer-events-none disabled:transform-none disabled:shadow-none',
  {
    variants: {
      variant: {
        default: 'bg-gradient-to-br from-[#003888] to-[#0056d2] text-white hover:shadow-lg hover:-translate-y-px',
        secondary: 'bg-gradient-to-br from-[#ff7722] to-[#ff914d] text-white hover:shadow-lg hover:-translate-y-px',
        destructive: 'bg-red-500 text-white hover:bg-red-600',
        success: 'bg-emerald-500 text-white hover:bg-emerald-600',
        warning: 'bg-amber-500 text-white hover:bg-amber-600',
        'outline-primary': 'border-2 border-[#0056d2]/80 bg-transparent text-[#0056d2] hover:bg-[#0056d2]/10',
        'outline-destructive': 'border border-red-500/50 bg-transparent text-red-600 hover:bg-red-500/10',
        outline: 'border border-slate-300 bg-transparent hover:bg-slate-100 text-slate-700',
        ghost: 'hover:bg-slate-200 text-slate-700',
        link: 'text-[#003888] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 py-2 px-6',
        sm: 'h-9 px-4',
        lg: 'h-12 px-8 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
