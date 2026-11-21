import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  Stethoscope,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Phone,
  Mail,
  MapPin,
  Award,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Info,
} from 'lucide-react';
import Container from '../../components/common/Container';
import Button from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const POPULAR_SPECIALITIES = [
  'Cardiac Sciences',
  'Oncology',
  'Orthopaedics',
  'Neurology',
  'Gastroenterology and Hepatobiliary Sciences',
  'Nephrology',
  'General Surgery',
  'Urology',
  'Pulmonology',
  'Obstetrics and Gynaecology',
  'Paediatrics',
  'Dermatology',
  'ENT',
  'Internal Medicine',
  'Critical Care',
  'Emergency and Trauma',
  'Organ Transplant',
  'Dental Science',
];

const ACCREDITATION_OPTIONS = [
  'NABH',
  'NABL Certified Lab',
  'JCI (Joint Commission International)',
  'ISO 9001:2015',
  'AACI Accredited',
  'CAP Certified',
];

export default function ProviderRegister() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Step 1: Registration Type Selection ('doctor' or 'hospital')
  const [registrationType, setRegistrationType] = useState('doctor');

  // Form State: Individual Doctor Profile
  const [doctorProfile, setDoctorProfile] = useState({
    name: user?.name || '',
    position: 'Senior Consultant',
    qualifications: 'MBBS, MS',
    experienceYears: 10,
    specialities: ['General Surgery'],
    consultationFee: 1000,
    languages: 'English, Hindi',
    about: '',
    availability: 'Mon - Sat (09:00 AM - 05:00 PM)',
    profileImage: '',
  });

  // Form State: Facility Profile (Used for Clinic in 'doctor', and Hospital in 'hospital')
  const [facilityProfile, setFacilityProfile] = useState({
    facilityName: '',
    shortName: '',
    hospitalGroup: '',
    address: '',
    city: '',
    state: '',
    timings: 'Mon - Sat (09:00 AM - 07:00 PM)',
    primaryContact: user?.contact || '',
    secondaryContact: '',
    tertiaryContact: '',
    emergencyNumber: '',
    ambulancePhone: '',
    email: user?.email || '',
    bedsCount: '150+ Beds',
    icuBeds: '30+ ICU Beds',
    operationTheatres: '4 Modular OTs',
    accreditations: ['NABH'],
    specialities: ['Cardiac Sciences', 'General Surgery'],
    about: '',
    bannerImage: '',
  });

  // Form State: Hospital Doctors Array (Used when registrationType === 'hospital')
  const [hospitalDoctors, setHospitalDoctors] = useState([
    {
      name: '',
      position: 'Senior Consultant',
      qualifications: 'MBBS, MD',
      experienceYears: 8,
      specialities: 'General Medicine',
      consultationFee: 800,
      availability: 'Mon - Fri (10:00 AM - 04:00 PM)',
      about: '',
    },
  ]);

  // Load existing profile if already saved
  useEffect(() => {
    let isMounted = true;
    const fetchExistingProfile = async () => {
      try {
        const response = await api.get('/provider/me');
        if (response.data?.success && response.data?.profile) {
          const prof = response.data.profile;
          if (isMounted) {
            setIsEditing(true);
            setRegistrationType(prof.registrationType || 'doctor');

            if (prof.facilityProfile) {
              setFacilityProfile((prev) => ({
                ...prev,
                ...prof.facilityProfile,
                primaryContact: prof.facilityProfile.primaryContact || user?.contact || '',
                accreditations: prof.facilityProfile.accreditations || [],
                specialities: prof.facilityProfile.specialities || [],
              }));
            }

            if (prof.doctorProfile) {
              setDoctorProfile((prev) => ({
                ...prev,
                ...prof.doctorProfile,
                qualifications: Array.isArray(prof.doctorProfile.qualifications)
                  ? prof.doctorProfile.qualifications.join(', ')
                  : prof.doctorProfile.qualifications || '',
                languages: Array.isArray(prof.doctorProfile.languages)
                  ? prof.doctorProfile.languages.join(', ')
                  : prof.doctorProfile.languages || 'English, Hindi',
                specialities: prof.doctorProfile.specialities || ['General Surgery'],
              }));
            }

            if (Array.isArray(prof.doctors) && prof.doctors.length > 0) {
              setHospitalDoctors(
                prof.doctors.map((doc) => ({
                  name: doc.name || '',
                  position: doc.position || 'Consultant',
                  qualifications: Array.isArray(doc.qualifications)
                    ? doc.qualifications.join(', ')
                    : doc.qualifications || '',
                  experienceYears: doc.experienceYears || 0,
                  specialities: Array.isArray(doc.specialities)
                    ? doc.specialities.join(', ')
                    : doc.specialities || '',
                  consultationFee: doc.consultationFee || 0,
                  availability: doc.availability || 'Mon - Sat (10:00 AM - 05:00 PM)',
                  about: doc.about || '',
                }))
              );
            }
          }
        }
      } catch (err) {
        console.warn('No existing profile or error loading profile:', err.message);
      } finally {
        if (isMounted) setInitialLoading(false);
      }
    };

    fetchExistingProfile();
    return () => {
      isMounted = false;
    };
  }, [user]);

  // Handlers for Doctor Profile
  const handleDoctorProfileChange = (field, value) => {
    setDoctorProfile((prev) => ({ ...prev, [field]: value }));
  };

  const toggleDoctorSpeciality = (spec) => {
    setDoctorProfile((prev) => {
      const exists = prev.specialities.includes(spec);
      const updated = exists
        ? prev.specialities.filter((s) => s !== spec)
        : [...prev.specialities, spec];
      return { ...prev, specialities: updated };
    });
  };

  // Handlers for Facility Profile
  const handleFacilityChange = (field, value) => {
    setFacilityProfile((prev) => ({ ...prev, [field]: value }));
  };

  const toggleHospitalSpeciality = (spec) => {
    setFacilityProfile((prev) => {
      const exists = prev.specialities.includes(spec);
      const updated = exists
        ? prev.specialities.filter((s) => s !== spec)
        : [...prev.specialities, spec];
      return { ...prev, specialities: updated };
    });
  };

  const toggleAccreditation = (acc) => {
    setFacilityProfile((prev) => {
      const exists = prev.accreditations.includes(acc);
      const updated = exists
        ? prev.accreditations.filter((a) => a !== acc)
        : [...prev.accreditations, acc];
      return { ...prev, accreditations: updated };
    });
  };

  // Handlers for Hospital Doctors Array
  const handleAddDoctor = () => {
    setHospitalDoctors((prev) => [
      ...prev,
      {
        name: '',
        position: 'Consultant',
        qualifications: 'MBBS, MD',
        experienceYears: 5,
        specialities: '',
        consultationFee: 700,
        availability: 'Mon - Sat (10:00 AM - 04:00 PM)',
        about: '',
      },
    ]);
  };

  const handleRemoveDoctor = (index) => {
    if (hospitalDoctors.length <= 1) {
      alert('Hospital must register at least one doctor profile.');
      return;
    }
    setHospitalDoctors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleHospitalDoctorChange = (index, field, value) => {
    setHospitalDoctors((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    // Validations
    if (!facilityProfile.facilityName?.trim()) {
      setErrorMessage(
        registrationType === 'doctor'
          ? 'Please enter your Clinic Name.'
          : 'Please enter the Hospital / Clinic Name.'
      );
      return;
    }

    if (!facilityProfile.address?.trim() || !facilityProfile.city?.trim()) {
      setErrorMessage('Please enter the full Address and City.');
      return;
    }

    if (!facilityProfile.primaryContact?.trim()) {
      setErrorMessage('Please provide the Primary Contact Number.');
      return;
    }

    if (registrationType === 'doctor') {
      if (!doctorProfile.name?.trim()) {
        setErrorMessage("Please enter Doctor's Full Name.");
        return;
      }
      if (doctorProfile.specialities.length === 0) {
        setErrorMessage('Please select at least one doctor speciality.');
        return;
      }
    } else {
      // Hospital validations
      if (facilityProfile.specialities.length === 0) {
        setErrorMessage('Please select at least one hospital speciality.');
        return;
      }
      for (let i = 0; i < hospitalDoctors.length; i++) {
        if (!hospitalDoctors[i].name?.trim()) {
          setErrorMessage(`Please enter the name for Doctor #${i + 1}.`);
          return;
        }
      }
    }

    setLoading(true);

    try {
      const payload = {
        registrationType,
        facilityProfile,
        doctorProfile: registrationType === 'doctor' ? doctorProfile : null,
        doctors: registrationType === 'hospital' ? hospitalDoctors : [],
      };

      const response = await api.post('/provider', payload);

      if (response.data?.success) {
        setSuccessMessage(
          response.data.message || 'Provider profile connected successfully!'
        );
        setTimeout(() => {
          navigate('/doctor/dashboard');
        }, 1500);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Failed to save provider profile. Please try again.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-semibold text-slate-600">Loading profile data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-10">
      <Container>
        <div className="max-w-4xl mx-auto">
          {/* Header Banner */}
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 mb-3">
              <ShieldCheck className="w-4 h-4" />
              Verified Healthcare Provider Onboarding
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
              {isEditing ? 'Update Healthcare Provider Profile' : 'Healthcare Provider Registration'}
            </h1>
            <p className="text-slate-600 max-w-2xl mx-auto mt-2 text-sm md:text-base">
              Connect your clinical credentials, facility infrastructure, and specialties to Care in India's centralized patient network.
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-3 shadow-sm">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
              <span className="font-medium">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3 shadow-sm">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-600" />
              <span className="font-medium">{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Registration Type Selection */}
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                1. What would you like to register as?
              </h2>
              <p className="text-xs text-slate-500 mb-5">
                Select your practice type to configure the profile structure
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Individual Doctor Card */}
                <button
                  type="button"
                  onClick={() => setRegistrationType('doctor')}
                  className={`p-5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between ${
                    registrationType === 'doctor'
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-600/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        registrationType === 'doctor'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Stethoscope className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        registrationType === 'doctor'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Solo Practice
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Individual Doctor</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Personal professional profile + your clinic details and direct OPD consultation timings.
                    </p>
                  </div>
                </button>

                {/* Hospital / Clinic Card */}
                <button
                  type="button"
                  onClick={() => setRegistrationType('hospital')}
                  className={`p-5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between ${
                    registrationType === 'hospital'
                      ? 'border-indigo-600 bg-indigo-50/50 shadow-md ring-2 ring-indigo-600/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        registrationType === 'hospital'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      <Building2 className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        registrationType === 'hospital'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Hospital / Clinic
                    </span>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Hospital / Multi-Speciality</h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Facility details, beds, accreditations + multiple doctor profiles sharing facility contact info.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* ============================================================== */}
            {/* INDIVIDUAL DOCTOR SECTION                                      */}
            {/* ============================================================== */}
            {registrationType === 'doctor' && (
              <>
                {/* Doctor Personal & Professional Profile */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      2. Doctor Professional Information
                    </h2>
                    <p className="text-xs text-slate-500">
                      Credentials, qualifications and clinical experience
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Doctor Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={doctorProfile.name}
                        onChange={(e) => handleDoctorProfileChange('name', e.target.value)}
                        placeholder="e.g. Dr. Arvind Kumar"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Designation / Position
                      </label>
                      <input
                        type="text"
                        value={doctorProfile.position}
                        onChange={(e) => handleDoctorProfileChange('position', e.target.value)}
                        placeholder="e.g. Chairman & Chief Robotic Surgeon"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Qualifications & Degrees (Comma Separated)
                      </label>
                      <input
                        type="text"
                        value={doctorProfile.qualifications}
                        onChange={(e) => handleDoctorProfileChange('qualifications', e.target.value)}
                        placeholder="e.g. MBBS (AIIMS), MS (Surgery), FACS (USA)"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                          Experience (Years)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={doctorProfile.experienceYears}
                          onChange={(e) =>
                            handleDoctorProfileChange('experienceYears', e.target.value)
                          }
                          placeholder="e.g. 15"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                          Consultation Fee (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={doctorProfile.consultationFee}
                          onChange={(e) =>
                            handleDoctorProfileChange('consultationFee', e.target.value)
                          }
                          placeholder="e.g. 1200"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Languages Spoken (Comma Separated)
                      </label>
                      <input
                        type="text"
                        value={doctorProfile.languages}
                        onChange={(e) => handleDoctorProfileChange('languages', e.target.value)}
                        placeholder="e.g. English, Hindi, Punjabi"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Consultation Timings
                      </label>
                      <input
                        type="text"
                        value={doctorProfile.availability}
                        onChange={(e) =>
                          handleDoctorProfileChange('availability', e.target.value)
                        }
                        placeholder="e.g. Mon - Sat (09:00 AM - 05:00 PM)"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>
                  </div>

                  {/* Doctor Specialities Pill Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Clinical Specialities * (Click to Select / Unselect)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SPECIALITIES.map((spec) => {
                        const isSelected = doctorProfile.specialities.includes(spec);
                        return (
                          <button
                            key={spec}
                            type="button"
                            onClick={() => toggleDoctorSpeciality(spec)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected && '✓ '}
                            {spec}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* About Doctor */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                      Doctor Biography & Achievements
                    </label>
                    <textarea
                      rows="3"
                      value={doctorProfile.about}
                      onChange={(e) => handleDoctorProfileChange('about', e.target.value)}
                      placeholder="Share a brief introduction, surgical milestones, and clinical areas of interest..."
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                    ></textarea>
                  </div>
                </div>

                {/* Doctor Clinic Details & Contact Information */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      3. Clinic Location & Contact Details
                    </h2>
                    <p className="text-xs text-slate-500">
                      Physical clinic address, timings, and primary & secondary contact numbers
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Clinic / Practice Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.facilityName}
                        onChange={(e) => handleFacilityChange('facilityName', e.target.value)}
                        placeholder="e.g. Apex Heart & Chest Clinic"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Clinic Timings
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.timings}
                        onChange={(e) => handleFacilityChange('timings', e.target.value)}
                        placeholder="e.g. Mon - Sat (09:00 AM - 07:00 PM)"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Complete Clinic Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.address}
                        onChange={(e) => handleFacilityChange('address', e.target.value)}
                        placeholder="e.g. Plot 14, Ring Road, Defence Colony"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.city}
                        onChange={(e) => handleFacilityChange('city', e.target.value)}
                        placeholder="e.g. New Delhi"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        State
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.state}
                        onChange={(e) => handleFacilityChange('state', e.target.value)}
                        placeholder="e.g. Delhi NCR"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>
                  </div>

                  {/* Clinic Contact Numbers (1 Primary, 2 Optional) */}
                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="text-sm font-bold text-slate-800 mb-1">
                      Clinic Contact Numbers
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">
                      One primary required helpline and up to two optional phone numbers
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                          Primary Contact (Required) *
                        </label>
                        <input
                          type="tel"
                          required
                          value={facilityProfile.primaryContact}
                          onChange={(e) => handleFacilityChange('primaryContact', e.target.value)}
                          placeholder="+91 98765 43210"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                          Secondary Contact (Optional)
                        </label>
                        <input
                          type="tel"
                          value={facilityProfile.secondaryContact}
                          onChange={(e) => handleFacilityChange('secondaryContact', e.target.value)}
                          placeholder="+91 11 2692 5858"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                          Tertiary Contact (Optional)
                        </label>
                        <input
                          type="tel"
                          value={facilityProfile.tertiaryContact}
                          onChange={(e) => handleFacilityChange('tertiaryContact', e.target.value)}
                          placeholder="+91 98111 22233"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ============================================================== */}
            {/* HOSPITAL / CLINIC SECTION                                      */}
            {/* ============================================================== */}
            {registrationType === 'hospital' && (
              <>
                {/* Hospital Information & Infrastructure */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      2. Hospital Information & Facility Details
                    </h2>
                    <p className="text-xs text-slate-500">
                      Institution credentials, infrastructure, beds, and accreditations
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Hospital Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.facilityName}
                        onChange={(e) => handleFacilityChange('facilityName', e.target.value)}
                        placeholder="e.g. Fortis Memorial Research Institute"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Short Name / Code
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.shortName}
                        onChange={(e) => handleFacilityChange('shortName', e.target.value)}
                        placeholder="e.g. FMRI Gurugram"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Hospital Group / Network
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.hospitalGroup}
                        onChange={(e) => handleFacilityChange('hospitalGroup', e.target.value)}
                        placeholder="e.g. Fortis Healthcare / Apollo Hospitals"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        OPD & Hospital Timings
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.timings}
                        onChange={(e) => handleFacilityChange('timings', e.target.value)}
                        placeholder="e.g. 24/7 Emergency | OPD: 08:30 AM - 07:30 PM"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Hospital Full Address *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.address}
                        onChange={(e) => handleFacilityChange('address', e.target.value)}
                        placeholder="e.g. Sector 44, Opposite HUDA City Centre, Gurugram"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={facilityProfile.city}
                        onChange={(e) => handleFacilityChange('city', e.target.value)}
                        placeholder="e.g. Gurugram"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        State
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.state}
                        onChange={(e) => handleFacilityChange('state', e.target.value)}
                        placeholder="e.g. Haryana"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    {/* Infrastructure details */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Total In-Patient Beds
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.bedsCount}
                        onChange={(e) => handleFacilityChange('bedsCount', e.target.value)}
                        placeholder="e.g. 350+ Beds"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Dedicated ICU Beds
                      </label>
                      <input
                        type="text"
                        value={facilityProfile.icuBeds}
                        onChange={(e) => handleFacilityChange('icuBeds', e.target.value)}
                        placeholder="e.g. 60+ Dedicated ICU Beds"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>
                  </div>

                  {/* Accreditations Selector */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Hospital Accreditations & Certifications
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {ACCREDITATION_OPTIONS.map((acc) => {
                        const isSelected = facilityProfile.accreditations.includes(acc);
                        return (
                          <button
                            key={acc}
                            type="button"
                            onClick={() => toggleAccreditation(acc)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected && '✓ '}
                            {acc}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hospital Specialities */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2">
                      Hospital Departments & Specialities *
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_SPECIALITIES.map((spec) => {
                        const isSelected = facilityProfile.specialities.includes(spec);
                        return (
                          <button
                            key={spec}
                            type="button"
                            onClick={() => toggleHospitalSpeciality(spec)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                              isSelected
                                ? 'bg-indigo-600 text-white shadow-sm'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected && '✓ '}
                            {spec}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Hospital Centralized Contact Information */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      3. Hospital Central Contact & Emergency Hotlines
                    </h2>
                    <p className="text-xs text-slate-500">
                      All doctors registered under this facility will utilize these numbers
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Central Helpline Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={facilityProfile.primaryContact}
                        onChange={(e) => handleFacilityChange('primaryContact', e.target.value)}
                        placeholder="+91 11 4277 6222"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        24/7 Emergency Helpline
                      </label>
                      <input
                        type="tel"
                        value={facilityProfile.emergencyNumber}
                        onChange={(e) => handleFacilityChange('emergencyNumber', e.target.value)}
                        placeholder="+91 11 4277 6200"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                        Ambulance Dispatch Helpline
                      </label>
                      <input
                        type="tel"
                        value={facilityProfile.ambulancePhone}
                        onChange={(e) => handleFacilityChange('ambulancePhone', e.target.value)}
                        placeholder="105010"
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
                      />
                    </div>
                  </div>
                </div>

                {/* Multiple Doctors under Hospital */}
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">
                        4. Hospital Doctor Roster
                      </h2>
                      <p className="text-xs text-slate-500">
                        Add doctors and specialists practicing at this facility
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddDoctor}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer self-start md:self-auto"
                    >
                      <Plus className="w-4 h-4" />
                      Add Another Doctor
                    </button>
                  </div>

                  {/* Informational Callout regarding Shared Contact Info */}
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-amber-900 text-xs leading-relaxed">
                    <Info className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
                    <div>
                      <strong>Important Notice:</strong> Individual doctor contact details will not be collected separately. Every doctor registered under this hospital will automatically utilize the hospital's central helpline (<strong>{facilityProfile.primaryContact || 'Facility Phone'}</strong>) for all patient inquiries and bookings.
                    </div>
                  </div>

                  {/* Doctor Cards List */}
                  <div className="space-y-4">
                    {hospitalDoctors.map((doc, index) => (
                      <div
                        key={index}
                        className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 relative space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                          <span className="text-xs font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                            Doctor #{index + 1}
                          </span>

                          {hospitalDoctors.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveDoctor(index)}
                              className="text-red-500 hover:text-red-700 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Doctor Name *
                            </label>
                            <input
                              type="text"
                              required
                              value={doc.name}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'name', e.target.value)
                              }
                              placeholder="e.g. Dr. Priya Sharma"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Position / Title
                            </label>
                            <input
                              type="text"
                              value={doc.position}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'position', e.target.value)
                              }
                              placeholder="e.g. Director & Chief Joint Surgeon"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Qualifications
                            </label>
                            <input
                              type="text"
                              value={doc.qualifications}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'qualifications', e.target.value)
                              }
                              placeholder="e.g. MBBS, MS (Ortho), MCh"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Primary Speciality
                            </label>
                            <input
                              type="text"
                              value={doc.specialities}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'specialities', e.target.value)
                              }
                              placeholder="e.g. Orthopaedics & Joint Replacement"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Experience (Years)
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={doc.experienceYears}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'experienceYears', e.target.value)
                              }
                              placeholder="e.g. 18"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              Consultation Fee (₹)
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={doc.consultationFee}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'consultationFee', e.target.value)
                              }
                              placeholder="e.g. 1500"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>

                          <div className="md:col-span-3">
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                              OPD Availability Schedule
                            </label>
                            <input
                              type="text"
                              value={doc.availability}
                              onChange={(e) =>
                                handleHospitalDoctorChange(index, 'availability', e.target.value)
                              }
                              placeholder="e.g. Mon, Wed, Fri (10:00 AM - 02:00 PM)"
                              className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Submission Section */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <div className="text-xs text-slate-500 text-center sm:text-left">
                By submitting this form, you verify that you represent this medical practice and that all credentials provided are accurate.
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer flex-shrink-0"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Connecting Profile...</span>
                  </>
                ) : (
                  <>
                    <span>{isEditing ? 'Save Profile Changes' : 'Connect & Publish Profile'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Container>
    </div>
  );
}
