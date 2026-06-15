import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload, Shield, Clock, CheckCircle, AlertTriangle, ArrowRight, TrendingUp, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMyDocuments } from '../api/documents';
import { getPendingRequests, getMyRequests } from '../api/access';
import type { Document, AccessPermission } from '../api/types';

export default function Dashboard() {
  const { user } = useAuth();
  const [docs, setDocs] = useState<Document[]>([]);
  const [pending, setPending] = useState<AccessPermission[]>([]);
  const [myReqs, setMyReqs] = useState<AccessPermission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getMyDocuments().then(r => setDocs(r.data.data || [])),
      getPendingRequests().then(r => setPending(r.data.data || [])),
      getMyRequests().then(r => setMyReqs(r.data.data || [])),
    ]).finally(() => setLoading(false));
  }, []);

  const stats = [
    {
      label: 'Total Documents', value: docs.length, icon: <FileText className="w-5 h-5" />,
      color: 'text-cyan-400', bg: 'from-cyan-500/15 to-cyan-600/5', border: 'border-cyan-500/20',
      glow: 'shadow-cyan-500/10', sub: 'All time',
    },
    {
      label: 'Verified On-chain', value: docs.filter(d => d.blockchainTxHash).length, icon: <CheckCircle className="w-5 h-5" />,
      color: 'text-green-400', bg: 'from-green-500/15 to-green-600/5', border: 'border-green-500/20',
      glow: 'shadow-green-500/10', sub: 'Ethereum anchored',
    },
    {
      label: 'Pending Requests', value: pending.length, icon: <Clock className="w-5 h-5" />,
      color: 'text-amber-400', bg: 'from-amber-500/15 to-amber-600/5', border: 'border-amber-500/20',
      glow: 'shadow-amber-500/10', sub: 'Awaiting action',
    },
    {
      label: 'Access Requests', value: myReqs.length, icon: <Shield className="w-5 h-5" />,
      color: 'text-violet-400', bg: 'from-violet-500/15 to-violet-600/5', border: 'border-violet-500/20',
      glow: 'shadow-violet-500/10', sub: 'Sent by you',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-10 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-violet-500 rounded-xl flex items-center justify-center font-black text-white text-lg shadow-lg shadow-cyan-500/20">
              {firstName[0].toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">
                Welcome back, <span className="gradient-text">{firstName}</span>
              </h1>
              <p className="text-slate-500 text-sm">Your blockchain identity dashboard • {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            </div>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {stats.map((s, i) => (
            <div key={s.label}
              className={`glass-card rounded-xl sm:rounded-2xl p-3.5 sm:p-5 bg-gradient-to-br ${s.bg} border ${s.border} shadow-lg ${s.glow} animate-fade-up hover:scale-105 transition-transform duration-200`}
              style={{ opacity: 0, animationDelay: `${i * 0.08}s` }}>
              <div className={`${s.color} mb-2 sm:mb-4 opacity-80`}>{s.icon}</div>
              <div className={`text-3xl sm:text-4xl font-black ${s.color} mb-0.5 sm:mb-1`}>{s.value}</div>
              <div className="text-slate-200 text-xs sm:text-sm font-medium leading-tight">{s.label}</div>
              <div className="text-slate-600 text-xs mt-0.5 hidden sm:flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />{s.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-3 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <Link to="/dashboard/upload"
            className="group relative glass-card rounded-2xl p-6 flex items-center gap-4 overflow-hidden hover:scale-[1.02] transition-all duration-200 animate-fade-up delay-300"
            style={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-13 h-13 w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/50 transition-shadow shrink-0">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-white">Upload Document</div>
              <div className="text-cyan-400/70 text-sm">Hash + Blockchain anchor</div>
            </div>
            <ArrowRight className="w-4 h-4 text-cyan-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
          </Link>

          <Link to="/dashboard/access"
            className="group relative glass-card rounded-2xl p-6 flex items-center gap-4 overflow-hidden hover:scale-[1.02] transition-all duration-200 animate-fade-up delay-400"
            style={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30 shrink-0">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-white">Manage Access</div>
              <div className="text-violet-400/70 text-sm">
                {pending.length > 0 ? <span className="text-amber-400">{pending.length} pending</span> : 'No pending requests'}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-violet-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
          </Link>

          <Link to="/verify"
            className="group relative glass-card rounded-2xl p-6 flex items-center gap-4 overflow-hidden hover:scale-[1.02] transition-all duration-200 animate-fade-up delay-500"
            style={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/30 shrink-0">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="font-bold text-white">Verify Document</div>
              <div className="text-green-400/70 text-sm">Public blockchain verification</div>
            </div>
            <ArrowRight className="w-4 h-4 text-green-500 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
          </Link>
        </div>

        {/* Recent documents */}
        <div className="glass-card rounded-2xl overflow-hidden animate-fade-up delay-600" style={{ opacity: 0 }}>
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800/60">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h2 className="font-bold text-white">Recent Documents</h2>
            </div>
            <Link to="/dashboard/documents" className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {docs.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="w-16 h-16 bg-slate-800/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-300 font-semibold mb-1">No documents yet</p>
              <p className="text-slate-500 text-sm mb-5">Upload your first document to get blockchain verification</p>
              <Link to="/dashboard/upload"
                className="btn-primary px-6 py-2.5 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2">
                <Upload className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Upload Document</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/40">
              {docs.slice(0, 6).map(doc => (
                <Link key={doc.id} to={`/dashboard/documents/${doc.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors group">
                  <div className="w-10 h-10 bg-cyan-500/10 border border-cyan-500/20 rounded-xl flex items-center justify-center shrink-0 group-hover:border-cyan-500/40 transition-colors">
                    <FileText className="w-5 h-5 text-cyan-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white text-sm truncate group-hover:text-cyan-300 transition-colors">{doc.title}</div>
                    <div className="text-slate-500 text-xs mt-0.5">
                      {doc.type} · {new Date(doc.createdAt).toLocaleDateString('en-IN')} · #{doc.uniqueVerificationCode}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {doc.blockchainTxHash ? (
                      <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" /> On-chain
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Pending
                      </span>
                    )}
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
