import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, ArrowLeft, QrCode, ExternalLink, Clock, Shield, Hash, Globe, FileText, AlertTriangle, Download, Share2, Lock, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDocument, getQrCode } from '../api/documents';
import { getDocumentAudit } from '../api/audit';
import { requestAccess } from '../api/access';
import { useAuth } from '../context/AuthContext';
import CopyButton from '../components/CopyButton';
import type { Document, AuditLog } from '../api/types';

export default function DocumentDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [doc, setDoc] = useState<Document | null>(null);
  const [audit, setAudit] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState(false);
  const [requestModal, setRequestModal] = useState(false);
  const [requestReason, setRequestReason] = useState('');
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getDocument(id).then(r => setDoc(r.data.data)),
      getDocumentAudit(id).then(r => setAudit(r.data.data || [])).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  const loadQR = async () => {
    if (!id || qrUrl) return;
    setQrLoading(true);
    try {
      const { data } = await getQrCode(id);
      setQrUrl(URL.createObjectURL(data));
    } catch {} finally {
      setQrLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrUrl || !doc) return;
    const a = document.createElement('a');
    a.href = qrUrl;
    a.download = `securechain-qr-${doc.title}.png`;
    a.click();
  };

  const shareVerifyLink = () => {
    if (!doc) return;
    const url = `${window.location.origin}/verify/${doc.uniqueVerificationCode}`;
    navigator.clipboard.writeText(url).then(() => toast.success('Verification link copied!'))
      .catch(() => toast.error('Could not copy link'));
  };

  const handleRequestAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setRequesting(true);
    try {
      const { data } = await requestAccess({ documentId: id, requestReason });
      if (data.success) {
        toast.success('Access request sent! Owner will be notified.');
        setRequestModal(false);
        setRequestReason('');
      } else {
        toast.error(data.message || 'Request failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Request failed');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading document...</p>
        </div>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="text-center">
          <FileText className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 text-lg">Document not found.</p>
          <Link to="/dashboard/documents" className="text-cyan-400 hover:text-cyan-300 text-sm mt-2 inline-block transition-colors">
            ← Back to Documents
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.email === doc.ownerName || !doc.ownerName;
  const verifyUrl = `${window.location.origin}/verify/${doc.uniqueVerificationCode}`;

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

        {/* Back link */}
        <Link to="/dashboard/documents"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-200 mb-8 text-sm transition-colors group animate-fade-up">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Documents
        </Link>

        {/* Document header card */}
        <div className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-8 mb-5 sm:mb-6 animate-fade-up delay-100" style={{ opacity: 0 }}>
          <div className="flex items-start gap-3 sm:gap-5">
            <div className="w-11 h-11 sm:w-14 sm:h-14 bg-gradient-to-br from-cyan-500/20 to-violet-500/10 border border-cyan-500/30 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 sm:w-7 sm:h-7 text-cyan-400" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg sm:text-2xl font-black text-white mb-1.5 sm:mb-2 leading-tight">{doc.title}</h1>
              {doc.description && <p className="text-slate-400 text-xs sm:text-sm mb-2 sm:mb-3">{doc.description}</p>}
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-slate-700">{doc.type}</span>
                <span className={`text-xs px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border ${
                  doc.status === 'Verified'
                    ? 'bg-green-500/10 text-green-400 border-green-500/20'
                    : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>{doc.status}</span>
                {doc.isPublic && (
                  <span className="text-xs bg-blue-500/10 text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-500/20">Public</span>
                )}
                {doc.ownerName && (
                  <span className="text-xs text-slate-500">by <span className="text-slate-400">{doc.ownerName}</span></span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-2 shrink-0">
              {doc.isPublic && (
                <button onClick={shareVerifyLink}
                  className="flex items-center gap-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-300 hover:text-blue-200 px-3 py-2 rounded-xl text-xs font-medium transition-all">
                  <Share2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Share</span>
                </button>
              )}
              {!isOwner && (
                <button onClick={() => setRequestModal(true)}
                  className="flex items-center gap-1.5 bg-violet-500/10 hover:bg-violet-500/20 border border-violet-500/20 text-violet-300 hover:text-violet-200 px-3 py-2 rounded-xl text-xs font-medium transition-all">
                  <Users className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Request Access</span>
                </button>
              )}
              <button onClick={loadQR} disabled={qrLoading}
                className="flex items-center gap-1.5 sm:gap-2 glass-card border-cyan-500/20 text-cyan-300 hover:text-cyan-200 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all disabled:opacity-50">
                {qrLoading
                  ? <div className="w-4 h-4 border border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                  : <QrCode className="w-4 h-4" />}
                <span className="hidden sm:inline">{qrUrl ? 'QR Loaded' : 'Show QR'}</span>
              </button>
            </div>
          </div>

          {/* Public share link banner */}
          {doc.isPublic && (
            <div className="mt-4 flex items-center gap-3 p-3 bg-blue-500/5 border border-blue-500/15 rounded-xl">
              <Globe className="w-4 h-4 text-blue-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-500 mb-0.5">Public verification link</p>
                <p className="text-xs font-mono text-blue-300 truncate">{verifyUrl}</p>
              </div>
              <CopyButton text={verifyUrl} size="md" className="shrink-0 text-blue-400 hover:text-blue-300" />
            </div>
          )}

          {/* QR code display */}
          {qrUrl && (
            <div className="mt-4 sm:mt-6 flex flex-col sm:flex-row items-start gap-4 sm:gap-6 pt-4 sm:pt-6 border-t border-slate-800/60">
              <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-xl shadow-black/30 self-center sm:self-start">
                <img src={qrUrl} alt="QR Code" className="w-28 h-28 sm:w-36 sm:h-36" />
              </div>
              <div className="w-full sm:w-auto">
                <h4 className="text-white font-semibold mb-1">Verification QR Code</h4>
                <p className="text-slate-400 text-xs sm:text-sm mb-3">Anyone can scan to verify document authenticity</p>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono bg-slate-900/60 px-3 py-2 rounded-lg">
                    <span className="truncate">Code: <span className="text-cyan-400 font-bold tracking-widest">{doc.uniqueVerificationCode}</span></span>
                    <CopyButton text={doc.uniqueVerificationCode} />
                  </div>
                  <button onClick={downloadQR}
                    className="flex items-center gap-2 text-sm text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700 hover:border-slate-600 px-4 py-2 rounded-xl transition-all w-fit">
                    <Download className="w-4 h-4" /> Download QR
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Info grid */}
        <div className="grid md:grid-cols-2 gap-5 mb-6">
          {/* File Info */}
          <InfoCard title="File Information" icon={<FileText className="w-4 h-4 text-cyan-400" />} color="border-cyan-500/20">
            <InfoRow label="Filename" value={doc.originalFileName} />
            <InfoRow label="Size" value={`${(doc.fileSizeBytes / 1024).toFixed(1)} KB`} />
            <InfoRow label="Uploaded" value={new Date(doc.createdAt).toLocaleString('en-IN')} />
            {doc.expiryDate && (
              <InfoRow label="Expires" value={new Date(doc.expiryDate).toLocaleDateString('en-IN')} warning={new Date(doc.expiryDate) < new Date()} />
            )}
          </InfoCard>

          {/* Cryptographic */}
          <InfoCard title="Cryptographic Integrity" icon={<Hash className="w-4 h-4 text-violet-400" />} color="border-violet-500/20">
            <div>
              <div className="text-slate-500 text-xs mb-1">Verification Code</div>
              <div className="flex items-center gap-2">
                <div className="text-cyan-400 font-black text-xl sm:text-2xl tracking-[0.2em]">{doc.uniqueVerificationCode}</div>
                <CopyButton text={doc.uniqueVerificationCode} size="md" />
              </div>
            </div>
            <div>
              <div className="text-slate-500 text-xs mb-0.5">SHA-256 Hash</div>
              <div className="flex items-start gap-2">
                <div className="font-mono text-xs text-slate-200 break-all flex-1">{doc.documentHash}</div>
                <CopyButton text={doc.documentHash} />
              </div>
            </div>
          </InfoCard>

          {/* Blockchain */}
          <InfoCard
            title="Blockchain Record"
            icon={<Shield className="w-4 h-4 text-green-400" />}
            color={doc.blockchainTxHash ? 'border-green-500/20' : 'border-amber-500/20'}>
            {doc.blockchainTxHash ? (
              <>
                <div className="flex items-center gap-2 mb-3 py-2 px-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                  <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                  <span className="text-green-300 text-sm font-semibold">Verified on Ethereum</span>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-0.5">Transaction Hash</div>
                  <div className="flex items-start gap-2">
                    <div className="font-mono text-xs text-slate-200 break-all flex-1">{doc.blockchainTxHash}</div>
                    <CopyButton text={doc.blockchainTxHash} />
                  </div>
                </div>
                {doc.blockchainTimestamp && <InfoRow label="Block Timestamp" value={new Date(doc.blockchainTimestamp).toLocaleString('en-IN')} />}
                {doc.blockNumber && (
                  <div>
                    <div className="text-slate-500 text-xs mb-0.5">Block Number</div>
                    <div className="flex items-center gap-2">
                      <div className="font-mono text-sm text-slate-200">{doc.blockNumber}</div>
                      <CopyButton text={String(doc.blockNumber)} />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2 py-3 px-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <Clock className="w-4 h-4 text-amber-400" />
                <span className="text-amber-300 text-sm">Blockchain anchor pending</span>
              </div>
            )}
          </InfoCard>

          {/* IPFS */}
          <InfoCard
            title="Decentralized Storage (IPFS)"
            icon={<Globe className="w-4 h-4 text-blue-400" />}
            color={doc.ipfsCid ? 'border-blue-500/20' : 'border-slate-700/50'}>
            {doc.ipfsCid ? (
              <>
                <div className="flex items-center gap-2 mb-3 py-2 px-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <CheckCircle className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-blue-300 text-sm font-semibold">Stored on IPFS network</span>
                </div>
                <div>
                  <div className="text-slate-500 text-xs mb-0.5">IPFS CID</div>
                  <div className="flex items-start gap-2">
                    <div className="font-mono text-xs text-slate-200 break-all flex-1">{doc.ipfsCid}</div>
                    <CopyButton text={doc.ipfsCid} />
                  </div>
                </div>
                {doc.ipfsUrl && (
                  <a href={doc.ipfsUrl} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 text-sm mt-2 transition-colors group">
                    <ExternalLink className="w-3 h-3 group-hover:scale-110 transition-transform" />
                    View on IPFS Gateway
                  </a>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2 py-3 px-3 bg-slate-800/40 border border-slate-700/40 rounded-xl">
                <Clock className="w-4 h-4 text-slate-500" />
                <span className="text-slate-400 text-sm">IPFS storage pending</span>
              </div>
            )}
          </InfoCard>
        </div>

        {/* Audit Trail */}
        {audit.length > 0 && (
          <div className="glass-card rounded-3xl overflow-hidden animate-fade-up">
            <div className="flex items-center gap-2.5 px-6 py-4 border-b border-slate-800/60">
              <Shield className="w-4 h-4 text-violet-400" />
              <h2 className="font-bold text-white">Immutable Audit Trail</h2>
              <span className="ml-auto text-xs text-slate-600">{audit.length} events</span>
            </div>
            <div className="divide-y divide-slate-800/40">
              {audit.map((log, i) => (
                <div key={log.id} className="flex items-start gap-4 px-4 sm:px-6 py-4">
                  <div className="relative flex flex-col items-center shrink-0">
                    <div className={`w-3 h-3 rounded-full border-2 mt-1 ${i === 0 ? 'bg-cyan-400 border-cyan-400' : 'bg-slate-700 border-slate-600'}`} />
                    {i < audit.length - 1 && <div className="w-px flex-1 bg-slate-800 mt-1 min-h-4" />}
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-white text-sm font-semibold">{log.action.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="text-slate-500 text-xs">by <span className="text-slate-400">{log.actorName}</span></span>
                    </div>
                    {log.description && <p className="text-slate-500 text-xs mt-0.5">{log.description}</p>}
                  </div>
                  <span className="text-slate-600 text-xs shrink-0 mt-0.5 hidden sm:inline">{new Date(log.timestamp).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Request Access Modal */}
      {requestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setRequestModal(false)} />
          <div className="relative glass border border-slate-700/60 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-fade-up">
            <button onClick={() => setRequestModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-all">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-violet-500/20 border border-violet-500/30 rounded-xl flex items-center justify-center">
                <Users className="w-5 h-5 text-violet-400" />
              </div>
              <div>
                <h3 className="font-bold text-white">Request Document Access</h3>
                <p className="text-slate-500 text-xs">Send a request to the document owner</p>
              </div>
            </div>

            <div className="mb-5 p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
              <p className="text-xs text-slate-500 mb-0.5">Document</p>
              <p className="text-sm text-white font-medium truncate">{doc.title}</p>
              {doc.ownerName && <p className="text-xs text-slate-500 mt-0.5">Owner: {doc.ownerName}</p>}
            </div>

            <form onSubmit={handleRequestAccess} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Reason for access request</label>
                <textarea
                  value={requestReason}
                  onChange={e => setRequestReason(e.target.value)}
                  rows={3}
                  required
                  className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3 text-sm placeholder-slate-600 input-glow transition-all resize-none hover:border-slate-600"
                  placeholder="E.g. Verifying candidate credentials for employment..."
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setRequestModal(false)}
                  className="flex-1 py-3 rounded-xl text-sm text-slate-400 border border-slate-700 hover:bg-slate-800/60 transition-all">
                  Cancel
                </button>
                <button type="submit" disabled={requesting || !requestReason.trim()}
                  className="flex-1 btn-primary py-3 rounded-xl text-sm font-semibold text-white disabled:opacity-50 flex items-center justify-center gap-2">
                  {requesting
                    ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span className="relative z-10">Sending...</span></>
                    : <><Lock className="w-4 h-4 relative z-10" /><span className="relative z-10">Send Request</span></>}
                </button>
              </div>
            </form>

            <p className="text-xs text-slate-600 mt-4 flex items-center gap-1.5">
              <Shield className="w-3 h-3" />
              This request will be recorded on the blockchain when approved.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoCard({ title, icon, color, children }: { title: string; icon: React.ReactNode; color: string; children: React.ReactNode }) {
  return (
    <div className={`glass-card rounded-2xl p-5 border ${color}`}>
      <div className="flex items-center gap-2 mb-4">
        {icon}
        <h3 className="font-semibold text-slate-200 text-sm">{title}</h3>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function InfoRow({ label, value, mono = false, small = false, warning = false }: {
  label: string; value: string; mono?: boolean; small?: boolean; warning?: boolean;
}) {
  return (
    <div>
      <div className="text-slate-500 text-xs mb-0.5 flex items-center gap-1">
        {label}
        {warning && <AlertTriangle className="w-3 h-3 text-amber-400" />}
      </div>
      <div className={`break-all ${mono ? 'font-mono' : ''} ${small ? 'text-xs' : 'text-sm'} ${warning ? 'text-amber-400' : 'text-slate-200'}`}>
        {value}
      </div>
    </div>
  );
}
