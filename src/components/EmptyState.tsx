import { BookOpen } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="py-16 px-6 text-center border border-[#E4E0D8] dark:border-[#2A2825] rounded-lg bg-white/60 dark:bg-[#1A1917]">
      <BookOpen
        className="w-7 h-7 mx-auto mb-4 text-[#8C857B] dark:text-[#7D776F]"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <h3 className="font-serif text-xl font-medium text-[#1A1918] dark:text-[#F3F1ED] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#666058] dark:text-[#A8A29A] max-w-md mx-auto mb-6 leading-relaxed">
        {description}
      </p>
      {action && <div className="flex justify-center">{action}</div>}
    </div>
  );
}
