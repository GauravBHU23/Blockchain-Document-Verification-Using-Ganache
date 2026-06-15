import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, X, CheckCircle, ArrowRight, Lock, Globe, Hash, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { uploadDocument } from '../api/documents';

const DOC_TYPES = [
  { value: '1', label: '🪪  Identity Document' },
  { value: '2', label: '🎓  Certificate' },
  { value: '3', label: '📝  Contract' },
  { value: '4', label: '🪪  License' },
  { value: '5', label: '📄  Other' },
];

export default function UploadDocument() {
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', type: '2', isPublic: false, expiryDate: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<any>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    setLoading(true);
    const fd = new FormData();
    fd.append('File', file);
    fd.append('Title', form.title);
    fd.append('Description', form.description);
    fd.append('Type', form.type);
    fd.append('IsPublic', String(form.isPublic));
    if (form.expiryDate) fd.append('ExpiryDate', form.expiryDate);
    try {
      const { data } = await uploadDocument(fd);
      if (data.success && data.data) {
        setSuccess(data.data);
        toast.success('Document secured on blockchain!');
      } else {
        toast.error(data.message || 'Upload failed');
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen pt-16 bg-grid flex items-center justify-center px-4 py-12">
        <div className="max-w-lg w-full animate-fade-up">
          {/* Success animation */}
          <div className="text-center mb-8">
            <div className="relative inline-flex items-center justify-center mb-6">
              <div className="absolute w-28 h-28 bg-green-500/20 rounded-full animate-ping-slow" />
              <div className="w-20 h-20 bg-gradient-to-br from-green-500/30 to-emerald-500/20 border border-green-500/40 rounded-full flex items-center justify-center shadow-xl shadow-green-500/20">
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
            </div>
            <h2 className="text-3xl font-black text-white mb-2">Document Secured!</h2>
            <p className="text-slate-400">Hashed, IPFS stored & anchored on Ethereum blockchain</p>
          </div>

          {/* Result card */}
          <div className="gradient-border rounded-3xl mb-6">
            <div className="bg-slate-950/95 backdrop-blur-xl rounded-3xl p-6 space-y-4">
              <ResultRow icon={<FileText className="w-4 h-4 text-slate-400" />} label="Title" value={success.title} />
              <ResultRow icon={<Zap className="w-4 h-4 text-cyan-400" />} label="Verification Code" value={success.uniqueVerificationCode} mono highlight />
              <ResultRow icon={<Hash className="w-4 h-4 text-violet-400" />} label="SHA-256 Hash" value={success.documentHash} mono small />
              {success.blockchainTxHash && (
                <ResultRow icon={<Lock className="w-4 h-4 text-green-400" />} label="Blockchain Tx" value={success.blockchainTxHash} mono small />
              )}
              {success.ipfsCid && (
                <ResultRow icon={<Globe className="w-4 h-4 text-violet-400" />} label="IPFS CID" value={success.ipfsCid} mono small />
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={() => navigate(`/dashboard/documents/${success.id}`)}
              className="flex-1 btn-primary py-3.5 rounded-2xl font-bold text-white flex items-center justify-center gap-2 shadow-xl shadow-cyan-500/20">
              <span className="relative z-10">View Document</span>
              <ArrowRight className="w-4 h-4 relative z-10" />
            </button>
            <button onClick={() => { setSuccess(null); setFile(null); setForm({ title: '', description: '', type: '2', isPublic: false, expiryDate: '' }); }}
              className="flex-1 glass-card py-3.5 rounded-2xl font-semibold text-slate-300 hover:text-white text-center transition-colors">
              Upload Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16 bg-grid">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">Upload Document</h1>
              <p className="text-slate-500 text-sm">Hash → IPFS → Ethereum — all in one step</p>
            </div>
          </div>
        </div>

        {/* Process steps */}
        <div className="flex items-center gap-1 sm:gap-2 mb-6 sm:mb-8 animate-fade-up delay-100 overflow-x-auto scrollbar-none" style={{ opacity: 0 }}>
          {[
            { label: 'Upload', icon: '📄', done: !!file },
            { label: 'SHA-256', icon: '#️⃣', done: false },
            { label: 'IPFS', icon: '🌐', done: false },
            { label: 'Blockchain', icon: '⛓️', done: false },
          ].map((step, i) => (
            <div key={step.label} className="flex items-center gap-1 sm:gap-2 flex-1 shrink-0 min-w-0">
              <div className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                step.done ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800/60 text-slate-500 border border-slate-700/50'
              }`}>
                <span>{step.icon}</span>
                <span className="hidden xs:inline sm:inline">{step.label}</span>
              </div>
              {i < 3 && <div className="flex-1 h-px bg-slate-800 min-w-2" />}
            </div>
          ))}
        </div>

        <form onSubmit={handle} className="space-y-5 animate-fade-up delay-200" style={{ opacity: 0 }}>
          {/* Drop zone */}
          <div
            onDrop={onDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
              dragging
                ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
                : file
                ? 'border-green-500/50 bg-green-500/5'
                : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/30'
            }`}>
            <input ref={fileRef} type="file" className="hidden" onChange={e => setFile(e.target.files?.[0] || null)} />
            {file ? (
              <div className="flex items-center justify-center gap-4">
                <div className="w-12 h-12 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-400" />
                </div>
                <div className="text-left flex-1">
                  <div className="text-white font-semibold truncate">{file.name}</div>
                  <div className="text-slate-400 text-sm">{(file.size / 1024).toFixed(1)} KB · Ready to upload</div>
                </div>
                <button type="button" onClick={e => { e.stopPropagation(); setFile(null); }}
                  className="w-8 h-8 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-lg flex items-center justify-center text-red-400 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="w-16 h-16 bg-slate-800/60 border border-slate-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload className={`w-8 h-8 transition-colors ${dragging ? 'text-cyan-400' : 'text-slate-500'}`} />
                </div>
                <p className="text-slate-200 font-semibold mb-1">
                  {dragging ? 'Drop it here!' : 'Drop file here or click to browse'}
                </p>
                <p className="text-slate-500 text-sm">PDF, DOCX, PNG, JPG, ZIP — max 50MB</p>
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Document Title *</label>
            <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all hover:border-slate-600"
              placeholder="Degree Certificate — IIT BHU 2024" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Description <span className="text-slate-600 font-normal">(optional)</span></label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm placeholder-slate-500 input-glow transition-all resize-none hover:border-slate-600"
              placeholder="Brief description of this document..." />
          </div>

          {/* Type + Expiry */}
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Document Type</label>
              <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm input-glow transition-all hover:border-slate-600">
                {DOC_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Expiry Date <span className="text-slate-600 font-normal">(opt.)</span></label>
              <input type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                className="w-full bg-slate-900/80 border border-slate-700 text-white rounded-xl px-4 py-3.5 text-sm input-glow transition-all hover:border-slate-600" />
            </div>
          </div>

          {/* Public toggle */}
          <label className="flex items-center gap-3 cursor-pointer glass-card rounded-xl px-4 py-3.5">
            <div className="relative">
              <input type="checkbox" checked={form.isPublic} onChange={e => setForm({ ...form, isPublic: e.target.checked })}
                className="sr-only" />
              <div className={`w-11 h-6 rounded-full transition-all duration-200 ${form.isPublic ? 'bg-cyan-500' : 'bg-slate-700'}`} />
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${form.isPublic ? 'translate-x-5' : ''}`} />
            </div>
            <div>
              <div className="text-sm font-medium text-slate-200">Make publicly verifiable</div>
              <div className="text-xs text-slate-500">Anyone can verify this document without logging in</div>
            </div>
            <Globe className={`w-4 h-4 ml-auto transition-colors ${form.isPublic ? 'text-cyan-400' : 'text-slate-600'}`} />
          </label>

          {/* Submit */}
          <button type="submit" disabled={loading || !file}
            className="w-full btn-primary py-4 rounded-2xl font-bold text-white text-base disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-xl shadow-cyan-500/20">
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="relative z-10">Uploading & Anchoring on Blockchain...</span>
              </>
            ) : (
              <>
                <Lock className="w-5 h-5 relative z-10" />
                <span className="relative z-10">Upload & Secure Document</span>
                <ArrowRight className="w-5 h-5 relative z-10" />
              </>
            )}
          </button>
        </form>

        {/* Trust indicators */}
        <div className="flex items-center justify-center gap-6 mt-6 text-xs text-slate-600">
          <span className="flex items-center gap-1.5"><Hash className="w-3 h-3 text-violet-500/70" /> SHA-256 Hashed</span>
          <span className="flex items-center gap-1.5"><Globe className="w-3 h-3 text-blue-500/70" /> IPFS Stored</span>
          <span className="flex items-center gap-1.5"><Lock className="w-3 h-3 text-green-500/70" /> Ethereum Anchored</span>
        </div>
      </div>
    </div>
  );
}

function ResultRow({ icon, label, value, mono = false, small = false, highlight = false }: {
  icon: React.ReactNode; label: string; value: string; mono?: boolean; small?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <div className="text-slate-500 text-xs mb-0.5">{label}</div>
        <div className={`break-all ${mono ? 'font-mono' : ''} ${small ? 'text-xs' : 'text-sm'} ${highlight ? 'text-cyan-400 font-black tracking-[0.2em] text-xl' : 'text-white'}`}>
          {value}
        </div>
      </div>
    </div>
  );
}
