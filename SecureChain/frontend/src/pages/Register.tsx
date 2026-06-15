import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, User, Building2, ArrowRight, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { register as apiRegister } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', phoneNumber: '',
    role: 1, organization: '', walletAddress: '',
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, organization: form.organization || undefined, walletAddress: form.walletAddress || undefined };
      const { data } = await apiRegister(payload);
      if (data.success && data.data?.accessToken && data.data?.user) {
        login(data.data.accessToken, data.data.user);
        toast.success('Account created! Welcome to SecureChain.');
        navigate('/dashboard');
      } else {
        toast.error(data.message || 'Registration failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden bg-grid pt-20">
      {/* Background orbs */}
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '2s' }} />

      <div className="w-full max-w-lg relative animate-fade-up">
        {/* Card */}
        <div className="gradient-border rounded-3xl">
          <div className="bg-slate-950/90 backdrop-blur-xl rounded-3xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 border border-violet-500/30 mb-4 shadow-lg shadow-violet-500/10">
                <Sparkles className="w-8 h-8 text-violet-400" />
              </div>
              <h1 className="text-3xl font-black text-white mb-1">Create Account</h1>
              <p className="text-slate-400">Join SecureChain — free forever, no credit card</p>
            </div>

            <form onSubmit={handle} className="space-y-5">
              {/* Account Type */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Account Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { v: 1, l: 'Individual', icon: <User className="w-4 h-4" />, desc: 'Personal use' },
                    { v: 2, l: 'Company', icon: <Building2 className="w-4 h-4" />, desc: 'Enterprise' },
                  ].map(({ v, l, icon, desc }) => (
                    <button key={v} type="button"
                      onClick={() => set('role', v)}
                      className={`flex flex-col items-center gap-1 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                        form.role === v
                          ? 'bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border-cyan-500/40 text-white shadow-lg shadow-cyan-500/10'
                          : 'border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                      }`}>
                      <span className={form.role === v ? 'text-cyan-400' : ''}>{icon}</span>
                      <span>{l}</span>
                      <span className={`text-xs font-normal ${form.role === v ? 'text-slate-300' : 'text-slate-600'}`}>{desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Full Name</label>
                  <input required value={form.fullName} onChange={e => set('fullName', e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                    placeholder="Rahul Kumar" />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input type="email" required value={form.email} onChange={e => set('email', e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                    placeholder="you@example.com" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Phone</label>
                  <input required value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                    placeholder="9876543210" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                  <input type="password" required value={form.password} onChange={e => set('password', e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                    placeholder="Min 8 chars" />
                </div>

                {form.role === 2 && (
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-slate-300 mb-2">Organization</label>
                    <input value={form.organization} onChange={e => set('organization', e.target.value)}
                      className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                      placeholder="Acme Corp" />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Wallet Address <span className="text-slate-600 font-normal">(optional)</span>
                  </label>
                  <input value={form.walletAddress} onChange={e => set('walletAddress', e.target.value)}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 font-mono hover:border-slate-600"
                    placeholder="0x..." />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full btn-primary py-4 rounded-xl font-bold text-white text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl shadow-violet-500/20">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="relative z-10">Creating account...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Create Account</span>
                    <ArrowRight className="w-4 h-4 relative z-10" />
                  </>
                )}
              </button>
            </form>

            <div className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-600">
              <Shield className="w-3 h-3 text-cyan-500/50" />
              <span>Blockchain secured • Zero-knowledge • GDPR compliant</span>
            </div>
          </div>
        </div>

        <p className="text-center text-slate-500 mt-6 text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
