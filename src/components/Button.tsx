import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#1E3A5F] text-white hover:bg-[#162B47] dark:bg-[#6B9BD2] dark:text-[#141413] dark:hover:bg-[#82AEE0]',
  secondary:
    'bg-transparent border border-[#D4CEC4] text-[#1A1918] hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#3A3733] dark:text-[#F3F1ED] dark:hover:border-[#6B9BD2] dark:hover:text-[#6B9BD2]',
  ghost:
    'bg-transparent text-[#4A453E] hover:bg-[#EFECE6] hover:text-[#1A1918] dark:text-[#C8C2B9] dark:hover:bg-[#23211F] dark:hover:text-[#F3F1ED]',
  danger:
    'bg-[#8B2635] text-white hover:bg-[#6F1D29] dark:bg-[#C24A5B] dark:text-white dark:hover:bg-[#A63A4A]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

/**
 * Composant bouton réutilisable paramétrable via les props (variant, size, children).
 */
export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 rounded-md transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
