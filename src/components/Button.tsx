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
    'bg-[#1E4D3B] text-white hover:bg-[#163A2C] dark:bg-[#6FB596] dark:text-[#121614] dark:hover:bg-[#82C3A6]',
  secondary:
    'bg-transparent border border-[#CFD6CE] text-[#191C1A] hover:border-[#1E4D3B] hover:text-[#1E4D3B] dark:border-[#343C36] dark:text-[#F1F4F0] dark:hover:border-[#6FB596] dark:hover:text-[#6FB596]',
  ghost:
    'bg-transparent text-[#49504B] hover:bg-[#ECF0EB] hover:text-[#191C1A] dark:text-[#C1C8C2] dark:hover:bg-[#222824] dark:hover:text-[#F1F4F0]',
  danger:
    'bg-[#8F2430] text-white hover:bg-[#741C26] dark:bg-[#C74A59] dark:text-white dark:hover:bg-[#AC3B49]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-sm',
};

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
