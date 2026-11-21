import { Route, Routes } from 'react-router-dom';

import MainLayout from '../components/layout/MainLayout';
import DoctorList from '../pages/doctor/DoctorList';
import DoctorProfile from '../pages/doctor/DoctorProfile';
import DoctorDashboard from '../pages/doctor/DoctorDashboard';
import ProviderRegister from '../pages/provider/ProviderRegister';
import Blog from '../pages/home/Blog';
import HomePage from '../pages/home/HomePage';
import PetientReview from '../pages/home/PetientReview';
import ProfilePage from '../pages/home/ProfilePage';
import HospitalDetail from '../pages/hospitals/HospitalDetail';
import HospitalList from '../pages/hospitals/HospitalList';
import SpecialistDetail from '../pages/specialist/SpecialistDetail';
import SpecialistList from '../pages/specialist/SpecialistList';
import Login from '../../register/Login';
import Register from '../../register/Register';
import ProtectedRoute from '../components/auth/ProtectedRoute';

function PlaceholderPage({ title }) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-7xl items-center px-4">
      <h1 className="text-4xl font-bold text-slate-900">{title}</h1>
    </section>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* ======================================================== */}
      {/* PUBLIC ROUTES (Accessible to unauthenticated visitors)   */}
      {/* ======================================================== */}
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      <Route
        path="/login"
        element={
          <MainLayout>
            <Login />
          </MainLayout>
        }
      />

      <Route
        path="/register"
        element={
          <MainLayout>
            <Register />
          </MainLayout>
        }
      />

      {/* ======================================================== */}
      {/* PROTECTED ROUTES (Authorized logged-in users only)       */}
      {/* ======================================================== */}

      {/* Patient Profile & Account */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Patient Bookings & Appointments Routes */}
      <Route
        path="/bookings"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <ProfilePage defaultTab="appointments" />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-appointments"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <ProfilePage defaultTab="appointments" />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Patient Medical Reports & Consultation Slips */}
      <Route
        path="/reports"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <ProfilePage defaultTab="reports" />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/my-reports"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <ProfilePage defaultTab="reports" />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Doctor Directory & Booking Flow (Patient Only) */}
      <Route
        path="/doctors"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <DoctorList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <DoctorList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctors/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <DoctorProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <DoctorProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/book-appointment"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <DoctorList isBookingMode={true} />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Hospital Network Routes (Patient Only) */}
      <Route
        path="/hospitals"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <HospitalList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hospital"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <HospitalList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hospitals/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <HospitalDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hospital/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <HospitalDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Medical Specialities Routes (Patient Only) */}
      <Route
        path="/specialities"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <SpecialistList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/specialist"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <SpecialistList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/specialists"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <SpecialistList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/specialities/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <SpecialistDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/specialist/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <SpecialistDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Blogs & Patient Stories (Patient Only) */}
      <Route
        path="/blog"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <Blog />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient-review"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <PetientReview />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/patient-review/:id"
        element={
          <ProtectedRoute allowedRoles={['patient', 'user', 'admin']}>
            <MainLayout>
              <PetientReview />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* ======================================================== */}
      {/* DOCTOR & PROVIDER ROUTES (Role Restricted)               */}
      {/* ======================================================== */}
      <Route
        path="/doctor/dashboard"
        element={
          <ProtectedRoute allowedRoles={['doctor', 'doctor/hospital', 'admin']}>
            <MainLayout>
              <DoctorDashboard />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/register"
        element={
          <ProtectedRoute allowedRoles={['doctor', 'doctor/hospital', 'admin']}>
            <MainLayout>
              <ProviderRegister />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/provider/profile"
        element={
          <ProtectedRoute allowedRoles={['doctor', 'doctor/hospital', 'admin']}>
            <MainLayout>
              <ProviderRegister />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Wildcard 404 */}
      <Route
        path="*"
        element={
          <MainLayout>
            <PlaceholderPage title="404 - Page Not Found" />
          </MainLayout>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
