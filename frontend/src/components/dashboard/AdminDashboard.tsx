import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CalendarPlus, Stethoscope, UserPlus, Users, BarChart3 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useAuth } from '../../contexts/AuthContext';
import { byTime, lastNDays, localDate, sentence, useClinicOverview } from '../../lib/clinicData';
import { formatDate, formatTime } from '../../utils/format';
import { EmptyPanel, ErrorBanner, ListSkeleton, PageHeader, Panel, Stat, StatusPill, greeting } from './parts';

const QUICK = [
  { to: '/doctors', label: 'Doctors', icon: Stethoscope },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/users', label: 'People', icon: UserPlus },
  { to: '/analytics', label: 'Reports', icon: BarChart3 },
];

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const { visits, patients, doctors, loading, error } = useClinicOverview();
  const today = localDate();

  const todays = useMemo(
    () => visits.filter((v) => v.date === today && v.status !== 'cancelled').sort(byTime),
    [visits, today]
  );

  const week = useMemo(() => {
    const days = lastNDays(7);
    return days.map((d) => ({
      day: formatDate(d, 'EEE'),
      date: d,
      count: visits.filter((v) => v.date === d && v.status !== 'cancelled').length,
    }));
  }, [visits]);

  const weekTotal = week.reduce((s, d) => s + d.count, 0);

  const recent = useMemo(
    () =>
      [...visits]
        .filter((v) => v.createdAt)
        .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))
        .slice(0, 5),
    [visits]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${user?.name?.split(' ')[0] ?? 'there'}`}
        subtitle={formatDate(new Date(), 'EEEE, d MMMM')}
        action={
          <Link
            to="/appointments"
            className="inline-flex items-center gap-2 self-start rounded-full bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-pine-700"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden /> Book appointment
          </Link>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Appointments today" value={error ? null : todays.length} loading={loading} tone="strong" icon={<CalendarDays className="h-5 w-5" />} />
        <Stat label="Last 7 days" value={error ? null : weekTotal} loading={loading} hint="Excludes cancelled" />
        <Stat label="Patients" value={patients} loading={loading} hint="Registered profiles" />
        <Stat label="Doctors" value={doctors} loading={loading} hint="With a profile" />
      </div>

      <nav aria-label="Quick links" className="flex flex-wrap gap-2">
        {QUICK.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-slate-700 ring-1 ring-slate-200 transition-colors hover:text-pine hover:ring-primary-teal"
          >
            <Icon className="h-4 w-4 text-primary-teal" aria-hidden />
            {label}
          </Link>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-5">
        <Panel title="Today’s schedule" className="lg:col-span-3" action={<Link to="/appointments" className="text-sm text-primary-teal hover:underline">All appointments</Link>}>
          {loading ? (
            <ListSkeleton />
          ) : todays.length === 0 ? (
            <EmptyPanel
              icon={<CalendarDays className="h-8 w-8" />}
              title="Nothing booked for today"
              body="Appointments booked for today will show up here in time order."
              action={<Link to="/appointments" className="text-sm font-medium text-primary-teal hover:underline">Book an appointment</Link>}
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {todays.slice(0, 8).map((v) => (
                <li key={v.id} className="flex items-center gap-4 py-3">
                  <span className="w-[72px] shrink-0 whitespace-nowrap font-display text-sm font-semibold tabular-nums text-pine">
                    {v.time ? formatTime(v.time) : '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{v.patientName}</p>
                    <p className="truncate text-sm text-slate-500">
                      {v.doctorName} · {sentence(v.type).toLowerCase()}
                    </p>
                  </div>
                  <StatusPill status={v.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Bookings, last 7 days" className="lg:col-span-2">
          {loading ? (
            <div className="h-[220px] animate-pulse rounded-xl bg-slate-100" />
          ) : weekTotal === 0 ? (
            <EmptyPanel icon={<BarChart3 className="h-8 w-8" />} title="No bookings this week" body="The chart fills in as appointments are made." />
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={week} margin={{ top: 8, right: 0, left: -24, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="#EEF2F1" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#94A3B8' }} />
                <Tooltip
                  cursor={{ fill: 'rgba(47,160,132,0.08)' }}
                  formatter={(v) => [v, 'Appointments']}
                  labelFormatter={(_, p) => (p?.[0] ? formatDate(p[0].payload.date, 'EEE, d MMM') : '')}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 13 }}
                />
                <Bar dataKey="count" fill="#2FA084" radius={[6, 6, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Panel>
      </div>

      <Panel title="Recently booked">
        {loading ? (
          <ListSkeleton rows={2} />
        ) : recent.length === 0 ? (
          <p className="text-sm text-slate-500">New bookings will be listed here.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recent.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                <p className="text-slate-700">
                  <span className="font-medium text-slate-900">{v.patientName}</span> with {v.doctorName}
                </p>
                <p className="text-slate-500">
                  For {formatDate(v.date, 'd MMM')}
                  {v.time ? ` at ${formatTime(v.time)}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
};
