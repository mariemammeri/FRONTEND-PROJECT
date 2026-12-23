import { X } from 'lucide-react';
import { useFridge } from '@/src/context/FridgeContext';

export function Toast() {
  const { toast, dismissToast } = useFridge();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-md border text-sm transition-opacity duration-200 ${
        toast.tone === 'error'
          ? 'bg-[#8F2430] text-white border-[#741C26]'
          : 'bg-[#191C1A] text-[#F8F9F7] border-[#2B312D] dark:bg-[#F1F4F0] dark:text-[#131715] dark:border-[#CFD6CE]'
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
