'use client';
import { cn } from '@/lib/utils';

export function Button({ className = '', variant = 'default', size = 'md', ...props }) {
  const base = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none';
  const variants = {
    default: 'bg-black text-white hover:bg-neutral-800',
    outline: 'border border-neutral-300 hover:bg-neutral-100',
    ghost: 'hover:bg-neutral-100',
    destructive: 'bg-red-600 text-white hover:bg-red-500'
  };
  const sizes = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-base'
  };
  return <button className={cn(base, variants[variant] || variants.default, sizes[size] || sizes.md, className)} {...props} />;
}
