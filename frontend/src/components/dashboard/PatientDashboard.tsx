import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CalendarPlus, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { axiosInstance } from '../../lib/axios';
import { localDate, sentence } from '../../lib/clinicData';
import { formatDate, formatTime } from '../../utils/format';
import { EmptyPanel, ErrorBanner, ListSkeleton, PageHeader, Panel, Stat, StatusPill, greeting } from './parts';

type Appointment = {
  id: string;
  appointment_date: string;
  appointment_time: string;
  appointment_type: string;
  status: string;
  reason?: string;
  doctors?: { specialization?: string; users?: { full_name?: string } };
};

type Prescription = {
  id: string;
  diagnosis: string;
  prescription_date: string;
  doctors?: { users?: { full_name?: string } };
};

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [unread, setUnread] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const today = localDate();

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [a, p, n] = await Promise.allSettled([
        axiosInstance.get('/appointments/'),
        axiosInstance.get('/prescriptions/'),
        axiosInstance.get('/notifications/'),
      ]);
      if (a.status === 'fulfilled')
        setAppointments(
          (a.value.data as Appointment[])
            .filter((x) => x.appointment_date >= today && x.status !== 'cancelled' && x.status !== 'completed')
            .sort((x, y) => (x.appointment_date + x.appointment_time).localeCompare(y.appointment_date + y.appointment_time))
        );
      else setError('Could not load your appointments. Check your connection and try again.');
      if (p.status === 'fulfilled') setPrescriptions(p.value.data);
      if (n.status === 'fulfilled') setUnread((n.value.data as any[]).filter((x) => !(x.isRead ?? x.is_read)).length);
      setLoading(false);
    })();
  }, [today]);

  const update = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      await axiosInstance.patch(`/appointments/${id}`, { status });
      setAppointments((prev) => (status === 'cancelled' ? prev.filter((a) => a.id !== id) : prev.map((a) => (a.id === id ? { ...a, status } : a))));
      showToast('success', status === 'cancelled' ? 'Appointment cancelled' : 'You’re checked in. The doctor can see you’ve arrived.');
    } catch (err: any) {
      showToast('error', err?.response?.data?.detail || 'Could not update the appointment. Try again.');
    }
  };

  const next = appointments[0];
  const later = appointments.slice(1, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${user?.name?.split(' ')[0] ?? 'there'}`}
        subtitle="Your appointments and prescriptions."
        action={
          <Link to="/appointments" className="inline-flex items-center gap-2 self-start rounded-full bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-pine-700">
            <CalendarPlus className="h-4 w-4" aria-hidden /> Book appointment
          </Link>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="relative overflow-hidden rounded-2xl bg-pine p-6 text-white lg:col-span-3 md:p-7">
          <p className="text-sm text-white/60">Your next appointment</p>
          {loading ? (
            <div className="mt-4 h-24 animate-pulse rounded-xl bg-white/10" />
          ) : next ? (
            <>
              <p className="mt-3 font-display text-[28px] font-semibold leading-tight tracking-tight md:text-[34px]">
                {next.appointment_date === today ? 'Today' : formatDate(next.appointment_date, 'EEEE, d MMMM')}
                {next.appointment_time ? `, ${formatTime(next.appointment_time.slice(0, 5))}` : ''}
              </p>
              <p className="mt-2 text-white/75">
                {next.doctors?.users?.full_name ?? 'Your doctor'}
                {next.doctors?.specialization ? `, ${next.doctors.specialization}` : ''} · {sentence(next.appointment_type).toLowerCase()}
              </p>
              {next.reason && <p className="mt-1 text-sm text-white/55">{next.reason}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {next.status === 'scheduled' && next.appointment_date === today && (
                  <button onClick={() => update(next.id, 'confirmed')} className="rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-pine hover:bg-white">
                    I’ve arrived, check me in
                  </button>
                )}
                {next.status === 'confirmed' && (
                  <span className="rounded-full bg-white/10 px-4 py-2 text-sm">Checked in. Please wait to be called.</span>
                )}
                {next.status === 'scheduled' && (
                  <button onClick={() => update(next.id, 'cancelled')} className="rounded-full px-4 py-2.5 text-sm text-white/80 ring-1 ring-white/25 hover:bg-white/10">
                    Cancel appointment
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="mt-3 font-display text-[28px] font-semibold tracking-tight">Nothing booked</p>
              <p className="mt-2 text-white/70">Pick a doctor and an open slot to book your next visit.</p>
              <Link to="/appointments" className="mt-6 inline-flex rounded-full bg-mint px-5 py-2.5 text-sm font-semibold text-pine hover:bg-white">
                Book an appointment
              </Link>
            </>
          )}
        </section>

        <div className="grid grid-cols-2 gap-4 lg:col-span-2 lg:grid-cols-1">
          <Stat label="Upcoming appointments" value={error ? null : appointments.length} loading={loading} />
          <Stat label="Unread notifications" value={unread} loading={loading} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Also coming up" action={<Link to="/appointments" className="text-sm text-primary-teal hover:underline">All appointments</Link>}>
          {loading ? (
            <ListSkeleton rows={2} />
          ) : later.length === 0 ? (
            <p className="text-sm text-slate-500">No other upcoming appointments.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {later.map((a) => (
                <li key={a.id} className="flex items-center gap-4 py-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-center leading-none">
                    <span className="font-display text-base font-semibold text-pine">{formatDate(a.appointment_date, 'd')}</span>
                    <span className="text-[10px] text-slate-500">{formatDate(a.appointment_date, 'MMM')}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{a.doctors?.users?.full_name ?? 'Doctor'}</p>
                    <p className="text-sm text-slate-500">{a.appointment_time ? formatTime(a.appointment_time.slice(0, 5)) : ''}</p>
                  </div>
                  <StatusPill status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent prescriptions" action={<Link to="/prescriptions" className="text-sm text-primary-teal hover:underline">All prescriptions</Link>}>
          {loading ? (
            <ListSkeleton rows={2} />
          ) : prescriptions.length === 0 ? (
            <EmptyPanel icon={<FileText className="h-8 w-8" />} title="No prescriptions yet" body="When a doctor sends you a prescription, it will be saved here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {prescriptions.slice(0, 4).map((rx) => (
                <li key={rx.id} className="flex items-center gap-4 py-3">
                  <FileText className="h-5 w-5 shrink-0 text-primary-teal" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{rx.diagnosis}</p>
                    <p className="truncate text-sm text-slate-500">{rx.doctors?.users?.full_name ?? 'Doctor'}</p>
                  </div>
                  <span className="whitespace-nowrap text-sm text-slate-500">{formatDate(rx.prescription_date, 'd MMM')}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {!loading && !next && !error && (
        <p className="flex items-center gap-2 text-sm text-slate-500">
          <CalendarDays className="h-4 w-4" aria-hidden /> Bookings you make appear here straight away.
        </p>
      )}
    </div>
  );
};
