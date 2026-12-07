import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, CheckCircle2, DoorOpen, UserCheck, UserPlus, UserX, Users } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { byTime, localDate, useVisits, type Visit } from '../../lib/clinicData';
import { formatDate, formatTime } from '../../utils/format';
import { EmptyPanel, ErrorBanner, ListSkeleton, PageHeader, Panel, Stat } from './parts';

const Row: React.FC<{ v: Visit; children: React.ReactNode }> = ({ v, children }) => (
  <li className="flex items-center gap-4 py-3">
    <span className="w-[64px] shrink-0 whitespace-nowrap font-display text-sm sm:w-[72px] font-semibold tabular-nums text-pine">
      {v.time ? formatTime(v.time) : '—'}
    </span>
    <div className="min-w-0 flex-1">
      <p className="truncate font-medium text-slate-800">{v.patientName}</p>
      <p className="truncate text-sm text-slate-500">{v.doctorName}</p>
    </div>
    <div className="flex shrink-0 items-center gap-2">{children}</div>
  </li>
);

export const ReceptionistDashboard: React.FC = () => {
  const { showToast } = useToast();
  const { visits, loading, error, reload, updateStatus } = useVisits();
  const [busy, setBusy] = useState<string | null>(null);
  const today = localDate();

  const todays = useMemo(() => visits.filter((v) => v.date === today).sort(byTime), [visits, today]);
  const arriving = todays.filter((v) => v.status === 'scheduled');
  const waiting = todays.filter((v) => v.status === 'confirmed');
  const done = todays.filter((v) => v.status === 'completed');

  const act = async (v: Visit, status: string, msg: string) => {
    setBusy(v.id);
    try {
      await updateStatus(v.id, status);
      showToast('success', `${v.patientName}: ${msg}`);
    } catch (err: any) {
      showToast('error', err?.response?.data?.detail || 'Could not update the appointment. Try again.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Front desk"
        subtitle={formatDate(new Date(), 'EEEE, d MMMM')}
        action={
          <div className="flex gap-2 self-start">
            <Link to="/patients" className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-pine ring-1 ring-slate-200 hover:ring-primary-teal">
              <UserPlus className="h-4 w-4" aria-hidden /> Add patient
            </Link>
            <Link to="/appointments" className="inline-flex items-center gap-2 rounded-full bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-pine-700">
              <CalendarPlus className="h-4 w-4" aria-hidden /> Book appointment
            </Link>
          </div>
        }
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div className="grid grid-cols-3 gap-3 md:gap-4">
        <Stat label="Still to arrive" value={error ? null : arriving.length} loading={loading} />
        <Stat label="In the waiting room" value={error ? null : waiting.length} loading={loading} tone="strong" />
        <Stat label="Seen today" value={error ? null : done.length} loading={loading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Arriving today">
          {loading ? (
            <ListSkeleton />
          ) : arriving.length === 0 ? (
            <EmptyPanel icon={<DoorOpen className="h-8 w-8" />} title="No one left to check in" body="Booked patients for today appear here until they arrive." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {arriving.map((v) => (
                <Row key={v.id} v={v}>
                  <button
                    onClick={() => act(v, 'no-show', 'marked as no-show')}
                    disabled={busy === v.id}
                    className="rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    aria-label={`Mark ${v.patientName} as no-show`}
                    title="No-show"
                  >
                    <UserX className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => act(v, 'confirmed', 'checked in')}
                    disabled={busy === v.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary-teal px-3.5 py-1.5 text-sm font-medium text-white hover:bg-primary-dark-teal disabled:opacity-50"
                  >
                    <UserCheck className="h-4 w-4" aria-hidden /> <span className="hidden sm:inline">Check in</span><span className="sr-only sm:hidden">Check in {v.patientName}</span>
                  </button>
                </Row>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Waiting room">
          {loading ? (
            <ListSkeleton />
          ) : waiting.length === 0 ? (
            <EmptyPanel icon={<Users className="h-8 w-8" />} title="Waiting room is empty" body="Patients show up here after you check them in." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {waiting.map((v) => (
                <Row key={v.id} v={v}>
                  <button
                    onClick={() => act(v, 'completed', 'visit completed')}
                    disabled={busy === v.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-medium text-pine ring-1 ring-slate-200 hover:ring-primary-teal disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4 text-primary-teal" aria-hidden /> <span className="hidden sm:inline">Complete</span><span className="sr-only sm:hidden">Complete visit for {v.patientName}</span>
                  </button>
                </Row>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
};
