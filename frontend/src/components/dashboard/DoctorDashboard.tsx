import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Droplet, Mail, MapPin, Phone, Plus, Stethoscope, Trash2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { axiosInstance } from '../../lib/axios';
import { byTime, localDate, sentence, useVisits, type Visit } from '../../lib/clinicData';
import { formatDate, formatTime, getInitials } from '../../utils/format';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Button } from '../ui/Button';
import { EmptyPanel, ErrorBanner, ListSkeleton, PageHeader, Panel, Stat, StatusPill, greeting } from './parts';

type Med = { medication_name: string; dosage: string; frequency: string; duration: string; instructions: string };
const blankMed = (): Med => ({ medication_name: '', dosage: '', frequency: '', duration: '', instructions: '' });

const ageFrom = (dob?: string) => {
  if (!dob) return null;
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
  return age;
};

const Detail: React.FC<{ icon: React.ReactNode; label: string; value?: string }> = ({ icon, label, value }) => (
  <div className="flex gap-3">
    <span className="mt-0.5 text-primary-teal">{icon}</span>
    <div className="min-w-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="break-words text-sm font-medium text-slate-800">{value || 'Not recorded'}</p>
    </div>
  </div>
);

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { visits, loading, error, reload, updateStatus } = useVisits();
  const today = localDate();

  const [open, setOpen] = useState<Visit | null>(null);
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [meds, setMeds] = useState<Med[]>([blankMed()]);
  const [saving, setSaving] = useState(false);

  const todays = useMemo(
    () => visits.filter((v) => v.date === today && v.status !== 'cancelled').sort(byTime),
    [visits, today]
  );
  const waiting = todays.filter((v) => v.status === 'confirmed');
  const toCome = todays.filter((v) => v.status === 'scheduled');
  const seen = todays.filter((v) => v.status === 'completed');
  const next = waiting[0] ?? toCome[0];

  const upcoming = useMemo(
    () => visits.filter((v) => v.date > today && v.status === 'scheduled').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5),
    [visits, today]
  );

  const startVisit = (v: Visit) => {
    setOpen(v);
    setDiagnosis('');
    setNotes('');
    setMeds([blankMed()]);
  };

  const setMed = (i: number, field: keyof Med, value: string) =>
    setMeds((m) => m.map((x, idx) => (idx === i ? { ...x, [field]: value } : x)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!open) return;
    const filled = meds.filter((m) => m.medication_name.trim());
    if (!diagnosis.trim()) return showToast('error', 'Add a diagnosis before sending.');
    if (filled.length === 0) return showToast('error', 'Add at least one medicine.');
    if (filled.some((m) => !m.dosage.trim() || !m.frequency.trim() || !m.duration.trim()))
      return showToast('error', 'Each medicine needs a dosage, frequency and duration.');

    setSaving(true);
    try {
      await axiosInstance.post('/prescriptions/', {
        patient_id: open.patientId,
        doctor_id: open.doctorId,
        diagnosis: diagnosis.trim(),
        notes: notes.trim() || undefined,
        prescription_date: today,
        medications: filled,
      });
      if (open.status !== 'completed') await updateStatus(open.id, 'completed').catch(() => undefined);
      showToast('success', `Prescription sent to ${open.patientName}`);
      setOpen(null);
    } catch (err: any) {
      showToast('error', err?.response?.data?.detail || 'Could not send the prescription. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const p = open?.patient;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}, ${user?.name ?? 'Doctor'}`}
        subtitle={formatDate(new Date(), 'EEEE, d MMMM')}
      />

      {error && <ErrorBanner message={error} onRetry={reload} />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Waiting for you" value={error ? null : waiting.length} loading={loading} tone="strong" />
        <Stat label="Yet to arrive" value={error ? null : toCome.length} loading={loading} />
        <Stat label="Seen today" value={error ? null : seen.length} loading={loading} />
        <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200/80">
          <p className="text-sm text-slate-500">Next up</p>
          {loading ? (
            <div className="mt-3 h-9 w-24 animate-pulse rounded-lg bg-slate-100" />
          ) : next ? (
            <>
              <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-pine">{next.time ? formatTime(next.time) : 'Today'}</p>
              <p className="mt-1 truncate text-xs text-slate-500">{next.patientName}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No one else today</p>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Today’s queue" className="lg:col-span-2">
          {loading ? (
            <ListSkeleton rows={4} />
          ) : todays.length === 0 ? (
            <EmptyPanel icon={<CalendarDays className="h-8 w-8" />} title="No appointments today" body="Patients who book with you for today will appear here in time order." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {todays.map((v) => (
                <li key={v.id} className="flex items-center gap-4 py-3">
                  <span className="w-[72px] shrink-0 whitespace-nowrap font-display text-sm font-semibold tabular-nums text-pine">
                    {v.time ? formatTime(v.time) : '—'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-slate-800">{v.patientName}</p>
                    <p className="truncate text-sm text-slate-500">
                      {sentence(v.type)}
                      {v.reason ? ` · ${v.reason}` : ''}
                    </p>
                  </div>
                  <StatusPill status={v.status} />
                  {v.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" aria-label="Done" />
                  ) : (
                    <button
                      onClick={() => startVisit(v)}
                      className={`rounded-full px-3.5 py-1.5 text-sm font-medium ${
                        v.status === 'confirmed'
                          ? 'bg-primary-teal text-white hover:bg-primary-dark-teal'
                          : 'bg-white text-pine ring-1 ring-slate-200 hover:ring-primary-teal'
                      }`}
                    >
                      Start visit
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Coming up" action={<Link to="/appointments" className="text-sm text-primary-teal hover:underline">All</Link>}>
          {loading ? (
            <ListSkeleton rows={3} />
          ) : upcoming.length === 0 ? (
            <p className="text-sm text-slate-500">No future bookings yet.</p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((v) => (
                <li key={v.id} className="flex items-center gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-mist text-center leading-none">
                    <span className="font-display text-base font-semibold text-pine">{formatDate(v.date, 'd')}</span>
                    <span className="text-[10px] text-slate-500">{formatDate(v.date, 'MMM')}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">{v.patientName}</p>
                    <p className="text-xs text-slate-500">{v.time ? formatTime(v.time) : ''}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Modal isOpen={!!open} onClose={() => setOpen(null)} title={open ? `Visit: ${open.patientName}` : 'Visit'} size="xl">
        {open && (
          <div className="grid max-h-[78vh] gap-6 overflow-y-auto pr-1 lg:grid-cols-[260px_1fr]">
            <aside className="space-y-5 rounded-2xl bg-mist p-5">
              <div className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-pine font-semibold text-white">
                  {getInitials(open.patientName)}
                </div>
                <div>
                  <p className="font-display text-lg font-semibold text-pine">{open.patientName}</p>
                  <p className="text-xs text-slate-500">
                    {[p?.gender ? p.gender[0].toUpperCase() + p.gender.slice(1) : null, ageFrom(p?.date_of_birth) !== null ? `${ageFrom(p?.date_of_birth)} years old` : null].filter(Boolean).join(', ') || 'Profile incomplete'}
                  </p>
                </div>
              </div>
              <div className="space-y-3.5">
                <Detail icon={<Droplet className="h-4 w-4" />} label="Blood group" value={p?.blood_group} />
                <Detail icon={<Phone className="h-4 w-4" />} label="Phone" value={p?.users?.phone} />
                <Detail icon={<Mail className="h-4 w-4" />} label="Email" value={p?.users?.email} />
                <Detail icon={<MapPin className="h-4 w-4" />} label="Address" value={p?.address} />
                <Detail icon={<Stethoscope className="h-4 w-4" />} label="Reason for visit" value={open.reason} />
              </div>
            </aside>

            <form onSubmit={submit} className="space-y-5">
              <Input label="Diagnosis" value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder="e.g. Viral fever" />

              <fieldset className="space-y-3">
                <legend className="mb-1.5 text-sm font-medium text-text-primary">Medicines</legend>
                {meds.map((m, i) => (
                  <div key={i} className="rounded-xl p-4 ring-1 ring-slate-200">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input placeholder="Medicine" aria-label="Medicine" value={m.medication_name} onChange={(e) => setMed(i, 'medication_name', e.target.value)} />
                      <Input placeholder="Dosage, e.g. 500 mg" aria-label="Dosage" value={m.dosage} onChange={(e) => setMed(i, 'dosage', e.target.value)} />
                      <Input placeholder="Frequency, e.g. twice a day" aria-label="Frequency" value={m.frequency} onChange={(e) => setMed(i, 'frequency', e.target.value)} />
                      <Input placeholder="Duration, e.g. 5 days" aria-label="Duration" value={m.duration} onChange={(e) => setMed(i, 'duration', e.target.value)} />
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <Input placeholder="Instructions (optional)" aria-label="Instructions" value={m.instructions} onChange={(e) => setMed(i, 'instructions', e.target.value)} />
                      {meds.length > 1 && (
                        <button type="button" onClick={() => setMeds((x) => x.filter((_, idx) => idx !== i))} className="rounded-full p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove medicine">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button type="button" onClick={() => setMeds((x) => [...x, blankMed()])} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-teal hover:underline">
                  <Plus className="h-4 w-4" aria-hidden /> Add another medicine
                </button>
              </fieldset>

              <Textarea label="Notes for the patient (optional)" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button type="button" variant="secondary" onClick={() => setOpen(null)}>Cancel</Button>
                <Button type="submit" isLoading={saving}>Send prescription</Button>
              </div>
            </form>
          </div>
        )}
      </Modal>
    </div>
  );
};
