import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Shield, CheckCircle, XCircle, Search, AlertTriangle, Lock, Hash, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { verifyByCode } from '../api/documents';
import type { VerificationResult } from '../api/types';

export default function Verify() {
  const { code: urlCode } = useParams<{ code?: string }>();
  const [code, setCode] = useState(urlCode || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  useEffect(() => {
    if (urlCode) verify();
  }, [urlCode]);

  const verify = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!code.trim()) return toast.error('Enter a verification code');
    setLoading(true);
    setResult(null);
    try {
      const { data } = await verifyByCode(code.trim());
      if (data.success && data.data) {
        setResult(data.data);
      } else {
        toast.error(data.message || 'Verification failed');
      }
    } catch {
      toast.error('Verification failed. Check the code and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-16 bg-grid flex flex-col items-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-up">
          <div className="relative inline-flex items-center justify-center mb-5">
            <div className="absolute w-24 h-24 bg-cyan-500/10 rounded-full animate-ping-slow" />
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-500/30 rounded-2xl flex items-center justify-center shadow-xl shadow-cyan-500/10">
              <Shield className="w-8 h-8 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-4xl font-black text-white mb-3">
            Verify <span className="gradient-text">Document</span>
          </h1>
          <p className="text-slate-400 max-w-md mx-auto">
            Enter the verification code or scan a QR code to instantly verify document authenticity on the Ethereum blockchain.
          </p>
          <div className="flex items-center justify-center gap-2 mt-3 text-xs text-slate-600">
            <Lock className="w-3 h-3 text-green-500/70" />
            <span>No login required · Publicly accessible · Blockchain secured</span>
          </div>
        </div>

        {/* Search form */}
        <form onSubmit={verify} className="mb-6 sm:mb-8 animate-fade-up delay-100" style={{ opacity: 0 }}>
          <div className="gradient-border rounded-xl sm:rounded-2xl">
            <div className="bg-slate-950/90 backdrop-blur-xl rounded-xl sm:rounded-2xl p-3 sm:p-4 flex gap-2 sm:gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-500" />
                <input
                  value={code}
                  onChange={e => setCode(e.target.value.toUpperCase())}
                  className="w-full bg-slate-900/60 border border-slate-700 text-white rounded-xl pl-9 sm:pl-12 pr-3 sm:pr-4 py-3 sm:py-4 text-sm sm:text-lg font-mono tracking-[0.2em] sm:tracking-[0.3em] input-glow transition-all placeholder-slate-700 hover:border-slate-600"
                  placeholder="ABC123DEF456"
                  maxLength={12}
                  autoFocus
                />
              </div>
              <button type="submit" disabled={loading || !code.trim()}
                className="btn-primary px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-bold text-white flex items-center gap-1.5 sm:gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50 shrink-0">
                {loading ? (
                  <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span className="relative z-10 hidden sm:inline">Verify</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
                  </>
                )}
              </button>
            </div>
          </div>
          <p className="text-center text-slate-600 text-xs mt-2 sm:mt-3">Enter the 12-character code from the document or QR code</p>
        </form>

        {/* Result */}
        {result && (
          <div className={`rounded-3xl overflow-hidden mb-8 animate-fade-up border ${
            result.isAuthentic
              ? 'border-green-500/30 shadow-xl shadow-green-500/5'
              : 'border-red-500/30 shadow-xl shadow-red-500/5'
          }`}>
            {/* Result header */}
            <div className={`p-6 ${result.isAuthentic ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${
                  result.isAuthentic
                    ? 'bg-green-500/20 border-green-500/30'
                    : 'bg-red-500/20 border-red-500/30'
                }`}>
                  {result.isAuthentic
                    ? <CheckCircle className="w-7 h-7 text-green-400" />
                    : <XCircle className="w-7 h-7 text-red-400" />}
                </div>
                <div>
                  <div className={`text-2xl font-black ${result.isAuthentic ? 'text-green-300' : 'text-red-300'}`}>
                    {result.isAuthentic ? 'Document Authentic' : 'Verification Failed'}
                  </div>
                  <p className="text-slate-300 text-sm mt-0.5">{result.message}</p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="bg-slate-950/80 backdrop-blur-sm p-6 space-y-5">
              {result.isExpired && (
                <div className="flex items-center gap-2.5 bg-amber-500/10 border border-amber-500/25 rounded-xl p-3.5 text-amber-300 text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>This document has expired. Blockchain record still exists but document is no longer valid.</span>
                </div>
              )}

              {result.documentTitle && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DetailBlock label="Document Title" value={result.documentTitle} />
                  {result.ownerName && <DetailBlock label="Issued To / Owner" value={result.ownerName} />}
                  {result.issuedAt && <DetailBlock label="Issue Date" value={new Date(result.issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} />}
                  {result.expiryDate && <DetailBlock label="Expiry Date" value={new Date(result.expiryDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })} />}

                  {result.blockchainTxHash && (
                    <div className="col-span-full">
                      <div className="text-slate-500 text-xs mb-1 flex items-center gap-1.5">
                        <Lock className="w-3 h-3 text-green-500" /> Blockchain Transaction
                      </div>
                      <div className="font-mono text-green-400 text-xs break-all bg-green-500/5 border border-green-500/20 rounded-xl px-3 py-2">
                        {result.blockchainTxHash}
                      </div>
                    </div>
                  )}

                  {result.blockchainTimestamp && (
                    <DetailBlock label="Anchored On Blockchain" value={new Date(result.blockchainTimestamp).toLocaleString('en-IN')} />
                  )}

                  {result.documentHash && (
                    <div className="col-span-full">
                      <div className="text-slate-500 text-xs mb-1 flex items-center gap-1.5">
                        <Hash className="w-3 h-3 text-violet-400" /> SHA-256 Hash
                      </div>
                      <div className="font-mono text-violet-300 text-xs break-all bg-violet-500/5 border border-violet-500/20 rounded-xl px-3 py-2">
                        {result.documentHash}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="glass-card rounded-3xl p-6 animate-fade-up delay-200" style={{ opacity: 0 }}>
          <h3 className="font-bold text-white mb-4 text-center">How Blockchain Verification Works</h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { icon: '🔑', title: 'Enter Code', desc: 'The 12-char verification code or QR scan' },
              { icon: '⛓️', title: 'Query Chain', desc: 'We query the Ethereum smart contract' },
              { icon: '✅', title: 'Instant Result', desc: 'SHA-256 hash comparison proves authenticity' },
            ].map(step => (
              <div key={step.title}>
                <div className="text-2xl mb-2">{step.icon}</div>
                <div className="text-white text-sm font-semibold mb-1">{step.title}</div>
                <div className="text-slate-500 text-xs leading-relaxed">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-slate-500 text-xs mb-1">{label}</div>
      <div className="text-slate-100 text-sm font-medium">{value}</div>
    </div>
  );
}
