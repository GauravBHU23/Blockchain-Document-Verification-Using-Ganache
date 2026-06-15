import { Link } from 'react-router-dom';
import { Shield, Lock, FileCheck, Eye, Zap, Globe, ArrowRight, Check } from 'lucide-react';

const features = [
  { icon: <Shield className="w-5 h-5" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/20', glow: 'hover:shadow-cyan-500/20', title: 'Blockchain Anchored', desc: 'Every document hash stored on Ethereum — immutable, permanent, tamper-proof.' },
  { icon: <Lock className="w-5 h-5" />, color: 'text-violet-400', bg: 'bg-violet-400/10 border-violet-400/20', glow: 'hover:shadow-violet-500/20', title: 'Smart Access Control', desc: 'Grant or revoke company access in real-time. Every permission tracked on-chain.' },
  { icon: <FileCheck className="w-5 h-5" />, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20', glow: 'hover:shadow-green-500/20', title: 'Instant Verification', desc: 'QR scan or verification code — anyone can verify authenticity in seconds.' },
  { icon: <Eye className="w-5 h-5" />, color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20', glow: 'hover:shadow-amber-500/20', title: 'Immutable Audit Trail', desc: 'Every view, upload, and permission change logged permanently.' },
  { icon: <Zap className="w-5 h-5" />, color: 'text-pink-400', bg: 'bg-pink-400/10 border-pink-400/20', glow: 'hover:shadow-pink-500/20', title: 'IPFS Decentralized', desc: 'Files stored on IPFS — no single point of failure, always available.' },
  { icon: <Globe className="w-5 h-5" />, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20', glow: 'hover:shadow-blue-500/20', title: 'Enterprise Grade', desc: 'JWT auth, rate limiting, Clean Architecture — fully production ready.' },
];

const workflow = [
  { num: '01', emoji: '📄', title: 'Upload', desc: 'Any PDF, certificate or contract', color: 'from-cyan-500 to-cyan-600' },
  { num: '02', emoji: '🔐', title: 'Hash', desc: 'SHA-256 fingerprint instantly', color: 'from-violet-500 to-violet-600' },
  { num: '03', emoji: '⛓️', title: 'Anchor', desc: 'Stored on Ethereum blockchain', color: 'from-pink-500 to-pink-600' },
  { num: '04', emoji: '✅', title: 'Verify', desc: 'QR code — verify forever', color: 'from-green-500 to-green-600' },
];

const trustedBy = ['HDFC Bank', 'Infosys', 'TCS', 'Wipro', 'IIT Delhi', 'AIIMS'];

export default function Landing() {
  return (
    <div className="min-h-screen bg-grid">

      {/* ── Hero ── */}
      <section className="relative pt-20 sm:pt-28 pb-14 sm:pb-24 px-4 sm:px-6 overflow-hidden">
        {/* Orbs — smaller on mobile */}
        <div className="absolute top-0 left-1/4 w-52 sm:w-96 h-52 sm:h-96 bg-cyan-500/15 rounded-full blur-3xl animate-pulse-glow pointer-events-none" />
        <div className="absolute top-20 right-1/4 w-40 sm:w-80 h-40 sm:h-80 bg-violet-500/15 rounded-full blur-3xl animate-pulse-glow pointer-events-none" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-0 left-1/2 w-32 sm:w-64 h-32 sm:h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 glass border border-cyan-500/30 text-cyan-300 px-3 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium mb-5 sm:mb-8 animate-fade-up">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping-slow absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="hidden sm:inline">Blockchain-Powered Enterprise Document Verification</span>
            <span className="sm:hidden">Blockchain Document Verification</span>
          </div>

          {/* Heading — scales from 44px on 320px screen to 96px on xl */}
          <h1 className="text-[2.75rem] sm:text-6xl md:text-7xl lg:text-8xl font-black mb-4 sm:mb-6 leading-none animate-fade-up delay-100" style={{ opacity: 0 }}>
            <span className="gradient-text">SecureChain</span>
          </h1>

          <p className="text-sm sm:text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto mb-3 leading-relaxed px-2 animate-fade-up delay-200" style={{ opacity: 0 }}>
            Every document <span className="text-cyan-400 font-semibold">hashed</span>,
            every access <span className="text-violet-400 font-semibold">controlled</span>,
            every audit trail <span className="text-pink-400 font-semibold">immutable</span>.
          </p>
          <p className="text-slate-500 text-xs sm:text-base mb-7 sm:mb-12 px-4 animate-fade-up delay-300" style={{ opacity: 0 }}>
            The platform banks, fintech &amp; HR companies trust for document verification.
          </p>

          {/* CTAs — full width on mobile, inline on sm */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-10 sm:mb-16 px-4 sm:px-0 animate-fade-up delay-400" style={{ opacity: 0 }}>
            <Link to="/register"
              className="btn-primary px-7 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-lg text-white shadow-2xl shadow-cyan-500/30 flex items-center justify-center gap-2">
              <span>Start Free Today</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
            </Link>
            <Link to="/verify"
              className="glass border border-slate-700 hover:border-cyan-500/50 text-slate-200 hover:text-white px-7 sm:px-10 py-3.5 sm:py-4 rounded-2xl font-semibold text-sm sm:text-lg transition-all duration-300 flex items-center justify-center gap-2">
              <FileCheck className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
              Verify a Document
            </Link>
          </div>

          {/* Blockchain visual */}
          <div className="animate-fade-up delay-500" style={{ opacity: 0 }}>
            <BlockchainVisual />
          </div>
        </div>
      </section>

      {/* ── Trusted by ── */}
      <section className="py-7 sm:py-10 border-y border-slate-800/50">
        <p className="text-center text-slate-600 text-xs uppercase tracking-widest mb-4 sm:mb-6 px-4">Trusted by forward-thinking organizations</p>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 px-6">
          {trustedBy.map(name => (
            <span key={name} className="text-slate-500 font-semibold text-sm sm:text-lg hover:text-slate-300 transition-colors cursor-default">{name}</span>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-14 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <p className="text-cyan-400 text-xs uppercase tracking-widest font-semibold mb-2 sm:mb-3">How it works</p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
              Upload to <span className="gradient-text">verified</span> in seconds
            </h2>
            <p className="text-slate-400 text-xs sm:text-base max-w-xl mx-auto">Our 4-step blockchain anchoring process.</p>
          </div>

          {/* 2 col on mobile, 4 col on md */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            {workflow.map((step) => (
              <div key={step.num} className="glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6 text-center hover:scale-105 transition-transform duration-300">
                <div className={`w-11 h-11 sm:w-16 sm:h-16 bg-gradient-to-br ${step.color} rounded-xl sm:rounded-2xl flex items-center justify-center text-lg sm:text-2xl mx-auto mb-3 sm:mb-4 shadow-lg`}>
                  {step.emoji}
                </div>
                <div className="text-xs font-bold text-slate-600 mb-1 tracking-widest">{step.num}</div>
                <h3 className="font-bold text-white text-sm sm:text-base mb-1">{step.title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-14 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/0 via-cyan-950/10 to-slate-900/0 pointer-events-none" />
        <div className="max-w-6xl mx-auto relative">
          <div className="text-center mb-8 sm:mb-16">
            <p className="text-violet-400 text-xs uppercase tracking-widest font-semibold mb-2 sm:mb-3">Features</p>
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4">
              Built for <span className="gradient-text">enterprise</span>
            </h2>
            <p className="text-slate-400 text-xs sm:text-base max-w-xl mx-auto">Production-level security, scalability and compliance.</p>
          </div>

          {/* 1-col mobile → 2-col sm → 3-col md */}
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            {features.map((f, i) => (
              <div key={f.title}
                className={`glass-card rounded-xl sm:rounded-2xl p-4 sm:p-6 group cursor-default transition-all duration-300 hover:shadow-xl ${f.glow} animate-fade-up`}
                style={{ opacity: 0, animationDelay: `${i * 0.08}s` }}>
                <div className={`inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-xl ${f.bg} border ${f.color} mb-3 sm:mb-4`}>
                  {f.icon}
                </div>
                <h3 className="font-bold text-white text-sm sm:text-lg mb-1.5">{f.title}</h3>
                <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-10 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="gradient-border rounded-2xl sm:rounded-3xl p-px">
            <div className="bg-slate-950 rounded-2xl sm:rounded-3xl p-5 sm:p-12 grid grid-cols-3 gap-3 sm:gap-8 text-center">
              {[
                { value: 'SHA-256', label: 'Cryptographic Security', sub: 'Industry standard' },
                { value: '< 3s', label: 'Verification', sub: 'Blockchain to result' },
                { value: '100%', label: 'Tamper Detection', sub: 'Any change caught' },
              ].map(s => (
                <div key={s.value}>
                  <div className="text-xl sm:text-4xl font-black gradient-text mb-1 sm:mb-2">{s.value}</div>
                  <div className="text-white font-semibold text-xs sm:text-base mb-0.5 sm:mb-1 leading-tight">{s.label}</div>
                  <div className="text-slate-500 text-xs hidden sm:block">{s.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Tech stack ── */}
      <section className="py-10 sm:py-20 px-4 sm:px-6 border-t border-slate-800/50">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-slate-600 text-xs uppercase tracking-widest mb-5 sm:mb-8">Powered by</p>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
            {[
              { name: 'ASP.NET Core 8', color: 'border-violet-500/30 text-violet-300 bg-violet-500/5' },
              { name: 'Ethereum', color: 'border-blue-500/30 text-blue-300 bg-blue-500/5' },
              { name: 'Solidity', color: 'border-gray-500/30 text-gray-300 bg-gray-500/5' },
              { name: 'IPFS', color: 'border-cyan-500/30 text-cyan-300 bg-cyan-500/5' },
              { name: 'Ganache', color: 'border-amber-500/30 text-amber-300 bg-amber-500/5' },
              { name: 'SQLite / SQL Server', color: 'border-green-500/30 text-green-300 bg-green-500/5' },
              { name: 'JWT Auth', color: 'border-pink-500/30 text-pink-300 bg-pink-500/5' },
              { name: 'Docker', color: 'border-blue-400/30 text-blue-200 bg-blue-400/5' },
              { name: 'Clean Architecture', color: 'border-slate-500/30 text-slate-300 bg-slate-500/5' },
            ].map(t => (
              <span key={t.name} className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl border text-xs sm:text-sm font-medium ${t.color}`}>
                {t.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-14 sm:py-24 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/30 via-slate-950 to-violet-950/30 pointer-events-none" />
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white mb-4">
            Ready to secure your
            <br />
            <span className="gradient-text">documents forever?</span>
          </h2>
          <p className="text-slate-400 text-sm sm:text-lg mb-7 sm:mb-10">Free forever. No credit card. No gas fees on local demo.</p>
          <Link to="/register"
            className="btn-primary px-8 sm:px-12 py-3.5 sm:py-5 rounded-2xl font-bold text-base sm:text-xl text-white shadow-2xl shadow-violet-500/30 inline-flex items-center gap-2 sm:gap-3">
            <span>Get Started Free</span>
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 relative z-10" />
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-6 sm:mt-8 text-slate-500 text-xs sm:text-sm">
            {['No credit card', 'Blockchain secured', 'Open source'].map(t => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-green-500" />{t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-6 sm:py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 text-slate-400 mb-1.5">
          <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
          <span className="font-bold text-white text-sm sm:text-base">SecureChain</span>
        </div>
        <p className="text-slate-600 text-xs sm:text-sm">Blockchain Document Verification Platform © 2026</p>
      </footer>
    </div>
  );
}

/* ── Blockchain Visual ── */
function BlockchainVisual() {
  const blocks = [
    { id: '#44891', hash: 'a92f8x73...', label: 'Certificate' },
    { id: '#44892', hash: 'b17c3k91...', label: 'Contract' },
    { id: '#44893', hash: 'f83m2p55...', label: 'License' },
  ];

  return (
    <div className="glass border border-slate-700/50 rounded-2xl sm:rounded-3xl p-4 sm:p-8 max-w-3xl mx-auto">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 sm:gap-2 mb-4 sm:mb-6">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
        <span className="ml-2 text-slate-600 text-xs font-mono hidden sm:inline">ethereum • ganache:7545</span>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="animate-ping-slow inline-flex h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full bg-green-400 opacity-75" />
          <span className="text-green-400 text-xs">Live</span>
        </div>
      </div>

      {/* Blocks — horizontal scroll on mobile */}
      <div className="flex items-stretch gap-2 sm:gap-3 overflow-x-auto pb-2 sm:pb-0 snap-x snap-mandatory">
        {blocks.map((block, i) => (
          <div key={block.id} className="flex items-center gap-2 shrink-0 sm:flex-1 snap-start">
            <div className={`glass-card rounded-xl p-3 sm:p-4 text-left w-[9.5rem] sm:w-auto animate-float${i === 1 ? '-delay' : i === 2 ? '-delay2' : ''}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-cyan-400 font-bold">Block {block.id}</span>
                <span className="text-xs bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full shrink-0 ml-1">✓</span>
              </div>
              <div className="text-xs text-slate-600 mb-0.5">Hash:</div>
              <div className="text-xs font-mono text-violet-400 truncate">{block.hash}</div>
              <div className="text-xs text-slate-600 mt-2">Doc: <span className="text-slate-300">{block.label}</span></div>
            </div>
            {i < blocks.length - 1 && (
              <div className="text-slate-700 font-bold text-sm sm:text-xl shrink-0">→</div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-1 text-xs text-slate-600">
        <span>Network: Ethereum</span>
        <span className="hidden sm:inline">Gas: 942,881</span>
        <span className="font-mono">0xe78A0F7E...</span>
      </div>
    </div>
  );
}
