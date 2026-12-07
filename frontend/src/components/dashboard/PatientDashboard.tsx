import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Bell, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate, formatTime } from '../../utils/format';
import { axiosInstance } from '../../lib/axios';
import { useToast } from '../../contexts/ToastContext';

type Appointment = {
  id: string;
  appointment_date: string;
  appointment_time: string;
  appointment_type: string;
  status: string;
  reason?: string;
  doctors?: { users?: { full_name?: string } };
};

type Prescription = {
  id: string;
  diagnosis: string;
  prescription_date: string;
  doctors?: { users?: { full_name?: string } };
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: string | number;
  delay: number;
}> = ({ icon, title, value, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <Card className="hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-secondary mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-text-primary">{value}</h3>
        </div>
        <div className="p-3 bg-primary-teal/10 rounded-lg">{icon}</div>
      </div>
    </Card>
  </motion.div>
);

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [apptRes, presRes, notifRes] = await Promise.all([
          axiosInstance.get('/appointments/').catch(() => ({ data: [] })),
          axiosInstance.get('/prescriptions/').catch(() => ({ data: [] })),
          axiosInstance.get('/notifications/').catch(() => ({ data: [] })),
        ]);
        // Only upcoming / active appointments
        setAppointments(
          (apptRes.data as Appointment[]).filter(
            (a) => a.appointment_date >= today && a.status !== 'cancelled'
          )
        );
        setPrescriptions(presRes.data);
        // Count unread notifications
        const unread = (notifRes.data as any[]).filter(
          (n) => !(n.isRead ?? n.is_read)
        ).length;
        setUnreadCount(unread);
      } catch {
        // non-critical — don't block the dashboard
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const updateAppointmentStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    try {
      await axiosInstance.patch(`/appointments/${id}`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      );
      showToast('success', `Appointment ${status}`);
    } catch (err: any) {
      showToast('error', err?.response?.data?.detail || 'Failed to update appointment');
    }
  };

  const nextAppointment = appointments[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">My Health Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Welcome back, {user?.name || 'Patient'}. Here is an overview of your health records.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={<Calendar className="w-6 h-6 text-primary-teal" />}
          title="Upcoming Appointments"
          value={loading ? '—' : appointments.length}
          delay={0}
        />
        <StatCard
          icon={<FileText className="w-6 h-6 text-primary-teal" />}
          title="My Prescriptions"
          value={loading ? '—' : prescriptions.length}
          delay={0.1}
        />
        <StatCard
          icon={<Bell className="w-6 h-6 text-primary-teal" />}
          title="Unread Notifications"
          value={loading ? '—' : unreadCount}
          delay={0.2}
        />
      </div>

      {/* Book Appointment CTA Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="relative overflow-hidden bg-gradient-to-r from-primary-teal to-[#40c3a2] rounded-2xl p-6 text-white shadow-md hover:shadow-lg transition-all"
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-xl font-bold">Book an Appointment</h2>
            <p className="text-sm text-white/90 max-w-xl">
              Need to see a specialist or schedule a check-up? Click below to book an appointment with our doctors.
            </p>
          </div>
          <Link
            to="/appointments"
            className="inline-flex items-center justify-center px-6 py-3 bg-white text-primary-teal font-semibold rounded-xl hover:bg-teal-50 transition-colors shadow-md shrink-0 whitespace-nowrap"
          >
            <Calendar className="w-5 h-5 mr-2" />
            Book Appointment Now
          </Link>
        </div>
        <div className="absolute right-0 bottom-0 translate-x-1/4 translate-y-1/4 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute left-0 top-0 -translate-x-1/4 -translate-y-1/4 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
      </motion.div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Next Appointment */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="h-full flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary">Next Appointment</h3>
                <Link to="/appointments" className="text-sm text-primary-teal hover:text-primary-dark-teal flex items-center gap-1 font-medium">
                  View all <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="p-8 text-center text-text-secondary text-sm">Loading…</div>
              ) : nextAppointment ? (
                <div className="p-4 bg-primary-secondary rounded-xl border border-border">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-text-primary text-base">
                        {nextAppointment.doctors?.users?.full_name || 'Doctor'}
                      </p>
                      <p className="text-sm text-text-secondary capitalize">{nextAppointment.appointment_type}</p>
                    </div>
                    <span className="px-2.5 py-1 bg-green-50 text-green-700 text-xs font-semibold rounded-full border border-green-200 capitalize">
                      {nextAppointment.status}
                    </span>
                  </div>
                  {nextAppointment.reason && (
                    <p className="text-sm text-text-secondary my-3 italic">"{nextAppointment.reason}"</p>
                  )}
                  <div className="flex items-center gap-2 text-sm text-primary-teal font-semibold mt-2">
                    <Calendar className="w-4 h-4" />
                    {formatDate(nextAppointment.appointment_date)} at {formatTime(nextAppointment.appointment_time)}
                  </div>
                  {nextAppointment.status === 'scheduled' && (
                    <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                      <button
                        onClick={() => updateAppointmentStatus(nextAppointment.id, 'confirmed')}
                        className="px-3 py-1.5 bg-primary-teal text-white text-xs font-semibold rounded-lg hover:bg-primary-teal/90 transition-colors"
                      >
                        Confirm Attendance
                      </button>
                      <button
                        onClick={() => updateAppointmentStatus(nextAppointment.id, 'cancelled')}
                        className="px-3 py-1.5 bg-red-50 text-danger text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors"
                      >
                        Cancel Appointment
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 text-center text-text-secondary bg-primary-secondary rounded-xl border border-dashed border-border">
                  <Calendar className="w-8 h-8 text-text-secondary/40 mx-auto mb-2" />
                  <p className="text-sm font-medium mb-1">No upcoming appointments</p>
                  <p className="text-xs mb-3">Schedule your next visit with one of our doctors</p>
                  <Link to="/appointments" className="inline-flex text-xs text-primary-teal font-bold hover:underline">
                    Book an Appointment
                  </Link>
                </div>
              )}
            </div>
            {nextAppointment && (
              <div className="mt-4 pt-4 border-t border-border flex items-center gap-2 text-xs text-text-secondary">
                <CheckCircle2 className="w-4 h-4 text-success" />
                Please arrive 15 minutes before your scheduled appointment.
              </div>
            )}
          </Card>
        </motion.div>

        {/* Recent Prescriptions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <Card className="h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary">Recent Prescriptions</h3>
              <Link to="/prescriptions" className="text-sm text-primary-teal hover:text-primary-dark-teal flex items-center gap-1 font-medium">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loading ? (
              <div className="p-8 text-center text-text-secondary text-sm">Loading…</div>
            ) : prescriptions.length > 0 ? (
              <div className="space-y-3">
                {prescriptions.slice(0, 3).map((rx) => (
                  <div key={rx.id} className="flex items-center justify-between p-3.5 bg-primary-secondary rounded-xl border border-border">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white rounded-lg border border-border shadow-sm">
                        <FileText className="w-5 h-5 text-primary-teal" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-text-primary">{rx.diagnosis}</p>
                        <p className="text-xs text-text-secondary">
                          Prescribed by {rx.doctors?.users?.full_name || 'Doctor'}
                        </p>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-text-secondary">
                      {formatDate(rx.prescription_date)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-text-secondary bg-primary-secondary rounded-xl border border-dashed border-border">
                <FileText className="w-8 h-8 text-text-secondary/40 mx-auto mb-2" />
                <p className="text-sm font-medium">No prescriptions found</p>
                <p className="text-xs">Your medical prescriptions will appear here</p>
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
