import {
  ArrowRight,
  ChevronRight,
  Heart,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import Container from '../../components/common/Container';
import Loader from '../../components/common/Loader';
import { useDoctors, useSpecialities } from '../../services/dataService';
import BookingModal from '../doctor/BookingModal';
import DoctorCard from '../doctor/DoctorCard';
import SpecialistIcon from '../specialist/SpecialistIcon';

const HomeDoctorsAndSpecialities = () => {
  const { isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { doctors, loading: loadingDoctors } = useDoctors();
  const { specialities, loading: loadingSpecialties } = useSpecialities();

  const [bookingDoctor, setBookingDoctor] = useState(null);

  const handleBook = (doctor) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }
    const userRole = (role || '').toLowerCase();
    if (userRole !== 'patient' && userRole !== 'user') {
      alert('Appointment booking is only allowed for patient accounts. Please log in with a patient account to book.');
      return;
    }
    setBookingDoctor(doctor);
  };

  const isLoading = (loadingDoctors && doctors.length === 0) || (loadingSpecialties && specialities.length === 0);

  if (isLoading) {
    return (
      <section className="py-16 bg-white border-b border-slate-100">
        <Container>
          <Loader
            text="Loading verified doctors & specialties..."
            subtext="Fetching live clinical data from MongoDB Atlas database..."
            size="md"
          />
        </Container>
      </section>
    );
  }

  // Pick top 8 specialties for quick showcase
  const featuredSpecialties = specialities.slice(0, 8);
  // Pick top 4 doctors for quick showcase
  const featuredDoctors = doctors.slice(0, 4);

  return (
    <div className="w-full bg-white divide-y divide-slate-100">
      {/* 1. CLINICAL SPECIALTIES SHOWCASE */}
      <section className="py-14 sm:py-18 bg-gradient-to-b from-white to-slate-50/50">
        <Container>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1 text-xs font-bold text-blue-700 border border-blue-100 mb-2.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>42 Centers of Excellence</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Explore Clinical Specialties
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Advanced treatments across cardiology, oncology, organ transplants, neurology, and orthopedics with world-leading success rates.
              </p>
            </div>

            <Link
              to="/specialities"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-600 transition-all shrink-0"
            >
              <span>View All 42 Specialties</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Specialties 8-Card Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {featuredSpecialties.map((item) => (
              <Link
                key={item.id}
                to={`/specialities/${item.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <div>
                  {/* Icon & Doctors count */}
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105"
                      style={{ backgroundColor: item.bgColor, color: item.color }}
                    >
                      <SpecialistIcon iconName={item.iconName} className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                      {item.doctorsCount} Docs
                    </span>
                  </div>

                  {/* Title & Short Description */}
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {item.shortDescription}
                  </p>
                </div>

                {/* Footer with Success Rate & Arrow */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-emerald-600">
                    {item.successRate} Success
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-blue-600 group-hover:translate-x-1 transition-transform">
                    <span>Explore</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* 2. TOP VERIFIED DOCTORS SHOWCASE */}
      <section className="py-14 sm:py-18 bg-slate-50/60">
        <Container>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700 border border-emerald-100 mb-2.5">
                <Stethoscope className="h-3.5 w-3.5 text-emerald-600" />
                <span>Verified Medical Experts</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
                Consult Leading Doctors
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Book in-person appointments or instant video consultations with India's most celebrated chairpersons, professors, and surgeons.
              </p>
            </div>

            <Link
              to="/doctors"
              className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700 transition-all shrink-0"
            >
              <span>View All Doctors</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Top Doctors Grid (2x2) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {featuredDoctors.map((doc) => (
              <DoctorCard
                key={doc.id || doc._id}
                doctor={doc}
                onBook={handleBook}
              />
            ))}
          </div>
        </Container>
      </section>

      {/* Modals */}
      <BookingModal
        doctor={bookingDoctor}
        isOpen={Boolean(bookingDoctor)}
        onClose={() => setBookingDoctor(null)}
      />
    </div>
  );
};

export default HomeDoctorsAndSpecialities;
