import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import { Menu, X, User, Settings, LogOut, FileText, Calendar, Search, LayoutDashboard, Bell } from 'lucide-react';
import logoImg from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const isActive = (path) => {
    if (path === '/' && location.pathname !== '/') return false;
    return location.pathname.startsWith(path);
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'officer') return '/officer/dashboard';
    return '/dashboard';
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur transition-all">
      <div className="flex w-full items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <Link to={getDashboardPath()} className="flex min-w-0 items-center gap-2.5 select-none">
          <img
            src={logoImg}
            alt="Passport Sathi Logo"
            className="h-10 w-10 rounded-md object-contain shrink-0"
          />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-bold tracking-tight text-foreground">
              Passport Sathi
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              Passport Automation System
            </span>
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
          {!user && (
            <>
              <Link
                to="/"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  location.pathname === '/'
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Home
              </Link>
              <Link
                to="/about"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive('/about')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                About
              </Link>
              <Link
                to="/how-it-works"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive('/how-it-works')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                How It Works
              </Link>
              <Link
                to="/track"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive('/track')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Track Application
              </Link>
              <Link
                to="/faq"
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  isActive('/faq')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Help / FAQ
              </Link>
            </>
          )}

          {user && user.role === 'applicant' && (
            <>
              <Link
                to="/dashboard"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/dashboard')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <LayoutDashboard className="size-4" /> Dashboard
              </Link>
              <Link
                to="/application/new"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/application/new')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <FileText className="size-4" /> Apply
              </Link>
              <Link
                to="/documents"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/documents')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Documents
              </Link>
              <Link
                to="/appointments"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/appointments')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Calendar className="size-4" /> Appointments
              </Link>
              <Link
                to="/track"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/track')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Search className="size-4" /> Track
              </Link>
            </>
          )}

          {user && user.role === 'officer' && (
            <>
              <Link
                to="/officer/dashboard"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/officer/dashboard')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <LayoutDashboard className="size-4" /> Dashboard
              </Link>
              <Link
                to="/officer/applications"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/officer/applications')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <FileText className="size-4" /> Applications
              </Link>
              <Link
                to="/officer/appointments"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/officer/appointments')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <Calendar className="size-4" /> Appointments
              </Link>
            </>
          )}

          {user && user.role === 'admin' && (
            <>
              <Link
                to="/admin/dashboard"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/admin/dashboard')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                <LayoutDashboard className="size-4" /> Dashboard
              </Link>
              <Link
                to="/admin/users"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/admin/users')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Users
              </Link>
              <Link
                to="/admin/officers"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/admin/officers')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Officers
              </Link>
              <Link
                to="/admin/applications"
                className={`rounded-md px-3 py-1.5 text-sm font-medium flex items-center gap-1.5 transition-colors ${
                  isActive('/admin/applications')
                    ? 'bg-muted text-foreground font-semibold'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}
              >
                Applications
              </Link>
            </>
          )}
        </nav>

        {/* Right CTA / User Profile */}
        <div className="flex shrink-0 items-center gap-2">
          {!user ? (
            <>
              <Link
                to="/login"
                className="hidden sm:inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors h-9"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors h-9"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <NotificationBell />

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-md border border-input bg-card px-2.5 py-1.5 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors shadow-sm"
                  aria-label="User menu"
                >
                  <span className="grid size-6 place-items-center rounded-full bg-navy text-navy-foreground text-xs font-bold">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </span>
                  <span className="hidden sm:inline-block max-w-[120px] truncate text-xs">
                    {user.name}
                  </span>
                </button>

                {userDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-card p-1.5 shadow-elevated z-50 animate-in fade-in zoom-in-95"
                    onClick={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-border">
                      <p className="text-xs font-bold text-foreground truncate">{user.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                      <span className="mt-1 inline-block rounded-full bg-info-soft px-2 py-0.5 text-[10px] font-semibold text-info uppercase">
                        {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-foreground hover:bg-accent transition-colors"
                      >
                        <User className="size-3.5 text-muted-foreground" /> Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-foreground hover:bg-accent transition-colors"
                      >
                        <Settings className="size-3.5 text-muted-foreground" /> Settings
                      </Link>
                      <Link
                        to="/notifications"
                        className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-foreground hover:bg-accent transition-colors"
                      >
                        <Bell className="size-3.5 text-muted-foreground" /> Notifications
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-border">
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-xs text-destructive hover:bg-destructive-soft transition-colors"
                      >
                        <LogOut className="size-3.5" /> Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-input bg-background text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground md:hidden"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="border-b border-border bg-card px-4 py-4 md:hidden animate-in slide-in-from-top-2">
          <nav className="flex flex-col space-y-2">
            {!user ? (
              <>
                <Link
                  to="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Home
                </Link>
                <Link
                  to="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  About
                </Link>
                <Link
                  to="/how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  How It Works
                </Link>
                <Link
                  to="/track"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Track Application
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Help / FAQ
                </Link>
                <div className="pt-2 border-t border-border flex flex-col gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center rounded-md border border-input py-2 text-sm font-medium"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center rounded-md bg-primary text-primary-foreground py-2 text-sm font-medium"
                  >
                    Register
                  </Link>
                </div>
              </>
            ) : (
              <>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  Dashboard
                </Link>
                {user.role === 'applicant' && (
                  <>
                    <Link
                      to="/application/new"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Apply for Passport
                    </Link>
                    <Link
                      to="/documents"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      My Documents
                    </Link>
                    <Link
                      to="/appointments"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Appointments
                    </Link>
                    <Link
                      to="/track"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Track Status
                    </Link>
                  </>
                )}
                {user.role === 'officer' && (
                  <>
                    <Link
                      to="/officer/applications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Applications Queue
                    </Link>
                    <Link
                      to="/officer/appointments"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Appointments
                    </Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/admin/users"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Users
                    </Link>
                    <Link
                      to="/admin/officers"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Officers
                    </Link>
                    <Link
                      to="/admin/applications"
                      onClick={() => setMobileMenuOpen(false)}
                      className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                    >
                      Applications
                    </Link>
                  </>
                )}
                <div className="pt-2 border-t border-border flex flex-col gap-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    Settings
                  </Link>
                  <Link
                    to="/notifications"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md px-3 py-2 text-sm font-medium hover:bg-muted"
                  >
                    Notifications
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-left rounded-md px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive-soft"
                  >
                    Log Out
                  </button>
                </div>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
