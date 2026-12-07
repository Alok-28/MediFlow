import React, { useState, useEffect } from 'react';
import { Users, Calendar, Clock, Plus, Phone, MapPin, Mail, ShieldAlert, Heart, Trash } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Modal } from '../ui/Modal';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { formatDate } from '../../utils/format';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { Appointment, Patient, Prescription, Medication } from '../../types';

const mockPatients: Patient[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@email.com',
    phone: '1234567890',
    dateOfBirth: '1985-03-15',
    gender: 'male' as const,
    address: '123 Main St, New York, NY 10001',
    bloodGroup: 'O+',
    emergencyContact: '0987654321',
    createdAt: '2024-01-15',
    updatedAt: '2024-01-15',
  },
  {
    id: '2',
    name: 'Emma Wilson',
    email: 'emma.wilson@email.com',
    phone: '2345678901',
    dateOfBirth: '1990-07-22',
    gender: 'female' as const,
    address: '456 Oak Ave, Los Angeles, CA 90001',
    bloodGroup: 'A+',
    emergencyContact: '1098765432',
    createdAt: '2024-02-10',
    updatedAt: '2024-02-10',
  },
  {
    id: '3',
    name: 'Michael Brown',
    email: 'michael.brown@email.com',
    phone: '3456789012',
    dateOfBirth: '1978-11-30',
    gender: 'male' as const,
    address: '789 Pine Rd, Chicago, IL 60601',
    bloodGroup: 'B+',
    emergencyContact: '2109876543',
    createdAt: '2024-03-05',
    updatedAt: '2024-03-05',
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
    className="w-full h-full flex"
  >
    <Card className="hover:shadow-md transition-shadow h-full w-full flex flex-col justify-between">
      <div className="flex items-start justify-between w-full h-full min-h-[64px]">
        <div className="flex flex-col justify-between h-full">
          <p className="text-sm text-text-secondary mb-1">{title}</p>
          <h3 className={`font-bold text-text-primary ${typeof value === 'string' && value.length > 8 ? 'text-xl leading-tight' : 'text-3xl'}`}>
            {value}
          </h3>
        </div>
        <div className="p-3 bg-primary-teal/10 rounded-lg flex-shrink-0 ml-2">{icon}</div>
      </div>
    </Card>
  </motion.div>
);

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Prescription Form States
  const [diagnosis, setDiagnosis] = useState('');
  const [notes, setNotes] = useState('');
  const [medications, setMedications] = useState<Medication[]>([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);

  // Load from local storage on mount
  useEffect(() => {
    // 1. Appointments
    const savedAppts = localStorage.getItem('mediflow_appointments');
    if (savedAppts) {
      try {
        setAppointments(JSON.parse(savedAppts));
      } catch {}
    }

    // 2. Prescriptions
    const savedPrescriptions = localStorage.getItem('mediflow_prescriptions');
    if (savedPrescriptions) {
      try {
        setPrescriptions(JSON.parse(savedPrescriptions));
      } catch {}
    }

    // 3. Patients
    const savedPatients = localStorage.getItem('mediflow_patients');
    if (savedPatients) {
      try {
        setPatients(JSON.parse(savedPatients));
      } catch {}
    } else {
      setPatients(mockPatients);
      localStorage.setItem('mediflow_patients', JSON.stringify(mockPatients));
    }
  }, []);

  // Filter appointments for the logged-in doctor
  const doctorAppointments = appointments.filter(
    (apt) => apt.doctorName.toLowerCase() === user?.name.toLowerCase()
  );

  // Filter by today's date ('2026-06-16' in mock app context)
  const todayAppointments = doctorAppointments.filter(
    (apt) => apt.date === '2026-06-16' && apt.status !== 'cancelled'
  );

  // Pending Patients today (scheduled or confirmed)
  const pendingPatients = todayAppointments.filter(
    (apt) => apt.status === 'scheduled' || apt.status === 'confirmed'
  );

  // Unique Patients today
  const uniquePatientsTodayCount = Array.from(
    new Set(todayAppointments.map((apt) => apt.patientId))
  ).length;

  // Next Appointment Check
  let nextApptText = 'No more today';
  if (pendingPatients.length > 0) {
    const sorted = [...pendingPatients].sort((a, b) => a.time.localeCompare(b.time));
    nextApptText = `${sorted[0].time} (${sorted[0].patientName})`;
  }

  // Calculate age from date of birth
  const calculateAge = (dobString: string) => {
    if (!dobString) return 0;
    const dob = new Date(dobString);
    const diffMs = Date.now() - dob.getTime();
    const ageDate = new Date(diffMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  // Open Patient Details and Prescription Modal
  const openPatientModal = (patientId: string, patientName: string) => {
    // Find patient in state
    let patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      // Fallback patient construction
      patient = {
        id: patientId,
        name: patientName,
        email: `${patientName.toLowerCase().replace(/\s+/g, '.')}@email.com`,
        phone: '1234567890',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        address: '123 Healthcare District, NY',
        bloodGroup: 'O+',
        emergencyContact: '0987654321',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  // Form Medication handlers
  const handleMedicationChange = (index: number, field: keyof Medication, value: string) => {
    const updated = [...medications];
    updated[index] = { ...updated[index], [field]: value };
    setMedications(updated);
  };

  const addMedicationField = () => {
    setMedications([
      ...medications,
      { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
    ]);
  };

  const removeMedicationField = (index: number) => {
    if (medications.length === 1) return;
    const updated = medications.filter((_, i) => i !== index);
    setMedications(updated);
  };

  // Submit Prescription
  const handleAddPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatient) return;

    if (!diagnosis.trim()) {
      showToast('error', 'Diagnosis is required');
      return;
    }

    const activeMedications = medications.filter((m) => m.name.trim() !== '');
    if (activeMedications.length === 0) {
      showToast('error', 'At least one medication is required');
      return;
    }

    // Verify all active medications have dosage, frequency, and duration
    for (const med of activeMedications) {
      if (!med.dosage.trim() || !med.frequency.trim() || !med.duration.trim()) {
        showToast('error', 'All medications must have dosage, frequency, and duration details');
        return;
      }
    }

    const newPrescription: Prescription = {
      id: Math.random().toString(36).substr(2, 9),
      patientId: selectedPatient.id,
      patientName: selectedPatient.name,
      doctorId: user?.id || '2',
      doctorName: user?.name || 'Dr. Michael Chen',
      diagnosis: diagnosis,
      medications: activeMedications,
      notes: notes,
      date: '2026-06-16',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedPrescriptions = [newPrescription, ...prescriptions];
    setPrescriptions(updatedPrescriptions);
    localStorage.setItem('mediflow_prescriptions', JSON.stringify(updatedPrescriptions));

    // Push prescription notification to patient
    const savedNotifs = localStorage.getItem('mediflow_notifications');
    let allNotifs = [];
    if (savedNotifs) {
      try {
        allNotifs = JSON.parse(savedNotifs);
      } catch {}
    }
    const newNotif = {
      id: Math.random().toString(36).substr(2, 9),
      userId: selectedPatient.id,
      type: 'prescription' as const,
      title: 'New Prescription Generated',
      message: `${user?.name} has added a new prescription for you.`,
      isRead: false,
      createdAt: new Date().toISOString(),
      link: '/prescriptions',
    };
    localStorage.setItem('mediflow_notifications', JSON.stringify([newNotif, ...allNotifs]));

    showToast('success', 'Prescription added successfully');

    // Reset Form
    setDiagnosis('');
    setNotes('');
    setMedications([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }]);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Doctor Dashboard</h1>
        <p className="text-sm text-text-secondary mt-1">
          Welcome back, {user?.name || 'Doctor'}. Here is your schedule and patient flow.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Calendar className="w-6 h-6 text-primary-teal" />}
          title="Today's Appointments"
          value={todayAppointments.length}
          delay={0}
        />
        <StatCard
          icon={<Users className="w-6 h-6 text-primary-teal" />}
          title="New Patients"
          value={uniquePatientsTodayCount}
          delay={0.1}
        />
        <StatCard
          icon={<Users className="w-6 h-6 text-primary-teal" />}
          title="Pending Patients"
          value={pendingPatients.length}
          delay={0.2}
        />
        <StatCard
          icon={<Clock className="w-6 h-6 text-primary-teal" />}
          title="Next Appointment In"
          value={nextApptText}
          delay={0.3}
        />
      </div>



      {/* Today's Schedule & Appointments */}
      <div className="grid grid-cols-1 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Today's Schedule
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-sm font-semibold text-text-secondary">Time</th>
                    <th className="pb-3 text-sm font-semibold text-text-secondary">Patient</th>
                    <th className="pb-3 text-sm font-semibold text-text-secondary">Type</th>
                    <th className="pb-3 text-sm font-semibold text-text-secondary">Status</th>
                    <th className="pb-3 text-sm font-semibold text-text-secondary text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {todayAppointments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-text-secondary">
                        No appointments scheduled for today
                      </td>
                    </tr>
                  ) : (
                    todayAppointments.map((apt) => (
                      <tr key={apt.id} className="border-b border-border/50 last:border-0 hover:bg-primary-secondary/20 transition-colors">
                        <td className="py-3 text-sm font-semibold text-text-primary">{apt.time}</td>
                        <td className="py-3 text-sm">
                          <button
                            onClick={() => openPatientModal(apt.patientId, apt.patientName)}
                            className="font-semibold text-primary-teal hover:underline hover:text-primary-dark-teal transition-colors text-left"
                          >
                            {apt.patientName}
                          </button>
                        </td>
                        <td className="py-3 text-sm text-text-secondary capitalize">{apt.type}</td>
                        <td className="py-3">
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium capitalize ${
                            apt.status === 'confirmed' ? 'bg-amber-100 text-amber-700' :
                            apt.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                            apt.status === 'completed' ? 'bg-green-100 text-green-700' :
                            'bg-gray-100 text-gray-700'
                          }`}>
                            {apt.status === 'confirmed' ? 'waiting' : apt.status}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            size="sm"
                            onClick={() => openPatientModal(apt.patientId, apt.patientName)}
                          >
                            Start Visit
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Patient Profile and Add Prescription Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedPatient(null);
        }}
        title="Patient Profile & Prescription Details"
        size="xl"
      >
        {selectedPatient && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-h-[80vh] overflow-y-auto pr-2">
            {/* Patient Profile Card (Left Panel) */}
            <div className="lg:col-span-1 bg-primary-secondary/30 p-5 rounded-xl border border-border flex flex-col space-y-5">
              <div className="text-center pb-4 border-b border-border">
                <div className="w-16 h-16 bg-primary-teal text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3 shadow-sm">
                  {selectedPatient.name.charAt(0)}
                </div>
                <h4 className="text-lg font-bold text-text-primary">{selectedPatient.name}</h4>
                <p className="text-xs text-text-secondary capitalize mt-0.5">
                  {selectedPatient.gender} • {calculateAge(selectedPatient.dateOfBirth)} years old
                </p>
              </div>

              <div className="space-y-4 text-sm flex-1">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Date of Birth</span>
                    <span className="text-text-primary font-semibold">{formatDate(selectedPatient.dateOfBirth)}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Heart className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Blood Group</span>
                    <span className="text-text-primary font-semibold">{selectedPatient.bloodGroup || 'Not provided'}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Phone Number</span>
                    <span className="text-text-primary font-semibold">{selectedPatient.phone}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Email Address</span>
                    <span className="text-text-primary font-semibold break-all">{selectedPatient.email}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Home Address</span>
                    <span className="text-text-primary font-semibold leading-relaxed">{selectedPatient.address}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 pt-2 border-t border-border/60">
                  <ShieldAlert className="w-4 h-4 text-primary-teal mt-0.5 flex-shrink-0" />
                  <div>
                    <span className="text-xs text-text-secondary block font-medium">Emergency Contact</span>
                    <span className="text-text-primary font-semibold">{selectedPatient.emergencyContact || 'Not specified'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Add Prescription Form (Right Panel) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="pb-2 border-b border-border">
                <h3 className="text-base font-bold text-text-primary">Generate Prescription</h3>
                <p className="text-xs text-text-secondary">Assign medications and instructions for {selectedPatient.name}</p>
              </div>

              <form onSubmit={handleAddPrescription} className="space-y-4">
                <Input
                  label="Diagnosis"
                  placeholder="e.g. Hypertension, Seasonal Influenza"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  required
                />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-text-primary">Medications</label>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={addMedicationField}
                      className="text-xs text-primary-teal hover:bg-primary-teal/5"
                    >
                      <Plus className="w-3.5 h-3.5 mr-1" />
                      Add Medication
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {medications.map((med, index) => (
                      <div key={index} className="p-3.5 bg-primary-secondary/20 border border-border/60 rounded-xl space-y-3 relative">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Medication #{index + 1}</span>
                          {medications.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMedicationField(index)}
                              className="text-text-secondary hover:text-danger p-1 rounded transition-colors"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <Input
                            label="Medication Name"
                            placeholder="e.g. Lisinopril"
                            value={med.name}
                            onChange={(e) => handleMedicationChange(index, 'name', e.target.value)}
                            required={index === 0}
                          />
                          <div className="grid grid-cols-3 gap-2">
                            <Input
                              label="Dosage"
                              placeholder="10mg"
                              value={med.dosage}
                              onChange={(e) => handleMedicationChange(index, 'dosage', e.target.value)}
                              required={med.name.trim() !== ''}
                            />
                            <Input
                              label="Freq."
                              placeholder="1x daily"
                              value={med.frequency}
                              onChange={(e) => handleMedicationChange(index, 'frequency', e.target.value)}
                              required={med.name.trim() !== ''}
                            />
                            <Input
                              label="Dur."
                              placeholder="30 days"
                              value={med.duration}
                              onChange={(e) => handleMedicationChange(index, 'duration', e.target.value)}
                              required={med.name.trim() !== ''}
                            />
                          </div>
                        </div>

                        <Input
                          label="Instructions (Optional)"
                          placeholder="e.g. Take in the morning with food"
                          value={med.instructions || ''}
                          onChange={(e) => handleMedicationChange(index, 'instructions', e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Textarea
                  label="Additional Notes (Optional)"
                  placeholder="e.g. Rest for 3 days, avoid physical stress..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />

                <div className="flex justify-end gap-3 pt-3 border-t border-border">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setIsModalOpen(false);
                      setSelectedPatient(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    Save Prescription
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
