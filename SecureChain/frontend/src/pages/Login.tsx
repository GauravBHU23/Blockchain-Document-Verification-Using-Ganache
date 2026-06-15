import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, ArrowRight, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { login as apiLogin } from '../api/auth';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await apiLogin(form);
      if (data.success && data.data?.accessToken && data.data?.user) {
        login(data.data.accessToken, data.data.user);
        toast.success('Welcome back!');
        navigate('/dashboard');
      } else {
        toast.error(data.message || 'Login failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-grid pt-16">
      {/* Background orbs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '1.5s' }} />

      <div className="w-full max-w-md relative animate-fade-up">
        {/* Card */}
        <div className="gradient-border rounded-3xl">
          <div className="bg-slate-950/90 backdrop-blur-xl rounded-3xl p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 mb-4 shadow-lg shadow-cyan-500/10">
                <Shield className="w-8 h-8 text-cyan-400" />
              </div>
              <h1 className="text-3xl font-black text-white mb-1">Welcome back</h1>
              <p className="text-slate-400">Sign in to your SecureChain account</p>
            </div>

            <form onSubmit={handle} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email address</label>
                <input
                  type="email" required
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                  placeholder="you@example.com"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'} required
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 pr-12 text-sm placeholder-slate-500 input-glow transition-all duration-200 hover:border-slate-600"
                    placeholder="••••••••"
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" disabled={loading}
                className="w-full btn-primary py-4 rounded-xl font-bold text-white text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20 mt-2">
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="relative z-10">Signing in...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 relative z-10" />
                    <span className="relative z-10">Sign In</span>
                    <ArrowRight className="w-4 h-4 relative z-10" />
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <div className="relative flex justify-center text-xs text-slate-500 bg-slate-950/90 px-3 w-fit mx-auto">
                secured by blockchain
              </div>
            </div>

            {/* Security badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-600">
              <Shield className="w-3 h-3 text-cyan-500/50" />
              <span>JWT + Ethereum • End-to-end encrypted</span>
            </div>
          </div>
        </div>

        <p className="text-center text-slate-500 mt-6 text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
