import React from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import CountUp from '../reactbits/CountUp';
import { STATUS_LABEL, STATUS_STYLE } from '../../lib/clinicData';

export const PageHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({
  title,
  subtitle,
  action,
}) => (
  <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
    <div>
      <h1 className="font-display text-[28px] font-semibold leading-tight tracking-tight text-pine md:text-[32px]">
        {title}
      </h1>
      {subtitle && <p className="mt-1 text-[15px] text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

/** A number tile. `value` null means the data could not be loaded — shown as a dash, never a guess. */
export const Stat: React.FC<{
  label: string;
  value: number | null;
  loading?: boolean;
  hint?: string;
  icon?: React.ReactNode;
  suffix?: string;
  tone?: 'default' | 'strong';
}> = ({ label, value, loading, hint, icon, suffix, tone = 'default' }) => (
  <div
    className={`rounded-2xl p-5 ring-1 ${
      tone === 'strong' ? 'bg-pine text-white ring-pine' : 'bg-white text-pine ring-slate-200/80'
    }`}
  >
    <div className="flex items-center justify-between">
      <p className={`text-sm ${tone === 'strong' ? 'text-white/70' : 'text-slate-500'}`}>{label}</p>
      {icon && <span className={tone === 'strong' ? 'text-mint' : 'text-primary-teal'}>{icon}</span>}
    </div>
    <p className="mt-3 font-display text-4xl font-semibold tracking-tight tabular-nums">
      {loading ? (
        <span className="inline-block h-9 w-14 animate-pulse rounded-lg bg-current opacity-10" aria-label="Loading" />
      ) : value === null ? (
        <span title="Not available">–</span>
      ) : (
        <CountUp to={value} duration={0.8} trigger="load" suffix={suffix} />
      )}
    </p>
    {hint && <p className={`mt-1 text-xs ${tone === 'strong' ? 'text-white/60' : 'text-slate-400'}`}>{hint}</p>}
  </div>
);

export const Panel: React.FC<{
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, action, children, className = '' }) => (
  <section className={`rounded-2xl bg-white p-5 ring-1 ring-slate-200/80 md:p-6 ${className}`}>
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="font-display text-lg font-semibold tracking-tight text-pine">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

export const StatusPill: React.FC<{ status: string }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
      STATUS_STYLE[status] ?? STATUS_STYLE.cancelled
    }`}
  >
    {STATUS_LABEL[status] ?? status}
  </span>
);

export const EmptyPanel: React.FC<{ icon: React.ReactNode; title: string; body: string; action?: React.ReactNode }> = ({
  icon,
  title,
  body,
  action,
}) => (
  <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
    <span className="text-slate-300">{icon}</span>
    <p className="mt-3 font-medium text-slate-700">{title}</p>
    <p className="mt-1 max-w-xs text-sm text-slate-500">{body}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorBanner: React.FC<{ message: string; onRetry?: () => void }> = ({ message, onRetry }) => (
  <div className="flex items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800 ring-1 ring-rose-200">
    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
    <p className="flex-1">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="inline-flex items-center gap-1.5 font-medium hover:underline">
        <RotateCw className="h-3.5 w-3.5" aria-hidden /> Try again
      </button>
    )}
  </div>
);

export const ListSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div className="space-y-2" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-14 animate-pulse rounded-xl bg-slate-100" />
    ))}
  </div>
);

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};
