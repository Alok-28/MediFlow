import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, Users as UsersIcon } from 'lucide-react';
import { axiosInstance } from '../lib/axios';
import type { ApiDoctor, ApiPatient } from '../lib/clinicData';
import { getInitials } from '../utils/format';
import { EmptyPanel, ErrorBanner, ListSkeleton, PageHeader, Panel } from '../components/dashboard/parts';

type Person = { id: string; name: string; email?: string; phone?: string; role: 'Doctor' | 'Patient'; detail?: string };

const FILTERS = ['Everyone', 'Doctors', 'Patients'] as const;

/** Directory of real accounts, built from the doctor and patient lists the API returns. */
export const Users: React.FC = () => {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Everyone');

  const load = async () => {
    setLoading(true);
    setError(null);
    const [docs, pats] = await Promise.allSettled([axiosInstance.get('/doctors/'), axiosInstance.get('/patients/')]);
    const list: Person[] = [];
    if (docs.status === 'fulfilled')
      (docs.value.data as ApiDoctor[]).forEach((d) =>
        list.push({ id: d.id, name: d.users?.full_name ?? 'Unnamed doctor', email: d.users?.email, phone: d.users?.phone, role: 'Doctor', detail: d.specialization })
      );
    if (pats.status === 'fulfilled')
      (pats.value.data as ApiPatient[]).forEach((p) =>
        list.push({ id: p.id, name: p.users?.full_name ?? 'Unnamed patient', email: p.users?.email, phone: p.users?.phone, role: 'Patient', detail: p.blood_group ? `Blood group ${p.blood_group}` : undefined })
      );
    if (docs.status === 'rejected' && pats.status === 'rejected') setError('Could not load accounts. Check that the server is running.');
    setPeople(list.sort((a, b) => a.name.localeCompare(b.name)));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return people.filter(
      (p) =>
        (filter === 'Everyone' || (filter === 'Doctors' ? p.role === 'Doctor' : p.role === 'Patient')) &&
        (!q || p.name.toLowerCase().includes(q) || p.email?.toLowerCase().includes(q))
    );
  }, [people, query, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="People"
        subtitle="Everyone with a doctor or patient profile in your clinic."
        action={
          <Link to="/doctors" className="inline-flex items-center gap-2 self-start rounded-full bg-pine px-4 py-2.5 text-sm font-semibold text-white hover:bg-pine-700">
            <UserPlus className="h-4 w-4" aria-hidden /> Add a doctor
          </Link>
        }
      />

      {error && <ErrorBanner message={error} onRetry={load} />}

      <Panel
        title={loading ? 'Loading…' : `${shown.length} ${shown.length === 1 ? 'person' : 'people'}`}
        action={
          <div className="inline-flex rounded-full bg-mist p-1">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={`rounded-full px-3 py-1 text-sm ${filter === f ? 'bg-white font-medium text-pine shadow-sm' : 'text-slate-600'}`}
              >
                {f}
              </button>
            ))}
          </div>
        }
      >
        <label className="mb-4 flex items-center gap-2 rounded-xl bg-mist px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary-teal">
          <Search className="h-4 w-4 text-slate-400" aria-hidden />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email"
            className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </label>

        {loading ? (
          <ListSkeleton rows={5} />
        ) : shown.length === 0 ? (
          <EmptyPanel
            icon={<UsersIcon className="h-8 w-8" />}
            title={people.length === 0 ? 'No accounts yet' : 'No one matches that search'}
            body={people.length === 0 ? 'Doctors and patients appear here after they sign up or you add them.' : 'Try a different name or clear the filter.'}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {shown.map((p) => (
              <li key={`${p.role}-${p.id}`} className="flex items-center gap-4 py-3">
                <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold ${p.role === 'Doctor' ? 'bg-pine text-white' : 'bg-mist text-pine'}`}>
                  {getInitials(p.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-800">{p.name}</p>
                  <p className="truncate text-sm text-slate-500">{[p.email, p.phone].filter(Boolean).join(', ') || 'No contact details'}</p>
                </div>
                <div className="hidden text-right sm:block">
                  <p className="text-sm font-medium text-slate-700">{p.role}</p>
                  {p.detail && <p className="text-xs capitalize text-slate-500">{p.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
};

export default Users;
