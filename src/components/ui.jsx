import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Shirt } from 'lucide-react';
import { SWATCHES, STATUS_META, getStockStatus, TEMPLATES, initials } from '../data.js';

export const btn = {
  primary:
    'inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  secondary:
    'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  danger:
    'inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2',
  whatsapp:
    'inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
  icon:
    'inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
};

export const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 shadow-sm transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

export function Field({ label, error, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-slate-600">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-rose-600">{error}</span>}
    </label>
  );
}

export function Card({ className = '', children }) {
  return <div className={`rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function CardHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Pill({ className = '', children }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}>
      {children}
    </span>
  );
}

export function StockBadge({ stock }) {
  const m = STATUS_META[getStockStatus(stock)];
  return (
    <Pill className={m.cls}>
      <span className={`h-1.5 w-1.5 rounded-full ${m.dot}`} />
      {m.label}
    </Pill>
  );
}

export function TemplateBadge({ template }) {
  const t = TEMPLATES[template];
  return <Pill className={t.cls}>{t.short}</Pill>;
}

export function SizeBadges({ sizes, max = 6 }) {
  return (
    <div className="flex flex-wrap gap-1">
      {sizes.slice(0, max).map((s) => (
        <span key={s} className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
          {s}
        </span>
      ))}
    </div>
  );
}

export function ProductThumb({ swatch = 0, size = 'md' }) {
  const [from, to] = SWATCHES[swatch % SWATCHES.length];
  const dims = size === 'lg' ? 'h-full w-full' : size === 'sm' ? 'h-9 w-9 rounded-lg' : 'h-12 w-12 rounded-xl';
  const icon = size === 'lg' ? 'h-14 w-14' : size === 'sm' ? 'h-4 w-4' : 'h-6 w-6';
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden ${dims}`}
      style={{ background: `linear-gradient(135deg, ${from}, ${to}22 90%)` }}
    >
      <div className="absolute inset-0 opacity-40" style={{ background: 'radial-gradient(circle at 25% 20%, #fff, transparent 55%)' }} />
      <Shirt className={`relative ${icon}`} style={{ color: to }} strokeWidth={1.5} />
    </div>
  );
}

export function Avatar({ name, size = 'md' }) {
  const palette = ['bg-indigo-100 text-indigo-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700', 'bg-sky-100 text-sky-700', 'bg-violet-100 text-violet-700'];
  const idx = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length;
  const dims = size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm';
  return <div className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${dims} ${palette[idx]}`}>{initials(name)}</div>;
}

export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Icon className="h-6 w-6" />
      </div>
      <h4 className="text-sm font-semibold text-slate-800">{title}</h4>
      <p className="mt-1 max-w-xs text-sm text-slate-500">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Modal({ title, subtitle, onClose, children, footer, maxWidth = 'max-w-2xl' }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="animate-fade-in absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className={`animate-pop-in relative flex max-h-[92vh] w-full flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl ${maxWidth}`}>
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
          </div>
          <button className={btn.icon} onClick={onClose} aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="thin-scroll overflow-y-auto px-4 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex items-center justify-end gap-2 rounded-b-2xl border-t border-slate-100 bg-slate-50/60 px-4 py-3 sm:px-6">{footer}</div>}
      </div>
    </div>
  );
}

const TOAST_STYLES = {
  success: { icon: CheckCircle2, cls: 'text-emerald-500' },
  error: { icon: AlertCircle, cls: 'text-rose-500' },
  info: { icon: Info, cls: 'text-indigo-500' },
};

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 3800);
    return () => clearTimeout(t);
  }, [toast.id, onDismiss]);
  const { icon: Icon, cls } = TOAST_STYLES[toast.type] || TOAST_STYLES.success;
  return (
    <div className="animate-slide-in-right pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg">
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${cls}`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-900">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-xs text-slate-500">{toast.message}</p>}
      </div>
      <button className="text-slate-400 hover:text-slate-600" onClick={() => onDismiss(toast.id)} aria-label="Dismiss">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function ToastHost({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
