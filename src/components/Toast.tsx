import { X } from 'lucide-react';
import { useLibrary } from '@/src/context/LibraryContext';

export function Toast() {
  const { toast, dismissToast } = useLibrary();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-md border text-sm transition-opacity duration-200 ${
        toast.tone === 'error'
          ? 'bg-[#8B2635] text-white border-[#6F1D29]'
          : 'bg-[#1A1918] text-[#F9F8F6] border-[#2E2C29] dark:bg-[#F3F1ED] dark:text-[#141413] dark:border-[#D4CEC4]'
      }`}
    >
      <span className="leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Fermer la notification"
        className="opacity-75 hover:opacity-100 cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
