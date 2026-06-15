
import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload, CheckCircle, AlertTriangle, Trash2, QrCode, Search, ExternalLink, Globe, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import { getMyDocuments, deleteDocument, getQrCode } from '../api/documents';
import type { Document } from '../api/types';

type SortKey = 'date' | 'name' | 'size';
type SortDir = 'asc' | 'desc';
type StatusFilter = 'all' | 'onchain' | 'pending' | 'ipfs';

export default function Documents() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [qrLoadingId, setQrLoadingId] = useState<string | null>(null);

  useEffect(() => {
    getMyDocuments().then(r => setDocs(r.data.data || [])).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?\n\nThis cannot be undone. The blockchain record will remain.`)) return;
    setDeletingId(id);
    try {
      await deleteDocument(id);
      setDocs(d => d.filter(x => x.id !== id));
      toast.success('Document deleted');
    } catch {
      toast.error('Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const handleQR = async (id: string, title: string) => {
    setQrLoadingId(id);
    try {
      const { data } = await getQrCode(id);
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `securechain-qr-${title}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('QR code downloaded');
    } catch {
      toast.error('Failed to generate QR code');
    } finally {
      setQrLoadingId(null);
    }
  };

  const docTypes = useMemo(() => [...new Set(docs.map(d => d.type))].sort(), [docs]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const filtered = useMemo(() => {
    let result = docs.filter(d => {
      const matchSearch = !search ||
        d.title.toLowerCase().includes(search.toLowerCase()) ||
        d.type.toLowerCase().includes(search.toLowerCase()) ||
        d.uniqueVerificationCode?.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === 'all' ? true :
        statusFilter === 'onchain' ? !!d.blockchainTxHash :
        statusFilter === 'pending' ? !d.blockchainTxHash :
        statusFilter === 'ipfs' ? !!d.ipfsCid : true;
      const matchType = typeFilter === 'all' || d.type === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
    result.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'date') cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortKey === 'name') cmp = a.title.localeCompare(b.title);
      if (sortKey === 'size') cmp = a.fileSizeBytes - b.fileSizeBytes;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return result;
  }, [docs, search, statusFilter, typeFilter, sortKey, sortDir]);

  const activeFilters = (statusFilter !== 'all' ? 1 : 0) + (typeFilter !== 'all' ? 1 : 0);

  if (loading) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">Loading documents...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-fade-up">
          <div>
            <h1 className="text-2xl font-black text-white">My Documents</h1>
            <p className="text-slate-500 text-sm mt-1">
              {docs.length} document{docs.length !== 1 ? 's' : ''} ·{' '}
              {docs.filter(d => d.blockchainTxHash).length} blockchain verified
            </p>
          </div>
          <Link to="/dashboard/upload"
            className="btn-primary px-5 py-2.5 rounded-xl font-semibold text-white text-sm flex items-center gap-2 shadow-lg shadow-cyan-500/20 self-start sm:self-auto">
            <Upload className="w-4 h-4 relative z-10" />
            <span className="relative z-10">Upload New</span>
          </Link>
        </div>

        {/* Search + filters row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4 animate-fade-up delay-100" style={{ opacity: 0 }}>
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-700/80 text-white rounded-xl pl-11 pr-4 py-3 text-sm placeholder-slate-600 input-glow transition-all hover:border-slate-600"
              placeholder="Search title, type, or verification code..." />
          </div>

          {/* Status filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as StatusFilter)}
              className="appearance-none bg-slate-900/80 border border-slate-700 text-sm text-slate-300 rounded-xl pl-4 pr-9 py-3 input-glow transition-all hover:border-slate-600 cursor-pointer min-w-[8rem]">
              <option value="all">All Status</option>
              <option value="onchain">On-chain</option>
              <option value="pending">Pending</option>
              <option value="ipfs">IPFS Stored</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
          </div>

          {/* Type filter */}
          {docTypes.length > 0 && (
            <div className="relative">
              <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value)}
                className="appearance-none bg-slate-900/80 border border-slate-700 text-sm text-slate-300 rounded-xl pl-4 pr-9 py-3 input-glow transition-all hover:border-slate-600 cursor-pointer min-w-[8rem]">
                <option value="all">All Types</option>
                {docTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
            </div>
          )}
        </div>

        {/* Sort + result count row */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-slate-500 text-xs">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            {activeFilters > 0 && <span className="ml-1 text-cyan-400">({activeFilters} filter{activeFilters > 1 ? 's' : ''} active)</span>}
            {activeFilters > 0 && (
              <button onClick={() => { setStatusFilter('all'); setTypeFilter('all'); }}
                className="ml-2 text-slate-600 hover:text-slate-300 underline transition-colors">
                clear
              </button>
            )}
          </p>
          <div className="flex items-center gap-1">
            <span className="text-slate-600 text-xs mr-1">Sort:</span>
            {([['date', 'Date'], ['name', 'Name'], ['size', 'Size']] as [SortKey, string][]).map(([k, label]) => (
              <button key={k} onClick={() => toggleSort(k)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  sortKey === k
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/25'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/60'
                }`}>
                {label} {sortKey === k && (sortDir === 'desc' ? '↓' : '↑')}
              </button>
            ))}
          </div>
        </div>

        {/* Document list */}
        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl text-center py-16 px-6 animate-fade-up delay-200" style={{ opacity: 0 }}>
            <div className="w-16 h-16 bg-slate-800/60 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-slate-600" />
            </div>
            <p className="text-slate-200 font-bold text-lg mb-2">
              {search || activeFilters > 0 ? 'No matching documents' : 'No documents yet'}
            </p>
            <p className="text-slate-500 text-sm mb-5">
              {search || activeFilters > 0
                ? 'Try adjusting your search or filters'
                : 'Upload your first document to start building your blockchain identity'}
            </p>
            {!search && activeFilters === 0 && (
              <Link to="/dashboard/upload"
                className="btn-primary px-8 py-3 rounded-xl text-sm font-semibold text-white inline-flex items-center gap-2">
                <Upload className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Upload Document</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((doc, i) => (
              <div key={doc.id}
                className="glass-card rounded-2xl p-4 sm:p-5 flex items-center gap-4 hover:scale-[1.005] transition-all duration-200 animate-fade-up group"
                style={{ opacity: 0, animationDelay: `${i * 0.04}s` }}>

                {/* File icon */}
                <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-cyan-500/20 to-violet-500/10 border border-cyan-500/25 rounded-xl flex items-center justify-center shrink-0 group-hover:border-cyan-500/40 transition-colors">
                  <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap mb-1">
                    <Link to={`/dashboard/documents/${doc.id}`}
                      className="font-bold text-white hover:text-cyan-300 transition-colors text-sm truncate">
                      {doc.title}
                    </Link>
                    <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full border border-slate-700 shrink-0">{doc.type}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full border shrink-0 ${
                      doc.status === 'Verified'
                        ? 'bg-green-500/10 text-green-400 border-green-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}>{doc.status}</span>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                    <span className="text-slate-500 text-xs hidden sm:inline">{doc.originalFileName}</span>
                    <span className="text-slate-500 text-xs">{(doc.fileSizeBytes / 1024).toFixed(1)} KB</span>
                    <span className="text-slate-600 text-xs">·</span>
                    <span className="text-slate-500 text-xs">{new Date(doc.createdAt).toLocaleDateString('en-IN')}</span>
                    <span className="text-slate-600 text-xs">·</span>
                    <span className="font-mono text-slate-600 text-xs">#{doc.uniqueVerificationCode}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-1.5">
                    {doc.blockchainTxHash ? (
                      <span className="flex items-center gap-1 text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-full">
                        <CheckCircle className="w-3 h-3" /> On-chain
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Pending
                      </span>
                    )}
                    {doc.ipfsCid && (
                      <span className="flex items-center gap-1 text-xs text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full">
                        <Globe className="w-3 h-3" /> IPFS
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  <Link to={`/dashboard/documents/${doc.id}`} title="View details"
                    className="w-9 h-9 bg-slate-800/60 hover:bg-cyan-500/20 border border-slate-700/50 hover:border-cyan-500/30 rounded-xl flex items-center justify-center text-slate-400 hover:text-cyan-400 transition-all duration-200">
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleQR(doc.id, doc.title)} title="Download QR"
                    disabled={qrLoadingId === doc.id}
                    className="w-9 h-9 bg-slate-800/60 hover:bg-violet-500/20 border border-slate-700/50 hover:border-violet-500/30 rounded-xl flex items-center justify-center text-slate-400 hover:text-violet-400 transition-all duration-200 disabled:opacity-50">
                    {qrLoadingId === doc.id
                      ? <div className="w-3.5 h-3.5 border border-violet-400/30 border-t-violet-400 rounded-full animate-spin" />
                      : <QrCode className="w-4 h-4" />}
                  </button>
                  <button onClick={() => handleDelete(doc.id, doc.title)} title="Delete"
                    disabled={deletingId === doc.id}
                    className="w-9 h-9 bg-slate-800/60 hover:bg-red-500/20 border border-slate-700/50 hover:border-red-500/30 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-400 transition-all duration-200 disabled:opacity-50">
                    {deletingId === doc.id
                      ? <div className="w-3.5 h-3.5 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                      : <Trash2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
