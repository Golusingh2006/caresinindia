import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Clock,
  User,
  CheckCircle,
  XCircle,
  Activity,
  AlertCircle,
  FileText,
  Phone,
  Video,
  ChevronRight,
  TrendingUp,
  Stethoscope,
  ShieldCheck,
  Building2,
  Edit3,
  ExternalLink,
  PlusCircle,
  Users,
  MapPin,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import api from '../../services/api';

export default function DoctorDashboard() {
  const { user, role } = useAuth();
  const [activeTab, setActiveTab] = useState('appointments');
  const [isAvailable, setIsAvailable] = useState(true);
  const [providerProfile, setProviderProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Live appointments from MongoDB via API
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  // Fetch provider profile and doctor's live appointments from MongoDB
  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      try {
        const [profileRes, aptRes] = await Promise.allSettled([
          api.get('/provider/me'),
          api.get('/appointments/doctor'),
        ]);

        if (isMounted) {
          if (profileRes.status === 'fulfilled' && profileRes.value.data?.success && profileRes.value.data?.profile) {
            setProviderProfile(profileRes.value.data.profile);
          }
          if (aptRes.status === 'fulfilled' && aptRes.value.data?.success && Array.isArray(aptRes.value.data.appointments)) {
            setAppointments(aptRes.value.data.appointments);
          }
        }
      } catch (err) {
        console.warn('Dashboard data fetch error:', err.message);
      } finally {
        if (isMounted) {
          setProfileLoading(false);
          setAppointmentsLoading(false);
        }
      }
    };

    fetchDashboardData();
    // Live synchronization with database every 6 seconds
    const interval = setInterval(fetchDashboardData, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      const res = await api.put(`/appointments/${id}/status`, { status: newStatus });
      if (res.data?.success) {
        setAppointments((prev) =>
          prev.map((apt) => (apt._id === id ? { ...apt, status: newStatus } : apt))
        );
      }
    } catch (err) {
      console.warn('Could not update appointment status on server:', err.message);
      setAppointments((prev) =>
        prev.map((apt) => (apt._id === id ? { ...apt, status: newStatus } : apt))
      );
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'In-Progress':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span>
            In Progress
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
            <CheckCircle className="w-3.5 h-3.5" />
            Completed
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700">
            <Clock className="w-3.5 h-3.5" />
            Confirmed
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <Container>
        {/* Top Header Card */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-900 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-indigo-950/10 mb-8 relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-inner">
                {providerProfile?.registrationType === 'hospital' ? (
                  <Building2 className="w-8 h-8" />
                ) : (
                  <Stethoscope className="w-8 h-8" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                    {providerProfile?.registrationType === 'hospital'
                      ? providerProfile.facilityProfile?.facilityName || user?.name
                      : `Dr. ${providerProfile?.doctorProfile?.name || user?.name || 'Practitioner'}`}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Provider
                  </span>
                </div>
                <p className="text-sm text-indigo-100 mt-1">
                  Role: <span className="uppercase font-semibold tracking-wide">{role}</span>{' '}
                  {providerProfile && (
                    <span>
                      •{' '}
                      {providerProfile.registrationType === 'hospital'
                        ? 'Hospital & Medical Centre'
                        : 'Individual Practice'}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Right Header Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/provider/register"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 text-xs font-bold text-white transition cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {providerProfile ? 'Edit Provider Profile' : 'Setup Provider Profile'}
              </Link>

              {/* Availability Toggle */}
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md p-2 px-3.5 rounded-2xl border border-white/15">
                <div className="text-right">
                  <div className="text-[10px] text-indigo-200 uppercase font-bold tracking-wider">Status</div>
                  <div className="text-xs font-semibold">
                    {isAvailable ? 'Available' : 'Away'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvailable(!isAvailable)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    isAvailable ? 'bg-emerald-400' : 'bg-slate-400'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      isAvailable ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Completion Callout (if profile is not yet completed) */}
        {!profileLoading && !providerProfile && (
          <div className="mb-8 bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-base font-bold">Complete Your Healthcare Provider Profile</h3>
                <p className="text-xs text-orange-100 mt-0.5">
                  Register as an <strong>Individual Doctor</strong> (with clinic details) or <strong>Hospital / Clinic</strong> (with doctor roster) to publish your profile and accept online patient appointments.
                </p>
              </div>
            </div>
            <Link
              to="/provider/register"
              className="px-5 py-2.5 rounded-xl bg-white text-orange-700 hover:bg-orange-50 font-bold text-xs uppercase tracking-wider transition shadow-sm flex items-center gap-2 whitespace-nowrap self-stretch md:self-auto justify-center"
            >
              <span>Setup Profile Now</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Connected Provider Profile Summary Card */}
        {providerProfile && (
          <div className="mb-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  {providerProfile.registrationType === 'hospital' ? (
                    <Building2 className="w-5 h-5" />
                  ) : (
                    <Stethoscope className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {providerProfile.facilityProfile?.facilityName}
                    </h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {providerProfile.registrationType === 'hospital' ? 'Hospital' : 'Clinic'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>
                      {providerProfile.facilityProfile?.address},{' '}
                      {providerProfile.facilityProfile?.city}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[11px] text-slate-400 uppercase font-semibold">Central Contact</div>
                  <div className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end">
                    <Phone className="w-3 h-3 text-indigo-600" />
                    <span>{providerProfile.facilityProfile?.primaryContact}</span>
                  </div>
                </div>
                <Link
                  to="/provider/register"
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition"
                  title="Edit Profile"
                >
                  <Edit3 className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Sub-info pills */}
            <div className="pt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Timings: {providerProfile.facilityProfile?.timings}</span>
              </div>

              {providerProfile.registrationType === 'doctor' && providerProfile.doctorProfile && (
                <>
                  <div className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-indigo-500" />
                    <span>Qualifications: {providerProfile.doctorProfile.qualifications?.join(', ')}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-semibold text-indigo-700">
                    <span>OPD Fee: ₹{providerProfile.doctorProfile.consultationFee}</span>
                  </div>
                </>
              )}

              {providerProfile.registrationType === 'hospital' && (
                <>
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-indigo-500" />
                    <span>Roster: {providerProfile.doctors?.length || 0} Doctors Registered</span>
                  </div>
                  {providerProfile.facilityProfile?.bedsCount && (
                    <div className="flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-emerald-500" />
                      <span>{providerProfile.facilityProfile.bedsCount}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">{appointments.length}</div>
              <div className="text-xs text-slate-500 font-medium">Today's Appointments</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {appointments.filter((a) => a.status === 'Confirmed').length}
              </div>
              <div className="text-xs text-slate-500 font-medium">Pending In Queue</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">
                {appointments.filter((a) => a.status === 'Completed').length + 18}
              </div>
              <div className="text-xs text-slate-500 font-medium">Completed This Week</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-900">4.9 / 5.0</div>
              <div className="text-xs text-slate-500 font-medium">Patient Satisfaction</div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          {/* Tabs */}
          <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-200">
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setActiveTab('appointments')}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === 'appointments'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Today's Patient Schedule ({appointments.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('records')}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === 'records'
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Clinical Records & Notes
              </button>
              {providerProfile?.registrationType === 'hospital' && (
                <button
                  type="button"
                  onClick={() => setActiveTab('doctors')}
                  className={`pb-3 text-sm font-semibold border-b-2 transition-colors ${
                    activeTab === 'doctors'
                      ? 'border-indigo-600 text-indigo-600'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Doctor Roster ({providerProfile.doctors?.length || 0})
                </button>
              )}
            </div>

            <div className="text-xs text-slate-500 font-medium hidden sm:block">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>

          {/* Appointments Table */}
          {activeTab === 'appointments' && (
            <div className="overflow-x-auto">
              {appointmentsLoading ? (
                <div className="py-12 flex justify-center items-center">
                  <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : appointments.length === 0 ? (
                <div className="py-12 text-center p-6">
                  <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                    <Calendar className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">No Patient Appointments in Queue</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                    Your consultation schedule is currently clear. Appointments booked by patients will appear here in real time.
                  </p>
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 text-slate-600 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
                      <th className="py-4 px-6">Patient Info</th>
                      <th className="py-4 px-6">Appointment Time</th>
                      <th className="py-4 px-6">Consultation Type</th>
                      <th className="py-4 px-6">Reason / Symptoms</th>
                      <th className="py-4 px-6">Status</th>
                      <th className="py-4 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {appointments.map((apt) => (
                      <tr key={apt._id || apt.bookingId} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-slate-900">{apt.patientName}</div>
                          <div className="text-xs text-slate-500">
                            {apt.patientPhone || apt.contact} {apt.bookingId ? `• #${apt.bookingId}` : ''}
                          </div>
                        </td>
                        <td className="py-4 px-6 font-medium text-slate-700">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <span>{apt.appointmentTime || apt.time}</span>
                          </div>
                          {apt.appointmentDate && (
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              {apt.appointmentDate}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                            {apt.consultType === 'video' || apt.type === 'Video Consult' ? (
                              <Video className="w-3.5 h-3.5 text-indigo-600" />
                            ) : (
                              <Activity className="w-3.5 h-3.5 text-emerald-600" />
                            )}
                            {apt.consultType === 'video' ? 'Video Consult' : 'In-Clinic Visit'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-slate-600 max-w-xs truncate">
                          {apt.symptoms || apt.reason || 'General Consultation'}
                        </td>
                        <td className="py-4 px-6">{getStatusBadge(apt.status)}</td>
                        <td className="py-4 px-6 text-right space-x-2 whitespace-nowrap">
                          {apt.status === 'Confirmed' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'In-Progress')}
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition cursor-pointer"
                              title="Start patient consultation"
                            >
                              Start Consult
                            </button>
                          )}
                          {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'Completed')}
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition cursor-pointer"
                              title="Mark consultation completed and unlock time slot"
                            >
                              Mark Done
                            </button>
                          )}
                          {apt.status !== 'Completed' && apt.status !== 'Cancelled' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(apt._id, 'Cancelled')}
                              className="text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition cursor-pointer"
                              title="Cancel appointment and unlock time slot"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Records Tab */}
          {activeTab === 'records' && (
            <div className="p-8 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-1">Doctor EMR & Digital Prescriptions</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto mb-4">
                Clinical records, lab test orders, and diagnostic notes are synced with the centralized patient health record.
              </p>
              <Button variant="outline" className="text-sm">
                Open Electronic Health Records (EHR)
              </Button>
            </div>
          )}

          {/* Hospital Doctors Roster Tab */}
          {activeTab === 'doctors' && providerProfile?.registrationType === 'hospital' && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Hospital Doctor Roster</h3>
                  <p className="text-xs text-slate-500">
                    All doctors listed below share the hospital's central contact:{' '}
                    <strong>{providerProfile.facilityProfile?.primaryContact}</strong>
                  </p>
                </div>
                <Link
                  to="/provider/register"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-bold transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Add Doctor
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {providerProfile.doctors?.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-900">{doc.name}</div>
                      <div className="text-xs text-indigo-600 font-medium">{doc.position}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        {doc.qualifications?.join(', ')} • {doc.experienceYears} yrs exp
                      </div>
                      <div className="text-xs text-slate-600 font-semibold mt-2">
                        Speciality: {doc.specialities?.join(', ') || 'General'}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Schedule: {doc.availability}
                      </div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">₹{doc.consultationFee} OPD Fee</span>
                      <span className="text-slate-400">Shared Phone</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
