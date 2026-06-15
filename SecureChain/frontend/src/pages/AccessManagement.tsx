import { useEffect, useState } from 'react';
import { Shield, CheckCircle, XCircle, Clock, Building2, Users, ArrowRight, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { getPendingRequests, getMyRequests, grantAccess, revokeAccess } from '../api/access';
import type { AccessPermission } from '../api/types';

export default function AccessManagement() {
  const [tab, setTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [incoming, setIncoming] = useState<AccessPermission[]>([]);
  const [outgoing, setOutgoing] = useState<AccessPermission[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      getPendingRequests().then(r => setIncoming(r.data.data || [])),
      getMyRequests().then(r => setOutgoing(r.data.data || [])),
    ]).finally(() => setLoading(false));
  }, []);

  const handleGrant = async (id: string) => {
    setActionId(id);
    try {
      await grantAccess(id);
      setIncoming(p => p.map(x => x.id === id ? { ...x, status: 'Granted' } : x));
      toast.success('Access granted and recorded on blockchain.');
    } catch {
      toast.error('Failed to grant access');
    } finally { setActionId(null); }
  };

  const handleRevoke = async (id: string) => {
    setActionId(id);
    try {
      await revokeAccess(id);
      setIncoming(p => p.map(x => x.id === id ? { ...x, status: 'Revoked' } : x));
      setOutgoing(p => p.map(x => x.id === id ? { ...x, status: 'Revoked' } : x));
      toast.success('Access revoked.');
    } catch {
      toast.error('Failed to revoke access');
    } finally { setActionId(null); }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-violet-500/30 border-t-violet-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading permissions...</p>
        </div>
      </div>
    );
  }

  const list = tab === 'incoming' ? incoming : outgoing;
  const pendingCount = incoming.filter(x => x.status === 'Pending').length;

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-pink-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Access Management</h1>
              <p className="text-slate-500 text-sm">All permissions recorded immutably on Ethereum blockchain</p>
            </div>
            {pendingCount > 0 && (
              <div className="ml-auto flex items-center gap-2 bg-amber-500/15 border border-amber-500/25 rounded-xl px-3 py-2">
                <span className="animate-ping-slow inline-flex h-2 w-2 rounded-full bg-amber-400 opacity-75" />
                <span className="text-amber-300 text-sm font-semibold">{pendingCount} pending</span>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="glass-card rounded-xl sm:rounded-2xl p-1 sm:p-1.5 mb-5 sm:mb-6 flex gap-1 sm:gap-1.5 w-full sm:w-fit animate-fade-up delay-100" style={{ opacity: 0 }}>
          {(['incoming', 'outgoing'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 sm:flex-none flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                tab === t
                  ? 'bg-gradient-to-r from-violet-500/30 to-violet-600/20 text-violet-200 border border-violet-500/30 shadow-lg shadow-violet-500/10'
                  : 'text-slate-500 hover:text-slate-300'
              }`}>
              {t === 'incoming' ? <Users className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {t === 'incoming' ? 'Incoming' : 'My Requests'}
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                tab === t ? 'bg-violet-500/30 text-violet-200' : 'bg-slate-800 text-slate-500'
              }`}>
                {t === 'incoming' ? incoming.length : outgoing.length}
              </span>
            </button>
          ))}
        </div>

        {/* Blockchain info banner */}
        <div className="flex items-center gap-2 px-4 py-2.5 bg-green-500/5 border border-green-500/15 rounded-xl mb-5 animate-fade-up delay-200" style={{ opacity: 0 }}>
          <Lock className="w-3.5 h-3.5 text-green-500/70 shrink-0" />
          <p className="text-slate-500 text-xs">
            {tab === 'incoming'
              ? 'Granting or revoking access triggers a blockchain transaction — creating a permanent, auditable record.'
              : 'Access requests you\'ve sent to document owners. Status updates are recorded on-chain.'}
          </p>
        </div>

        {/* Permission list */}
        {list.length === 0 ? (
          <div className="glass-card rounded-3xl text-center py-20 px-6 animate-fade-up delay-300" style={{ opacity: 0 }}>
            <div className="w-20 h-20 bg-slate-800/60 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <Shield className="w-10 h-10 text-slate-600" />
            </div>
            <p className="text-slate-200 font-bold text-lg mb-2">No {tab} requests</p>
            <p className="text-slate-500 text-sm">
              {tab === 'incoming'
                ? 'When companies request access to your documents, they will appear here.'
                : 'Request access to documents you need — they will appear here.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((p, i) => (
              <div key={p.id}
                className={`glass-card rounded-2xl p-5 animate-fade-up ${p.status === 'Pending' ? 'border-amber-500/20' : ''}`}
                style={{ opacity: 0, animationDelay: `${0.1 + i * 0.06}s` }}>
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  <div className="w-11 h-11 bg-gradient-to-br from-violet-500/20 to-violet-600/10 border border-violet-500/25 rounded-xl flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-violet-400" />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-0.5">
                      <span className="font-bold text-white">{p.requesterName}</span>
                      {p.requesterOrganization && (
                        <span className="text-xs text-slate-500 bg-slate-800/60 px-2 py-0.5 rounded-full border border-slate-700">
                          {p.requesterOrganization}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-sm mb-2">
                      <ArrowRight className="w-3.5 h-3.5 text-cyan-500/60" />
                      <span className="text-cyan-400 font-medium">{p.documentTitle}</span>
                    </div>

                    {p.requestReason && (
                      <div className="text-slate-500 text-sm italic mb-2">"{p.requestReason}"</div>
                    )}

                    <div className="flex items-center gap-3 flex-wrap">
                      <StatusBadge status={p.status} />
                      <span className="text-slate-600 text-xs">Requested {new Date(p.createdAt).toLocaleDateString('en-IN')}</span>
                      {p.grantedAt && (
                        <span className="text-slate-600 text-xs">Granted {new Date(p.grantedAt).toLocaleDateString('en-IN')}</span>
                      )}
                      {p.expiresAt && (
                        <span className="text-slate-600 text-xs">Expires {new Date(p.expiresAt).toLocaleDateString('en-IN')}</span>
                      )}
                    </div>

                    {p.blockchainTxHash && (
                      <div className="flex items-center gap-1.5 mt-2">
                        <Lock className="w-3 h-3 text-green-500/50" />
                        <span className="text-xs font-mono text-green-500/60 truncate">{p.blockchainTxHash}</span>
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {tab === 'incoming' && p.status === 'Pending' && (
                      <>
                        <button onClick={() => handleGrant(p.id)} disabled={actionId === p.id}
                          className="flex items-center gap-1.5 bg-green-500/15 hover:bg-green-500/25 border border-green-500/30 text-green-300 hover:text-green-200 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
                          {actionId === p.id
                            ? <div className="w-3.5 h-3.5 border border-green-400/30 border-t-green-400 rounded-full animate-spin" />
                            : <CheckCircle className="w-3.5 h-3.5" />}
                          Grant
                        </button>
                        <button onClick={() => handleRevoke(p.id)} disabled={actionId === p.id}
                          className="flex items-center gap-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 hover:text-red-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50">
                          {actionId === p.id
                            ? <div className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                            : <XCircle className="w-3.5 h-3.5" />}
                          Deny
                        </button>
                      </>
                    )}
                    {tab === 'incoming' && p.status === 'Granted' && (
                      <button onClick={() => handleRevoke(p.id)} disabled={actionId === p.id}
                        className="flex items-center gap-1.5 bg-slate-800/60 hover:bg-red-500/15 border border-slate-700 hover:border-red-500/25 text-slate-400 hover:text-red-400 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50">
                        {actionId === p.id
                          ? <div className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                          : <XCircle className="w-3.5 h-3.5" />}
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: AccessPermission['status'] }) {
  const map: Record<string, { cls: string; border: string; icon: React.ReactNode; label: string }> = {
    Pending: { cls: 'bg-amber-500/10 text-amber-300', border: 'border-amber-500/20', icon: <Clock className="w-3 h-3" />, label: 'Pending' },
    Granted: { cls: 'bg-green-500/10 text-green-400', border: 'border-green-500/20', icon: <CheckCircle className="w-3 h-3" />, label: 'Granted' },
    Revoked: { cls: 'bg-red-500/10 text-red-400', border: 'border-red-500/20', icon: <XCircle className="w-3 h-3" />, label: 'Revoked' },
    Denied:  { cls: 'bg-slate-700/50 text-slate-400', border: 'border-slate-600/50', icon: <XCircle className="w-3 h-3" />, label: 'Denied' },
  };
  const s = map[status] ?? map.Denied;
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border font-medium ${s.cls} ${s.border}`}>
      {s.icon} {s.label}
    </span>
  );
}
