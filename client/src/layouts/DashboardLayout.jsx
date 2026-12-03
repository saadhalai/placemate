import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  X
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { SERVER_ORIGIN, getErrorMessage } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Jobs & Internships', to: '/opportunities', icon: BriefcaseBusiness },
  { label: 'My Profile', to: '/profile', icon: UserCircle2 }
];

const PAGE_TITLES = {
  '/dashboard': 'Student Dashboard',
  '/opportunities': 'Jobs & Internships',
  '/profile': 'My Placement Profile'
};

export function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pageTitle = PAGE_TITLES[location.pathname] || 'Placement Pro';
  const completionPct = user?.profileCompletion?.percentage ?? 0;

  const initials = (user?.name || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const avatarSrc = user?.profilePicture
    ? user.profilePicture.startsWith('http')
      ? user.profilePicture
      : `${SERVER_ORIGIN}${user.profilePicture}`
    : '';

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      toast.success('You have been logged out safely.');
      navigate('/signin', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Failed to log out.'));
    } finally {
      setLoggingOut(false);
      setLogoutDialogOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 bg-navy-900 text-white border-r border-navy-800 transition-all duration-200 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-navy-800">
          <NavLink to="/dashboard" className="flex items-center gap-3 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-royal-600 flex items-center justify-center shrink-0 shadow-sm">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight text-white truncate">Placement Pro</p>
                <p className="text-[11px] font-medium text-sky-300 truncate">PlacMate Portal</p>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800 transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={sidebarCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-royal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-navy-800">
          <button
            type="button"
            onClick={() => setLogoutDialogOpen(true)}
            title={sidebarCollapsed ? 'Logout' : undefined}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-navy-950/60 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="w-72 h-full bg-navy-900 text-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="h-16 flex items-center justify-between px-4 border-b border-navy-800">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-royal-600 flex items-center justify-center">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Placement Pro</p>
                  <p className="text-[11px] font-medium text-sky-300">PlacMate Portal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-navy-800"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-5 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-royal-600 text-white'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-3 border-t border-navy-800">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setLogoutDialogOpen(true);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium text-slate-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-xl text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-navy-900 truncate">{pageTitle}</h1>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <NavLink
              to="/profile"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-xs font-semibold text-navy-900 hover:bg-sky-100 transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              Profile {completionPct}%
            </NavLink>

            <NavLink
              to="/profile"
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-slate-100 transition-colors"
            >
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={user?.name}
                  className="h-9 w-9 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
              )}
              <div className="hidden md:block text-left leading-tight">
                <p className="text-sm font-semibold text-slate-900 max-w-[140px] truncate">
                  {user?.name}
                </p>
                <p className="text-[11px] text-slate-500">
                  {user?.course || 'MCA'} • Sem {user?.semester || 1}
                </p>
              </div>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <ConfirmDialog
        isOpen={logoutDialogOpen}
        title="Sign Out of Placement Pro"
        message="Are you sure you want to log out of your PlacMate account?"
        confirmLabel="Yes, Logout"
        variant="primary"
        isLoading={loggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setLogoutDialogOpen(false)}
      />
    </div>
  );
}
