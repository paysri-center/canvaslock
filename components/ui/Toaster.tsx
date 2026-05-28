
import { useToast } from './use-toast';
import { cn } from '../../lib/utils';
import { X, CheckCircle, XCircle } from 'lucide-react';

export function Toaster() {
  const { toasts } = useToast();

  return (
    <div className="fixed top-0 z-[100] right-0 p-4 w-full md:max-w-sm">
      <ul className="w-full flex flex-col-reverse gap-3">
        {toasts.map(function ({ id, title, description, variant, ...props }) {
          return (
            <li
              key={id}
              className={cn(
                'relative flex w-full items-start space-x-4 overflow-hidden rounded-xl border p-4 pr-8 shadow-lg transition-all',
                {
                  'bg-slate-800 border-l-4 border-[#ff7722] text-white': variant === 'default',
                  'bg-red-600 border-red-700 text-white': variant === 'destructive',
                }
              )}
            >
              {variant === 'destructive' ? <XCircle className="h-5 w-5 mt-0.5"/> : <CheckCircle className="h-5 w-5 mt-0.5 text-[#ff7722]"/>}
              <div className="grid gap-1 flex-1">
                {title && <div className="text-sm font-semibold">{title}</div>}
                {description && <div className="text-sm opacity-90">{description}</div>}
              </div>
              <button
                onClick={() => props.onOpenChange(false)}
                className="absolute right-2 top-2 rounded-md p-1 text-white/50 transition-opacity hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
