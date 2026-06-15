import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, ChevronRight, LogOut, LayoutDashboard, FileText, Upload, Users, UserCircle, Bell, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { logout as apiLogout } from '../api/auth';
import { getPendingRequests } from '../api/access';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Fetch pending access request count for badge
  useEffect(() => {
    if (!isAuthenticated) return;
    getPendingRequests()
      .then(r => setPendingCount((r.data.data ?? []).filter(x => x.status === 'Pending').length))
      .catch(() => {});
  }, [isAuthenticated, location.pathname]);

  const handleLogout = async () => {
    try { await apiLogout(); } catch {}
    logout();
    navigate('/');
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const isActive = (path: string) =>
    location.pathname === path || (path !== '/' && location.pathname.startsWith(path));

  const navLinks = isAuthenticated ? [
    { to: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" />, label: 'Dashboard' },
    { to: '/dashboard/documents', icon: <FileText className="w-4 h-4" />, label: 'Documents' },
    { to: '/dashboard/upload', icon: <Upload className="w-4 h-4" />, label: 'Upload' },
    { to: '/dashboard/access', icon: <Users className="w-4 h-4" />, label: 'Access', badge: pendingCount },
  ] : [
    { to: '/verify', icon: null, label: 'Verify Document', badge: 0 },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled || menuOpen ? 'glass border-b border-slate-800/80 shadow-2xl shadow-black/30' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0" onClick={() => setMenuOpen(false)}>
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50 group-hover:scale-105 transition-all duration-200">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-lg gradient-text tracking-tight">SecureChain</span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`relative flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive(link.to)
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25 shadow-sm shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                }`}>
                {link.icon}
                {link.label}
                {(link.badge ?? 0) > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30">
                    {link.badge! > 9 ? '9+' : link.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Desktop right side */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            {isAuthenticated ? (
              <>
                {/* Notification bell */}
                {pendingCount > 0 && (
                  <Link to="/dashboard/access"
                    className="relative p-2 rounded-xl text-slate-400 hover:text-amber-400 hover:bg-amber-500/10 transition-all duration-200">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full animate-ping-slow" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full" />
                  </Link>
                )}

                {/* Profile dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(v => !v)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all duration-200 ${
                      profileOpen
                        ? 'bg-slate-800 border-cyan-500/30'
                        : 'bg-slate-800/70 border-slate-700/50 hover:border-slate-600'
                    }`}>
                    <div className="w-6 h-6 bg-gradient-to-br from-cyan-400 to-violet-500 rounded-full flex items-center justify-center text-xs font-black text-white shrink-0">
                      {user?.fullName?.[0]?.toUpperCase() ?? 'U'}
                    </div>
                    <span className="text-slate-200 text-sm font-medium max-w-[7rem] truncate">
                      {user?.fullName ?? user?.email?.split('@')[0]}
                    </span>
                    {user?.role && (
                      <span className="text-[10px] bg-cyan-500/20 text-cyan-300 px-1.5 py-0.5 rounded-full border border-cyan-500/20 font-semibold hidden lg:inline">
                        {user.role}
                      </span>
                    )}
                    <ChevronRight className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${profileOpen ? 'rotate-90' : ''}`} />
                  </button>

                  {/* Dropdown menu */}
                  {profileOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 glass border border-slate-700/60 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden animate-fade-up z-50">
                      <div className="px-4 py-3 border-b border-slate-800/60">
                        <p className="text-white font-semibold text-sm truncate">{user?.fullName}</p>
                        <p className="text-slate-500 text-xs truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/dashboard/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors">
                          <UserCircle className="w-4 h-4 text-cyan-400" />
                          Profile & Settings
                        </Link>
                        <Link to="/dashboard/access"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors">
                          <Users className="w-4 h-4 text-violet-400" />
                          <span>Access Management</span>
                          {pendingCount > 0 && (
                            <span className="ml-auto bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                              {pendingCount}
                            </span>
                          )}
                        </Link>
                      </div>
                      <div className="border-t border-slate-800/60 py-1">
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-400 hover:text-slate-100 text-sm px-4 py-2 rounded-xl hover:bg-slate-800/60 transition-all duration-200">
                  Sign In
                </Link>
                <Link to="/register"
                  className="btn-primary px-5 py-2 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5 shadow-lg shadow-cyan-500/20">
                  <span>Get Started</span>
                  <ChevronRight className="w-4 h-4 relative z-10" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile: notification + toggle */}
          <div className="md:hidden flex items-center gap-1">
            {isAuthenticated && pendingCount > 0 && (
              <Link to="/dashboard/access" className="relative p-2 rounded-xl text-amber-400">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-400 rounded-full" />
              </Link>
            )}
            <button
              onClick={() => setMenuOpen(v => !v)}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all duration-200">
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-4 pb-4 pt-2 border-t border-slate-800/50 animate-fade-up">
          {isAuthenticated && (
            <div className="flex items-center gap-3 p-3 mb-3 bg-slate-800/40 rounded-xl border border-slate-700/40">
              <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-violet-500 rounded-full flex items-center justify-center text-sm font-black text-white shrink-0">
                {user?.fullName?.[0]?.toUpperCase() ?? 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-semibold truncate">{user?.fullName}</p>
                <p className="text-slate-500 text-xs truncate">{user?.email}</p>
              </div>
              <Link to="/dashboard/profile" onClick={() => setMenuOpen(false)}
                className="p-1.5 text-slate-500 hover:text-cyan-400 transition-colors">
                <Settings className="w-4 h-4" />
              </Link>
            </div>
          )}

          <div className="space-y-1 mb-3">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className={`relative flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  isActive(link.to) ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}>
                {link.icon}
                {link.label}
                {(link.badge ?? 0) > 0 && (
                  <span className="ml-auto bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full">
                    {link.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 flex gap-2">
            {isAuthenticated ? (
              <button onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm text-red-400 border border-red-500/20 hover:bg-red-500/10 transition-all">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2.5 rounded-xl text-sm text-slate-200 border border-slate-700 hover:bg-slate-800/60 transition-all">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)}
                  className="flex-1 btn-primary text-center py-2.5 rounded-xl text-sm font-semibold text-white">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
