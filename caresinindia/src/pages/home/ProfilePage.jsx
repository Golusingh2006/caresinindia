import React, { useState, useEffect } from 'react';
import {
  Activity,
  Calendar,
  Clock,
  Edit3,
  FileText,
  Heart,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  Plus,
  AlertCircle,
  CheckCircle2,
  X,
  Stethoscope,
  Video,
  Hospital,
  ChevronRight,
  Printer,
  FileCheck,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../../components/common/Button';
import Container from '../../components/common/Container';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function ProfilePage({ defaultTab }) {
  const { user, updateUser } = useAuth();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialTab = defaultTab || searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);
  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  // User Profile state populated from MongoDB
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    contact: user?.contact || '',
    gender: user?.gender || '',
    dateOfBirth: user?.dateOfBirth || '',
    bloodGroup: user?.bloodGroup || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    pincode: user?.pincode || '',
    emergencyContact: user?.emergencyContact || '',
    insuranceProvider: user?.insuranceProvider || '',
    policyNumber: user?.policyNumber || '',
    role: user?.role || 'patient',
  });

  // Edit form state
  const [editForm, setEditForm] = useState({ ...profileData });

  // Real Appointments from MongoDB
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);

  // Fetch real user profile and appointments from backend on mount
  useEffect(() => {
    let isMounted = true;

    const fetchProfileAndAppointments = async () => {
      try {
        // Fetch current user details from MongoDB
        const userRes = await api.get('/me');
        if (isMounted && userRes.data?.success && userRes.data?.user) {
          const u = userRes.data.user;
          const freshData = {
            name: u.name || '',
            email: u.email || '',
            contact: u.contact || '',
            gender: u.gender || '',
            dateOfBirth: u.dateOfBirth || '',
            bloodGroup: u.bloodGroup || '',
            address: u.address || '',
            city: u.city || '',
            state: u.state || '',
            pincode: u.pincode || '',
            emergencyContact: u.emergencyContact || '',
            insuranceProvider: u.insuranceProvider || '',
            policyNumber: u.policyNumber || '',
            role: u.role || 'patient',
          };
          setProfileData(freshData);
          setEditForm(freshData);
          if (updateUser) updateUser(u);
        }
      } catch (err) {
        console.warn('Could not refresh profile from server:', err.message);
      } finally {
        if (isMounted) setLoading(false);
      }

      // Fetch patient's appointments from MongoDB
      try {
        const aptRes = await api.get('/appointments/my');
        if (isMounted && aptRes.data?.success) {
          setAppointments(aptRes.data.appointments || []);
        }
      } catch (err) {
        console.warn('Could not fetch appointments:', err.message);
      } finally {
        if (isMounted) setAppointmentsLoading(false);
      }
    };

    fetchProfileAndAppointments();
    // Live synchronization with database every 6 seconds
    const interval = setInterval(fetchProfileAndAppointments, 6000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleOpenEditModal = () => {
    setEditForm({ ...profileData });
    setSaveError('');
    setSaveSuccess('');
    setIsEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaveError('');
    setSaveSuccess('');

    if (!editForm.name.trim()) {
      setSaveError('Full Name is required');
      return;
    }
    if (!editForm.contact.trim() || !/^\d{10}$/.test(editForm.contact.trim())) {
      setSaveError('Please enter a valid 10-digit contact number');
      return;
    }

    setSaveLoading(true);

    try {
      const response = await api.put('/user/profile', editForm);
      if (response.data?.success) {
        const updated = response.data.user;
        const freshData = {
          ...profileData,
          ...updated,
        };
        setProfileData(freshData);
        if (updateUser) updateUser(updated);

        setSaveSuccess('Profile updated successfully in MongoDB!');
        setTimeout(() => {
          setIsEditModalOpen(false);
          setSaveSuccess('');
        }, 1000);
      }
    } catch (err) {
      setSaveError(
        err.response?.data?.message || err.message || 'Failed to update profile'
      );
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      const res = await api.put(`/appointments/${id}/cancel`);
      if (res.data?.success) {
        setAppointments((prev) =>
          prev.map((apt) => (apt._id === id ? { ...apt, status: 'Cancelled' } : apt))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel appointment');
    }
  };

  const upcomingCount = appointments.filter(
    (a) => a.status === 'Confirmed' || a.status === 'Scheduled'
  ).length;

  return (
    <div className="min-h-[85vh] bg-slate-50/70 py-10">
      <Container>
        {/* Profile Header Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-900 sm:h-40 relative">
            <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
          </div>

          <div className="relative px-6 pb-6 pt-0 sm:px-8">
            <div className="flex flex-col items-start gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end">
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-indigo-50 text-indigo-600 shadow-md">
                  <User className="h-14 w-14" />
                </div>

                <div className="text-center sm:text-left">
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
                      {profileData.name || 'Patient User'}
                    </h1>
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                      <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                      Verified {profileData.role === 'doctor' ? 'Doctor' : 'Patient'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Email: <span className="font-medium text-slate-700">{profileData.email}</span> • Phone: <span className="font-medium text-slate-700">{profileData.contact}</span>
                  </p>
                </div>
              </div>

              <div className="flex w-full sm:w-auto gap-3">
                <button
                  type="button"
                  onClick={handleOpenEditModal}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                  Edit Profile
                </button>

                <Link to="/book-appointment" className="flex-1 sm:flex-none">
                  <Button variant="primary" className="w-full text-xs !py-2.5">
                    Book Appointment
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl bg-slate-50/70 border border-slate-100 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span className="text-xs font-medium">Blood Group</span>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {profileData.bloodGroup || (
                    <span className="text-xs font-normal text-slate-400">Not set</span>
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/70 border border-slate-100 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Calendar className="h-4 w-4 text-blue-500" />
                  <span className="text-xs font-medium">Appointments</span>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900">
                  {upcomingCount} Upcoming
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/70 border border-slate-100 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <MapPin className="h-4 w-4 text-indigo-500" />
                  <span className="text-xs font-medium">City / State</span>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900 truncate">
                  {profileData.city ? `${profileData.city}${profileData.state ? `, ${profileData.state}` : ''}` : (
                    <span className="text-xs font-normal text-slate-400">Not set</span>
                  )}
                </p>
              </div>

              <div className="rounded-2xl bg-slate-50/70 border border-slate-100 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Activity className="h-4 w-4 text-emerald-500" />
                  <span className="text-xs font-medium">Insurance</span>
                </div>
                <p className="mt-1 text-base font-bold text-slate-900 truncate">
                  {profileData.insuranceProvider || (
                    <span className="text-xs font-normal text-slate-400">None Added</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Personal Information
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            My Bookings ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
              activeTab === 'reports'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            Medical Reports & Slips ({appointments.filter((a) => a.status !== 'Cancelled').length})
          </button>
        </div>

        {/* Tab Content: Personal Information */}
        {activeTab === 'overview' && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {/* Contact & Personal Details Card */}
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <h2 className="text-base font-bold text-slate-900">Patient Details</h2>
                <button
                  type="button"
                  onClick={handleOpenEditModal}
                  className="flex items-center gap-1 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
              </div>

              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Email Address</p>
                    <p className="font-semibold text-slate-800">{profileData.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Contact Number</p>
                    <p className="font-semibold text-slate-800">{profileData.contact}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Calendar className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Date of Birth & Gender</p>
                    <p className="font-semibold text-slate-800">
                      {profileData.dateOfBirth || 'Not specified'} • {profileData.gender || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Residential Address</p>
                    <p className="font-semibold text-slate-800">
                      {profileData.address
                        ? `${profileData.address}${profileData.city ? `, ${profileData.city}` : ''}${profileData.state ? `, ${profileData.state}` : ''}${profileData.pincode ? ` - ${profileData.pincode}` : ''}`
                        : 'No address added yet.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency & Insurance Details */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="border-b border-slate-100 pb-4 text-base font-bold text-slate-900">
                  Emergency Contact
                </h2>
                <div className="mt-4">
                  <p className="text-xs text-slate-500 font-medium">Designated Emergency Contact</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {profileData.emergencyContact || 'No emergency contact provided yet.'}
                  </p>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="border-b border-slate-100 pb-4 text-base font-bold text-slate-900">
                  Health Insurance Policy
                </h2>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Insurance Company / Provider</p>
                    <p className="font-semibold text-slate-800">
                      {profileData.insuranceProvider || 'No insurance provider linked.'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Policy / Member Number</p>
                    <p className="font-mono text-sm font-semibold text-slate-800">
                      {profileData.policyNumber || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: Appointments */}
        {activeTab === 'appointments' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm mt-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">My Appointments</h2>
                <p className="text-xs text-slate-500">Live appointments synced with your hospital schedule</p>
              </div>
              <Link to="/book-appointment">
                <Button variant="secondary" className="!py-1.5 !px-3 text-xs">
                  + Book Appointment
                </Button>
              </Link>
            </div>

            {appointmentsLoading ? (
              <div className="py-12 flex justify-center items-center">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : appointments.length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <Calendar className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">No Appointments Found</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  You haven't scheduled any appointments yet. Choose from India's leading specialists and book in under 2 minutes.
                </p>
                <Link to="/doctors">
                  <Button variant="primary" className="text-xs">
                    Find Doctors & Book
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {appointments.map((apt) => (
                  <div
                    key={apt._id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-5 transition-all hover:border-indigo-200 hover:bg-indigo-50/10 sm:flex-row sm:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{apt.doctorName}</h3>
                        <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                          {apt.doctorSpeciality}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          #{apt.bookingId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 font-medium">
                        {apt.hospitalName}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {apt.appointmentDate}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {apt.appointmentTime}
                        </span>
                        <span className="flex items-center gap-1 font-medium text-indigo-600">
                          {apt.consultType === 'video' ? (
                            <>
                              <Video className="w-3.5 h-3.5" /> Video Consult
                            </>
                          ) : (
                            <>
                              <Hospital className="w-3.5 h-3.5" /> In-Clinic Visit
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold border ${
                          apt.status === 'Cancelled'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : apt.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {apt.status}
                      </span>

                      {apt.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => setSelectedReport(apt)}
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl border border-indigo-200 text-indigo-700 bg-indigo-50/50 hover:bg-indigo-100 transition cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View Slip
                        </button>
                      )}

                      {apt.status !== 'Cancelled' && apt.status !== 'Completed' && (
                        <button
                          type="button"
                          onClick={() => handleCancelAppointment(apt._id)}
                          className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 transition cursor-pointer"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab Content: Medical Reports & Slips */}
        {activeTab === 'reports' && (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm mt-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Medical Reports & Consultation Slips</h2>
                <p className="text-xs text-slate-500">Official digital verification records from your healthcare consultations</p>
              </div>
              <Link to="/book-appointment">
                <Button variant="secondary" className="!py-1.5 !px-3 text-xs">
                  + New Consultation
                </Button>
              </Link>
            </div>

            {appointmentsLoading ? (
              <div className="py-12 flex justify-center items-center">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : appointments.filter((a) => a.status !== 'Cancelled').length === 0 ? (
              <div className="py-12 text-center">
                <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">No Medical Reports Available</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-5">
                  Reports and verified consultation slips appear here automatically when appointments are confirmed or completed.
                </p>
                <Link to="/doctors">
                  <Button variant="primary" className="text-xs">
                    Find Doctors & Schedule
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {appointments
                  .filter((a) => a.status !== 'Cancelled')
                  .map((apt) => (
                    <div
                      key={apt._id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 p-5 transition-all hover:border-indigo-300 hover:shadow-md bg-white sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Verified Report
                          </span>
                          <h3 className="font-bold text-slate-900 text-sm">{apt.doctorName}</h3>
                          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-100">
                            {apt.doctorSpeciality}
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            #{apt.bookingId}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium flex items-center gap-1.5">
                          <Hospital className="w-3.5 h-3.5 text-slate-400" />
                          {apt.hospitalName}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-slate-500 pt-0.5 flex-wrap">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            Consultation Date: <strong>{apt.appointmentDate}</strong>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-slate-400" />
                            Time: <strong>{apt.appointmentTime}</strong>
                          </span>
                          {apt.notes && (
                            <span className="text-xs text-slate-600 italic">
                              Notes: "{apt.notes}"
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedReport(apt)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition shadow-sm shadow-indigo-600/20 cursor-pointer"
                        >
                          <FileCheck className="w-4 h-4" />
                          View & Print Slip
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Official Consultation Slip & Report Modal */}
        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Care in India • Consultation Slip
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Slip ID: #{selectedReport.bookingId} • Authorized Medical Record
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Printable Slip Content */}
              <div className="rounded-2xl border border-slate-200 p-6 bg-slate-50/50 space-y-6 text-sm" id="consultation-slip">
                {/* Doctor & Hospital Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Attending Specialist</p>
                    <p className="text-base font-extrabold text-slate-900 mt-1">{selectedReport.doctorName}</p>
                    <p className="text-xs font-semibold text-indigo-600">{selectedReport.doctorSpeciality}</p>
                    <p className="text-xs text-slate-600 mt-0.5">{selectedReport.hospitalName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Patient Details</p>
                    <p className="text-base font-extrabold text-slate-900 mt-1">{profileData.name || user?.name}</p>
                    <p className="text-xs text-slate-600">Email: {profileData.email || user?.email}</p>
                    <p className="text-xs text-slate-600">Contact: {profileData.contact || 'N/A'}</p>
                    {profileData.bloodGroup && (
                      <p className="text-xs text-slate-600">Blood Group: <strong>{profileData.bloodGroup}</strong></p>
                    )}
                  </div>
                </div>

                {/* Appointment Schedule & Venue */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-bold text-slate-400">Consultation Date</p>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedReport.appointmentDate}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400">Slot / Time</p>
                    <p className="font-bold text-slate-800 mt-0.5">{selectedReport.appointmentTime}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400">Type</p>
                    <p className="font-bold text-indigo-700 mt-0.5 capitalize">{selectedReport.consultType || 'In-Clinic'}</p>
                  </div>
                </div>

                {/* Clinical Notes / Reason */}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Chief Symptoms / Reason</p>
                  <p className="mt-1.5 p-3 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs leading-relaxed font-medium">
                    {selectedReport.notes || selectedReport.symptoms || 'General clinical consultation & health screening.'}
                  </p>
                </div>

                {/* Digital Seal */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                  <div className="flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    <span>Digitally Verified & Authorized Record • Care in India</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    UID: {selectedReport._id}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save as PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    Edit Patient Profile
                  </h3>
                  <p className="text-xs text-slate-500">
                    Update personal and health details stored in your account
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {saveError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{saveError}</span>
                </div>
              )}

              {saveSuccess && (
                <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>{saveSuccess}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      name="name"
                      value={editForm.name}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Contact Phone * (10 Digits)
                    </label>
                    <input
                      type="tel"
                      required
                      name="contact"
                      maxLength={10}
                      value={editForm.contact}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Gender
                    </label>
                    <select
                      name="gender"
                      value={editForm.gender}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium bg-white"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Blood Group
                    </label>
                    <select
                      name="bloodGroup"
                      value={editForm.bloodGroup}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium bg-white"
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={editForm.dateOfBirth}
                      onChange={handleEditChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={editForm.city}
                      onChange={handleEditChange}
                      placeholder="e.g. New Delhi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Residential Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={editForm.address}
                      onChange={handleEditChange}
                      placeholder="e.g. 104, Green Valley Heights, Sector 62"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={editForm.state}
                      onChange={handleEditChange}
                      placeholder="e.g. Uttar Pradesh"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      value={editForm.pincode}
                      onChange={handleEditChange}
                      placeholder="e.g. 201309"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Emergency Contact (Name & Phone)
                    </label>
                    <input
                      type="text"
                      name="emergencyContact"
                      value={editForm.emergencyContact}
                      onChange={handleEditChange}
                      placeholder="e.g. +91 98111 22334 (Spouse - Priya Sharma)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Insurance Provider
                    </label>
                    <input
                      type="text"
                      name="insuranceProvider"
                      value={editForm.insuranceProvider}
                      onChange={handleEditChange}
                      placeholder="e.g. Star Health / Max Bupa"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Policy / Card Number
                    </label>
                    <input
                      type="text"
                      name="policyNumber"
                      value={editForm.policyNumber}
                      onChange={handleEditChange}
                      placeholder="e.g. SH-IND-2024-998877"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saveLoading}
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/20 disabled:opacity-50 cursor-pointer flex items-center gap-2"
                  >
                    {saveLoading ? 'Saving to Database...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </Container>
    </div>
  );
}
