import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Lock, Shield, Building2, Mail, Wallet, Check, Eye, EyeOff, ArrowLeft, BadgeCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { changePassword } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import CopyButton from '../components/CopyButton';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'info' | 'security'>('info');
  const [loading, setLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      const { data } = await changePassword(pwForm);
      if (data.success) {
        toast.success('Password changed successfully!');
        setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        toast.error(data.message || 'Failed to change password');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const roleColor = {
    Individual: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
    Company: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
    Admin: 'bg-red-500/15 text-red-300 border-red-500/25',
  }[user.role] ?? 'bg-slate-700 text-slate-300';

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">

        {/* Back */}
        <button onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-200 mb-8 text-sm transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </button>

        {/* Profile header card */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 mb-6 animate-fade-up">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-cyan-400 to-violet-500 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl font-black text-white shadow-xl shadow-cyan-500/20 shrink-0">
              {user.fullName?.[0]?.toUpperCase() ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-white mb-1 truncate">{user.fullName}</h1>
              <p className="text-slate-400 text-sm mb-3 truncate">{user.email}</p>
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border font-semibold ${roleColor}`}>
                  {user.role === 'Company' ? <Building2 className="w-3 h-3" /> : <User className="w-3 h-3" />}
                  {user.role}
                </span>
                {user.isKYCVerified && (
                  <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full bg-green-500/15 text-green-300 border border-green-500/25 font-semibold">
                    <BadgeCheck className="w-3 h-3" /> KYC Verified
                  </span>
                )}
                <span className="text-slate-600 text-xs">
                  Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="glass-card rounded-xl p-1 flex gap-1 mb-6 animate-fade-up delay-100" style={{ opacity: 0 }}>
          {([
            { key: 'info', label: 'Profile Info', icon: <User className="w-4 h-4" /> },
            { key: 'security', label: 'Security', icon: <Lock className="w-4 h-4" /> },
          ] as const).map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                tab === t.key
                  ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/20 text-white border border-cyan-500/25 shadow-sm'
                  : 'text-slate-500 hover:text-slate-300'
              }`}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'info' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 animate-fade-up delay-200" style={{ opacity: 0 }}>
            <h2 className="font-bold text-white mb-6 flex items-center gap-2">
              <User className="w-4 h-4 text-cyan-400" /> Account Information
            </h2>
            <div className="space-y-5">
              <InfoField icon={<User className="w-4 h-4 text-slate-400" />} label="Full Name" value={user.fullName} />
              <InfoField icon={<Mail className="w-4 h-4 text-slate-400" />} label="Email Address" value={user.email} copyable />
              {user.organization && (
                <InfoField icon={<Building2 className="w-4 h-4 text-slate-400" />} label="Organization" value={user.organization} />
              )}
              {user.walletAddress ? (
                <InfoField icon={<Wallet className="w-4 h-4 text-cyan-400" />} label="Ethereum Wallet" value={user.walletAddress} mono copyable />
              ) : (
                <div className="flex items-start gap-3 p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                  <Wallet className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-amber-300 mb-0.5">No Wallet Connected</div>
                    <div className="text-xs text-slate-500">Add an Ethereum wallet address to enable direct blockchain interactions</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3 p-4 bg-slate-900/50 border border-slate-800 rounded-xl">
                <Shield className="w-4 h-4 text-violet-400 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs text-slate-500 mb-1">Account ID</div>
                  <div className="text-xs font-mono text-slate-400 break-all">{user.id}</div>
                </div>
                <CopyButton text={user.id} className="ml-auto shrink-0" />
              </div>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="glass-card rounded-3xl p-6 sm:p-8 animate-fade-up delay-200" style={{ opacity: 0 }}>
            <h2 className="font-bold text-white mb-2 flex items-center gap-2">
              <Lock className="w-4 h-4 text-violet-400" /> Change Password
            </h2>
            <p className="text-slate-500 text-sm mb-6">Use a strong password with letters, numbers & symbols.</p>

            <form onSubmit={handleChangePassword} className="space-y-5">
              <PwField label="Current Password" value={pwForm.currentPassword}
                show={showCurrent} onToggle={() => setShowCurrent(v => !v)}
                onChange={v => setPwForm(f => ({ ...f, currentPassword: v }))}
                placeholder="Your current password" />

              <div className="border-t border-slate-800 pt-5">
                <PwField label="New Password" value={pwForm.newPassword}
                  show={showNew} onToggle={() => setShowNew(v => !v)}
                  onChange={v => setPwForm(f => ({ ...f, newPassword: v }))}
                  placeholder="At least 8 characters" />

                {/* Password strength indicator */}
                {pwForm.newPassword && (
                  <PasswordStrength password={pwForm.newPassword} />
                )}
              </div>

              <PwField label="Confirm New Password" value={pwForm.confirmPassword}
                show={showConfirm} onToggle={() => setShowConfirm(v => !v)}
                onChange={v => setPwForm(f => ({ ...f, confirmPassword: v }))}
                placeholder="Repeat new password"
                error={pwForm.confirmPassword && pwForm.newPassword !== pwForm.confirmPassword ? 'Passwords do not match' : undefined} />

              <button type="submit" disabled={loading || !pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword}
                className="w-full btn-primary py-3.5 rounded-xl font-bold text-white disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/15">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="relative z-10">Changing Password...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Update Password</span>
                  </>
                )}
              </button>
            </form>

            {/* Security info */}
            <div className="mt-6 p-4 bg-slate-900/40 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-500 flex items-start gap-2">
                <Shield className="w-3 h-3 text-cyan-500/60 mt-0.5 shrink-0" />
                Passwords are hashed with bcrypt and never stored in plaintext. Your blockchain keys are separate from your account credentials.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function InfoField({ icon, label, value, copyable = false, mono = false }: {
  icon: React.ReactNode; label: string; value: string; copyable?: boolean; mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 p-4 bg-slate-900/40 rounded-xl border border-slate-800/60">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-slate-500 mb-0.5">{label}</div>
        <div className={`text-slate-100 text-sm break-all ${mono ? 'font-mono text-xs' : ''}`}>{value}</div>
      </div>
      {copyable && <CopyButton text={value} className="shrink-0 mt-0.5" />}
    </div>
  );
}

function PwField({ label, value, show, onToggle, onChange, placeholder, error }: {
  label: string; value: string; show: boolean; onToggle: () => void;
  onChange: (v: string) => void; placeholder: string; error?: string;
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-2">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          className={`w-full bg-slate-900/80 border text-white rounded-xl px-4 py-3.5 pr-12 text-sm placeholder-slate-600 input-glow transition-all hover:border-slate-600 ${
            error ? 'border-red-500/50' : 'border-slate-700'
          }`}
          placeholder={placeholder}
        />
        <button type="button" onClick={onToggle}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const checks = [
    { label: '8+ chars', ok: password.length >= 8 },
    { label: 'Uppercase', ok: /[A-Z]/.test(password) },
    { label: 'Number', ok: /\d/.test(password) },
    { label: 'Symbol', ok: /[!@#$%^&*]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-green-500'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1.5">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < score ? colors[score - 1] : 'bg-slate-800'}`} />
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {checks.map(c => (
            <span key={c.label} className={`text-xs flex items-center gap-1 ${c.ok ? 'text-green-400' : 'text-slate-600'}`}>
              <Check className="w-2.5 h-2.5" />{c.label}
            </span>
          ))}
        </div>
        <span className={`text-xs font-semibold ${colors[score - 1]?.replace('bg-', 'text-') ?? 'text-slate-500'}`}>
          {score > 0 ? labels[score - 1] : ''}
        </span>
      </div>
    </div>
  );
}
