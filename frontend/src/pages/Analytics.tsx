import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { lastNDays, sentence, STATUS_LABEL, useClinicOverview } from '../lib/clinicData';
import { formatDate } from '../utils/format';
import { EmptyPanel, ErrorBanner, PageHeader, Panel, Stat } from '../components/dashboard/parts';

const RANGES = [
  { days: 7, label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 90, label: '90 days' },
];

const STATUS_COLOR: Record<string, string> = {
  completed: '#2FA084',
  confirmed: '#E3A23B',
  scheduled: '#7DB9E8',
  'no-show': '#E07A7A',
  cancelled: '#CBD5E1',
};

const tooltipStyle = { borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 };

export const Analytics: React.FC = () => {
  const { visits, patients, doctors, loading, error } = useClinicOverview();
  const [range, setRange] = useState(30);

  const days = useMemo(() => lastNDays(range), [range]);
  const inRange = useMemo(() => {
    const from = days[0];
    const to = days[days.length - 1];
    return visits.filter((v) => v.date >= from && v.date <= to);
  }, [visits, days]);

  const daily = useMemo(
    () => days.map((d) => ({ date: d, count: inRange.filter((v) => v.date === d && v.status !== 'cancelled').length })),
    [days, inRange]
  );

  const byStatus = useMemo(() => {
    const counts: Record<string, number> = {};
    inRange.forEach((v) => (counts[v.status] = (counts[v.status] ?? 0) + 1));
    return ['completed', 'confirmed', 'scheduled', 'no-show', 'cancelled']
      .map((s) => ({ status: s, label: STATUS_LABEL[s], count: counts[s] ?? 0 }))
      .filter((s) => s.count > 0);
  }, [inRange]);

  const byDoctor = useMemo(() => {
    const m = new Map<string, number>();
    inRange.filter((v) => v.status !== 'cancelled').forEach((v) => m.set(v.doctorName, (m.get(v.doctorName) ?? 0) + 1));
    return [...m.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 8);
  }, [inRange]);

  const byType = useMemo(() => {
    const m = new Map<string, number>();
    inRange.filter((v) => v.status !== 'cancelled').forEach((v) => m.set(v.type, (m.get(v.type) ?? 0) + 1));
    return [...m.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
  }, [inRange]);

  const total = inRange.length;
  const completed = inRange.filter((v) => v.status === 'completed').length;
  const cancelled = inRange.filter((v) => v.status === 'cancelled').length;
  const noShow = inRange.filter((v) => v.status === 'no-show').length;
  const finished = completed + noShow;
  const showRate = finished > 0 ? Math.round((completed / finished) * 100) : null;
  const typeMax = Math.max(1, ...byType.map((t) => t.count));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        subtitle="Calculated from your clinic’s own appointment records."
        action={
          <div role="radiogroup" aria-label="Date range" className="inline-flex self-start rounded-full bg-white p-1 ring-1 ring-slate-200">
            {RANGES.map((r) => (
              <button
                key={r.days}
                role="radio"
                aria-checked={range === r.days}
                onClick={() => setRange(r.days)}
                className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                  range === r.days ? 'bg-pine font-medium text-white' : 'text-slate-600 hover:text-pine'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label={`Appointments, last ${range} days`} value={error ? null : total} loading={loading} tone="strong" hint={cancelled ? `${cancelled} cancelled` : undefined} />
        <Stat label="Completed" value={error ? null : completed} loading={loading} />
        <Stat
          label="Turned up"
          value={showRate}
          suffix="%"
          loading={loading}
          hint={showRate === null ? 'Needs completed visits or no-shows' : 'Completed visits vs no-shows'}
        />
        <Stat label="Registered patients" value={patients} loading={loading} hint={doctors !== null ? `${doctors} doctors` : undefined} />
      </div>

      <Panel title="Bookings per day">
        {loading ? (
          <div className="h-[260px] animate-pulse rounded-xl bg-slate-100" />
        ) : total === 0 ? (
          <EmptyPanel icon={<BarChart3 className="h-8 w-8" />} title={`No appointments in the last ${range} days`} body="Charts appear once appointments are booked." />
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={daily} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="bookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2FA084" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#2FA084" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#EEF2F1" />
              <XAxis
                dataKey="date"
                tickFormatter={(d) => formatDate(d, range > 7 ? 'd MMM' : 'EEE')}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
                tick={{ fontSize: 12, fill: '#64748B' }}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
              <Tooltip labelFormatter={(d) => formatDate(String(d), 'EEE, d MMM')} formatter={(v) => [v, 'Appointments']} contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="count" stroke="#2FA084" strokeWidth={2} fill="url(#bookings)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Panel>

      {!loading && total > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Where appointments ended up">
            <div className="flex h-3 overflow-hidden rounded-full bg-slate-100" role="img" aria-label="Status breakdown">
              {byStatus.map((s) => (
                <div key={s.status} style={{ width: `${(s.count / total) * 100}%`, background: STATUS_COLOR[s.status] }} />
              ))}
            </div>
            <ul className="mt-5 space-y-2.5">
              {byStatus.map((s) => (
                <li key={s.status} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_COLOR[s.status] }} aria-hidden />
                  <span className="flex-1 text-slate-700">{s.label}</span>
                  <span className="tabular-nums font-medium text-slate-900">{s.count}</span>
                  <span className="w-12 text-right tabular-nums text-slate-400">{Math.round((s.count / total) * 100)}%</span>
                </li>
              ))}
            </ul>

            {byType.length > 0 && (
              <>
                <h3 className="mt-8 font-display text-base font-semibold text-pine">By visit type</h3>
                <ul className="mt-3 space-y-2.5">
                  {byType.map((t) => (
                    <li key={t.type} className="grid grid-cols-[110px_1fr_36px] items-center gap-3 text-sm">
                      <span className="text-slate-700">{sentence(t.type)}</span>
                      <span className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <span className="block h-full rounded-full bg-primary-teal" style={{ width: `${(t.count / typeMax) * 100}%` }} />
                      </span>
                      <span className="text-right tabular-nums text-slate-900">{t.count}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Panel>

          <Panel title="Appointments per doctor">
            {byDoctor.length === 0 ? (
              <p className="text-sm text-slate-500">Only cancelled appointments in this range.</p>
            ) : (
              <ResponsiveContainer width="100%" height={Math.max(160, byDoctor.length * 44)}>
                <BarChart data={byDoctor} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={130} tickLine={false} axisLine={false} tick={{ fontSize: 13, fill: '#334155' }} />
                  <Tooltip cursor={{ fill: 'rgba(47,160,132,0.06)' }} formatter={(v) => [v, 'Appointments']} contentStyle={tooltipStyle} />
                  <Bar dataKey="count" fill="#2FA084" radius={[0, 6, 6, 0]} barSize={18} label={{ position: 'right', fontSize: 12, fill: '#0F2E28' }} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
};

export default Analytics;
