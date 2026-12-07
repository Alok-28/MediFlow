import React, { useState, useEffect } from 'react';
import { Calendar, Users, Bell, CheckCircle2, UserCheck } from 'lucide-react';
import { Card } from '../ui/Card';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Appointment } from '../../types';

const mockAppointments: Appointment[] = [
  {
    id: '1',
    patientId: '1',
    patientName: 'John Smith',
    doctorId: '1',
    doctorName: 'Dr. Sarah Johnson',
    date: '2026-06-16',
    time: '10:00',
    duration: 30,
    status: 'scheduled',
    type: 'consultation',
    reason: 'Regular checkup',
    createdAt: '2026-06-10',
    updatedAt: '2026-06-10',
  },
  {
    id: '2',
    patientId: '2',
    patientName: 'Emma Wilson',
    doctorId: '2',
    doctorName: 'Dr. Michael Chen',
    date: '2026-06-16',
    time: '11:30',
    duration: 30,
    status: 'confirmed',
    type: 'follow-up',
    reason: 'Follow-up consultation',
    createdAt: '2026-06-11',
    updatedAt: '2026-06-11',
  },
  {
    id: '3',
    patientId: '3',
    patientName: 'Michael Brown',
    doctorId: '1',
    doctorName: 'Dr. Sarah Johnson',
    date: '2026-06-17',
    time: '14:00',
    duration: 30,
    status: 'scheduled',
    type: 'consultation',
    reason: 'Annual physical',
    createdAt: '2026-06-12',
    updatedAt: '2026-06-12',
  },
];

const StatCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  value: string | number;
  delay: number;
}> = ({ icon, title, value, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="w-full"
  >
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

export const ReceptionistDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('mediflow_appointments');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return mockAppointments;
  });

  useEffect(() => {
    localStorage.setItem('mediflow_appointments', JSON.stringify(appointments));
  }, [appointments]);

  const updateAppointmentStatus = (id: string, newStatus: 'confirmed' | 'completed' | 'cancelled' | 'scheduled') => {
    const updated = appointments.map((apt) =>
      apt.id === id ? { ...apt, status: newStatus, updatedAt: new Date().toISOString() } : apt
    );
    setAppointments(updated);
    localStorage.setItem('mediflow_appointments', JSON.stringify(updated));

    // Also push a notification for this action!
    const apt = appointments.find((a) => a.id === id);
    if (apt) {
      const savedNotifs = localStorage.getItem('mediflow_notifications');
      let allNotifs = [];
      if (savedNotifs) {
        try {
          allNotifs = JSON.parse(savedNotifs);
        } catch {}
      }
      const newNotif = {
        id: Math.random().toString(36).substr(2, 9),
        userId: apt.patientId,
        type: (newStatus === 'completed' ? 'prescription' : 'reminder') as any,
        title: newStatus === 'completed' ? 'Appointment Completed' : `Appointment Checked In`,
        message: `${apt.patientName}'s appointment with ${apt.doctorName} has been marked as ${newStatus}`,
        isRead: false,
        createdAt: new Date().toISOString(),
        link: '/appointments',
      };
      localStorage.setItem('mediflow_notifications', JSON.stringify([newNotif, ...allNotifs]));
    }
  };

  const todayAppointments = appointments.filter((apt) => apt.date === '2026-06-16');

  // Total appointments today: exclude cancelled
  const totalToday = todayAppointments.filter((apt) => apt.status !== 'cancelled').length;

  // Waiting Room patients: today and status === 'confirmed'
  const waitingRoom = todayAppointments.filter((apt) => apt.status === 'confirmed');

  // Upcoming Arrivals: today and status === 'scheduled'
  const upcomingArrivals = todayAppointments.filter((apt) => apt.status === 'scheduled');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Front Desk Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Manage appointments and patient flow
        </p>
      </div>

      {/* Stats Grid - Displays only Waiting Room and Total Appointments Today */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          icon={<Users className="w-6 h-6 text-primary-teal" />}
          title="Patients in Waiting Room"
          value={waitingRoom.length}
          delay={0}
        />
        <StatCard
          icon={<Calendar className="w-6 h-6 text-primary-teal" />}
          title="Total Appointments Today"
          value={totalToday}
          delay={0.1}
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Link to="/appointments" className="p-4 bg-white rounded-xl border border-border hover:border-primary-teal hover:shadow-sm transition-all text-center">
          <Calendar className="w-6 h-6 text-primary-teal mx-auto mb-2" />
          <span className="text-sm font-medium text-text-primary">Book Appointment</span>
        </Link>
        <Link to="/patients" className="p-4 bg-white rounded-xl border border-border hover:border-primary-teal hover:shadow-sm transition-all text-center">
          <Users className="w-6 h-6 text-primary-teal mx-auto mb-2" />
          <span className="text-sm font-medium text-text-primary">Register Patient</span>
        </Link>
        <Link to="/notifications" className="p-4 bg-white rounded-xl border border-border hover:border-primary-teal hover:shadow-sm transition-all text-center">
          <Bell className="w-6 h-6 text-primary-teal mx-auto mb-2" />
          <span className="text-sm font-medium text-text-primary">Send Notification</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Waiting Room */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Waiting Room
              </h3>
            </div>
            <div className="space-y-3">
              {waitingRoom.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-3.5 bg-primary-secondary rounded-lg border-l-4 border-l-amber-500">
                  <div>
                    <p className="text-sm font-bold text-text-primary">{apt.patientName}</p>
                    <p className="text-xs text-text-secondary">Seeing {apt.doctorName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200 uppercase">
                      Waiting
                    </span>
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                      className="inline-flex items-center justify-center p-2 bg-success text-white rounded-lg hover:bg-success/90 transition-colors shadow-sm"
                      title="Mark as Completed"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {waitingRoom.length === 0 && (
                <div className="p-8 text-center text-text-secondary bg-primary-secondary rounded-xl border border-dashed border-border">
                  <Users className="w-8 h-8 text-text-secondary/40 mx-auto mb-2" />
                  <p className="text-sm font-medium">Waiting room is empty</p>
                  <p className="text-xs">Patients will appear here once checked-in</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Upcoming Arrivals */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="h-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Upcoming Arrivals
              </h3>
              <Link to="/appointments" className="text-sm text-primary-teal hover:text-primary-dark-teal">
                View schedule
              </Link>
            </div>
            <div className="space-y-3">
              {upcomingArrivals.map((apt) => (
                <div key={apt.id} className="flex items-center justify-between p-3.5 bg-primary-secondary rounded-lg border-l-4 border-l-primary-teal">
                  <div>
                    <p className="text-sm font-bold text-text-primary">{apt.patientName}</p>
                    <p className="text-xs text-text-secondary">Seeing {apt.doctorName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-primary-teal bg-primary-teal/5 px-2.5 py-1 rounded-full border border-primary-teal/20 uppercase animate-pulse">
                      Scheduled
                    </span>
                    <button
                      onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                      className="inline-flex items-center justify-center p-2 bg-primary-teal text-white rounded-lg hover:bg-primary-teal/90 transition-colors shadow-sm"
                      title="Check In Patient"
                    >
                      <UserCheck className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {upcomingArrivals.length === 0 && (
                <div className="p-8 text-center text-text-secondary bg-primary-secondary rounded-xl border border-dashed border-border">
                  <Calendar className="w-8 h-8 text-text-secondary/40 mx-auto mb-2" />
                  <p className="text-sm font-medium">No upcoming arrivals</p>
                  <p className="text-xs">No scheduled appointments left for today</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};
