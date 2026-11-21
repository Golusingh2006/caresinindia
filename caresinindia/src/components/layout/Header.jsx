import { Building2, ChevronDown, Menu, User, X, Calendar, FileCheck, Stethoscope } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import logo from '../../assets/logo.svg';
import Button from '../common/Button';
import Container from '../common/Container';
import SpecialistMegaMenu from '../../pages/specialist/SpecialistMegaMenu';
import { useAuth } from '../../context/AuthContext';

const patientNavLinks = [
  { label: 'Home', path: '/' },
  { label: 'Find a Doctor', path: '/doctors' },
  { label: 'Hospitals', path: '/hospitals' },
  { label: 'Specialities', path: '/specialities', hasDropdown: true },
  { label: 'Patient Blogs', path: '/blog' },
];

const doctorNavLinks = [
  { label: 'Dashboard', path: '/doctor/dashboard' },
  { label: 'My Patients & Schedule', path: '/doctor/dashboard' },
  { label: 'Provider Profile', path: '/provider/profile' },
];

function Header() {
  const { user, isAuthenticated, role, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSpecialtyMegaMenuOpen, setIsSpecialtyMegaMenuOpen] = useState(false);
  const megaMenuRef = useRef(null);
  const location = useLocation();

  const isDoctorRole = isAuthenticated && (role === 'doctor' || role === 'doctor/hospital');
  const activeNavLinks = isDoctorRole ? doctorNavLinks : patientNavLinks;

  // Close mega menu on route change
  useEffect(() => {
    setIsSpecialtyMegaMenuOpen(false);
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Click outside to close mega menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(event.target)) {
        setIsSpecialtyMegaMenuOpen(false);
      }
    };
    if (isSpecialtyMegaMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSpecialtyMegaMenuOpen]);

  const getNavLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors flex items-center gap-1 ${
      isActive ? 'text-blue-600' : 'text-slate-700 hover:text-blue-600'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link
            to={isDoctorRole ? "/doctor/dashboard" : "/"}
            className="flex items-center"
          >
            <img src={logo} alt="Care in India Logo" className="h-10 w-auto object-contain" />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-7 md:flex relative" ref={megaMenuRef}>
            {activeNavLinks.map((link) => {
              if (link.hasDropdown && !isDoctorRole) {
                return (
                  <div
                    key={link.path}
                    className="relative py-4"
                    onMouseEnter={() => setIsSpecialtyMegaMenuOpen(true)}
                  >
                    <NavLink
                      to={link.path}
                      className={getNavLinkClass}
                    >
                      <span>{link.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isSpecialtyMegaMenuOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
                        }`}
                      />
                    </NavLink>

                    {/* 4-Column Mega Menu Dropdown */}
                    {isSpecialtyMegaMenuOpen && (
                      <div
                        className="absolute left-1/2 -translate-x-1/2 top-14 z-50 pt-2"
                        onMouseLeave={() => setIsSpecialtyMegaMenuOpen(false)}
                      >
                        <SpecialistMegaMenu onClose={() => setIsSpecialtyMegaMenuOpen(false)} />
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={link.path + link.label}
                  to={link.path}
                  className={getNavLinkClass}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-4 md:flex">
            {isAuthenticated ? (
              <>
                {isDoctorRole ? (
                  <>
                    <Link
                      to="/provider/profile"
                      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition-colors hover:text-indigo-600"
                    >
                      <Stethoscope size={18} className="text-indigo-600" />
                      <span>{user?.name?.split(' ')[0] || 'Doctor'}</span>
                      <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-100 text-indigo-700">
                        {role}
                      </span>
                    </Link>

                    <Link
                      to="/provider/register"
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                    >
                      Provider Setup
                    </Link>

                    <button
                      type="button"
                      onClick={logout}
                      className="text-sm font-semibold text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/profile"
                      className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 transition-colors hover:text-blue-600"
                    >
                      <User size={18} />
                      <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
                      {role && (
                        <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-100 text-indigo-700">
                          {role}
                        </span>
                      )}
                    </Link>

                    <Link
                      to="/my-appointments"
                      className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
                    >
                      My Bookings
                    </Link>

                    <Link
                      to="/my-reports"
                      className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors"
                    >
                      Reports
                    </Link>

                    <button
                      type="button"
                      onClick={logout}
                      className="text-sm font-semibold text-red-600 hover:text-red-700 cursor-pointer transition-colors"
                    >
                      Logout
                    </button>
                  </>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </>
            )}

            {isDoctorRole ? (
              <Link to="/doctor/dashboard">
                <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20">
                  Doctor Dashboard
                </Button>
              </Link>
            ) : (
              <Link to="/book-appointment">
                <Button>Book Appointment</Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
            onClick={() => setIsMenuOpen((previous) => !previous)}
            aria-label="Toggle navigation menu"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="border-t border-slate-200 py-4 md:hidden animate-fadeIn">
            <nav className="flex flex-col gap-3">
              {activeNavLinks.map((link) => (
                <NavLink
                  key={link.path + link.label}
                  to={link.path}
                  className={getNavLinkClass}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </NavLink>
              ))}

              <div className="border-t border-slate-100 pt-3 flex flex-col gap-3">
                {isAuthenticated ? (
                  <>
                    {isDoctorRole ? (
                      <>
                        <div className="px-1 text-xs text-slate-500 font-medium">
                          Doctor Portal: <strong>{user?.name}</strong> ({role})
                        </div>
                        <Link
                          to="/doctor/dashboard"
                          className="flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Stethoscope size={18} />
                          Doctor Dashboard
                        </Link>
                        <Link
                          to="/provider/profile"
                          className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-indigo-600"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Building2 size={18} />
                          Provider Profile Setup
                        </Link>
                        <button
                          type="button"
                          className="text-left text-sm font-semibold text-red-600 hover:text-red-700 py-1 cursor-pointer"
                          onClick={() => {
                            logout();
                            setIsMenuOpen(false);
                          }}
                        >
                          Logout
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="px-1 text-xs text-slate-500 font-medium">
                          Signed in as <strong>{user?.name}</strong> ({role})
                        </div>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <User size={18} />
                          Profile
                        </Link>
                        <Link
                          to="/my-appointments"
                          className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <Calendar size={18} />
                          My Bookings
                        </Link>
                        <Link
                          to="/my-reports"
                          className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600"
                          onClick={() => setIsMenuOpen(false)}
                        >
                          <FileCheck size={18} />
                          Medical Reports
                        </Link>
                        <button
                          type="button"
                          className="text-left text-sm font-semibold text-red-600 hover:text-red-700 py-1 cursor-pointer"
                          onClick={() => {
                            logout();
                            setIsMenuOpen(false);
                          }}
                        >
                          Logout
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="text-sm font-semibold text-slate-700 hover:text-blue-600"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Sign Up
                    </Link>
                  </>
                )}

                {isDoctorRole ? (
                  <Link
                    to="/doctor/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                      Doctor Dashboard
                    </Button>
                  </Link>
                ) : (
                  <Link
                    to="/book-appointment"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Button className="w-full">Book Appointment</Button>
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </Container>
    </header>
  );
}

export default Header;
