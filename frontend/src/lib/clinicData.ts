import { useCallback, useEffect, useState } from 'react';
import { axiosInstance } from './axios';

/* Shapes coming back from the API. Fields are optional because the two
 * backend versions return slightly different records. */
type ApiPerson = { full_name?: string; email?: string; phone?: string };

export type ApiAppointment = {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time?: string;
  start_time?: string;
  appointment_type?: string;
  status: string;
  reason?: string;
  created_at?: string;
  patients?: ApiPatient & { users?: ApiPerson };
  doctors?: { specialization?: string; users?: ApiPerson };
};

export type ApiPatient = {
  id: string;
  date_of_birth?: string;
  gender?: string;
  address?: string;
  blood_group?: string;
  emergency_contact?: string;
  users?: ApiPerson;
};

export type ApiDoctor = { id: string; specialization?: string; users?: ApiPerson };

export type Visit = {
  id: string;
  patientId: string;
  doctorId: string;
  date: string;
  time: string;
  type: string;
  status: string;
  reason?: string;
  createdAt?: string;
  patientName: string;
  doctorName: string;
  patient?: ApiPatient & { users?: ApiPerson };
};

export const toVisit = (a: ApiAppointment): Visit => ({
  id: a.id,
  patientId: a.patient_id,
  doctorId: a.doctor_id,
  date: a.appointment_date,
  time: (a.appointment_time ?? a.start_time ?? '').slice(0, 5),
  type: a.appointment_type ?? 'consultation',
  status: a.status,
  reason: a.reason,
  createdAt: a.created_at,
  patientName: a.patients?.users?.full_name ?? 'Unnamed patient',
  doctorName: a.doctors?.users?.full_name ?? 'Unassigned doctor',
  patient: a.patients,
});

/** Local calendar date as YYYY-MM-DD (toISOString would give the UTC date). */
export const localDate = (d: Date = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const lastNDays = (n: number) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return localDate(d);
  });

export const sentence = (t?: string) => (t ? t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, ' ') : '');

export const byTime = (a: Visit, b: Visit) => a.time.localeCompare(b.time);

export const STATUS_LABEL: Record<string, string> = {
  scheduled: 'Booked',
  confirmed: 'Checked in',
  completed: 'Completed',
  cancelled: 'Cancelled',
  'no-show': 'No-show',
};

export const STATUS_STYLE: Record<string, string> = {
  scheduled: 'bg-sky-50 text-sky-700 ring-sky-200',
  confirmed: 'bg-amber-50 text-amber-700 ring-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  cancelled: 'bg-slate-100 text-slate-500 ring-slate-200',
  'no-show': 'bg-rose-50 text-rose-700 ring-rose-200',
};

/** Fetch all appointments visible to the signed-in user. */
export function useVisits() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosInstance.get('/appointments/');
      setVisits((res.data as ApiAppointment[]).map(toVisit));
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Could not load appointments. Check that the server is running.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = useCallback(async (id: string, status: string) => {
    await axiosInstance.patch(`/appointments/${id}`, { status });
    setVisits((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
  }, []);

  return { visits, loading, error, reload: load, updateStatus };
}

export type ClinicOverview = {
  patients: number | null;
  doctors: number | null;
  visits: Visit[];
};

/** Counts for admins. Uses real list endpoints only — anything that fails stays null and is shown as unavailable. */
export function useClinicOverview() {
  const [data, setData] = useState<ClinicOverview>({ patients: null, doctors: null, visits: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      const [appts, pats, docs] = await Promise.allSettled([
        axiosInstance.get('/appointments/'),
        axiosInstance.get('/patients/'),
        axiosInstance.get('/doctors/'),
      ]);
      if (!alive) return;
      setData({
        visits: appts.status === 'fulfilled' ? (appts.value.data as ApiAppointment[]).map(toVisit) : [],
        patients: pats.status === 'fulfilled' && Array.isArray(pats.value.data) ? pats.value.data.length : null,
        doctors: docs.status === 'fulfilled' && Array.isArray(docs.value.data) ? docs.value.data.length : null,
      });
      if (appts.status === 'rejected') setError('Could not load appointments. Check that the server is running.');
      setLoading(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  return { ...data, loading, error };
}
