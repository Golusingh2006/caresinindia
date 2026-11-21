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
      <Route
        path="/"
        element={
          <MainLayout>
            <HomePage />
          </MainLayout>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ProfilePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Role-protected route for Doctors */}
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

      {/* Role-protected provider registration / profile onboarding */}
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

      <Route
        path="/blog"
        element={
          <MainLayout>
            <Blog />
          </MainLayout>
        }
      />

      <Route
        path="/patient-review"
        element={
          <MainLayout>
            <PetientReview />
          </MainLayout>
        }
      />

      <Route
        path="/patient-review/:id"
        element={
          <MainLayout>
            <PetientReview />
          </MainLayout>
        }
      />

      <Route
        path="/doctors"
        element={
          <MainLayout>
            <DoctorList />
          </MainLayout>
        }
      />

      <Route
        path="/doctor"
        element={
          <MainLayout>
            <DoctorList />
          </MainLayout>
        }
      />

      <Route
        path="/doctors/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <DoctorProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/doctor/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <DoctorProfile />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hospitals"
        element={
          <MainLayout>
            <HospitalList />
          </MainLayout>
        }
      />

      <Route
        path="/hospitals/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <HospitalDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/hospital/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <HospitalDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      {/* Specialist & Specialities Routes */}
      <Route 
        path="/specialities"
        element={
          <MainLayout>
            <SpecialistList />
          </MainLayout>
        }
      />

      <Route 
        path="/specialist"
        element={
          <ProtectedRoute>
            <MainLayout>
              <SpecialistList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route 
        path="/specialists"
        element={
          <ProtectedRoute>
            <MainLayout>
              <SpecialistList />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route 
        path="/specialities/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <SpecialistDetail />
            </MainLayout>
          </ProtectedRoute>
        }
      />

      <Route 
        path="/specialist/:id"
        element={
          <ProtectedRoute>
            <MainLayout>
              <SpecialistDetail />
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

      <Route
        path="/login"
        element={
          <MainLayout>
            <Login/>
          </MainLayout>
        }
      />

      <Route
        path="/register"
        element={
          <MainLayout>
            <Register/>
          </MainLayout>
        }
      />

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