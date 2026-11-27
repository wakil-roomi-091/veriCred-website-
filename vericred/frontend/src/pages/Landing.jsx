import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Building2,
  GraduationCap,
  Search,
  Lock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  FileText,
  QrCode,
  Layers,
  ChevronRight,
} from "lucide-react";

export const Landing = () => {
  const navigate = useNavigate();
  const [quickSearchId, setQuickSearchId] = useState("");

  const handleQuickVerify = (e) => {
    e.preventDefault();
    if (quickSearchId.trim()) {
      navigate(`/verify/${quickSearchId.trim()}`);
    } else {
      navigate("/verify/CRED-0001");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Executive Hero */}
      <section className="max-w-4xl mx-auto text-center space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Base Sepolia Testnet · ERC-5192 Soulbound Token Standard
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
          Tamper-Proof Academic Credentials <br className="hidden sm:block" />
          Verified on the Blockchain
        </h1>

        <p className="text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
          VeriCred allows universities and event organizers to issue cryptographically verifiable, non-transferable certificates (SBTs) directly to student wallets. Anyone can verify credential authenticity in real-time without middle-tier registrar delays.
        </p>

        {/* Quick Instant Verification Search Bar */}
        <div className="max-w-lg mx-auto pt-2">
          <form onSubmit={handleQuickVerify} className="flex gap-2 p-1.5 rounded-lg bg-slate-900 border border-slate-700 shadow-sm">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickSearchId}
                onChange={(e) => setQuickSearchId(e.target.value)}
                placeholder="Enter Credential ID to verify (e.g. CRED-0001)"
                className="w-full pl-9 pr-3 py-2 bg-transparent text-xs text-white placeholder-slate-500 focus:outline-none font-mono"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition"
            >
              Verify
            </button>
          </form>
          <div className="flex items-center justify-center gap-2 pt-2 text-[11px] text-slate-400">
            <span>Quick test:</span>
            <button
              onClick={() => navigate("/verify/CRED-0001")}
              className="text-blue-400 hover:underline font-mono"
            >
              CRED-0001 (Ahmed Khan)
            </button>
          </div>
        </div>
      </section>

      {/* 3 Core Portals (Role Entry Points) */}
      <section className="grid md:grid-cols-3 gap-6">
        {/* Portal 1: University */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">1. University Portal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Academic authorities manage courses, bind student identity to public wallets, issue non-transferable credentials, and manage on-chain revocations.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> Authorized institution authentication
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> One-click SBT credential minting
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" /> On-chain revocation audit trail
              </li>
            </ul>
          </div>
          <Link
            to="/university"
            className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition"
          >
            <span>Open University Portal</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>

        {/* Portal 2: Student */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">2. Student Portal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Graduates and workshop attendees view their permanent academic achievements, export print-ready certificates, and share verification QR codes.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> MetaMask wallet authentication
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> High-resolution certificate viewer
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> Non-transferable token lock proof
              </li>
            </ul>
          </div>
          <Link
            to="/student"
            className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition"
          >
            <span>Open Student Portal</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>

        {/* Portal 3: Public Verifier */}
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">3. Public Verification</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Employers, recruiters, and background auditors verify credential authenticity directly against the smart contract. Zero login or crypto wallet required.
            </p>
            <ul className="text-xs text-slate-300 space-y-1.5 pt-1">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Zero registration & zero fees
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Instant on-chain status query
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Dynamic QR code support
              </li>
            </ul>
          </div>
          <Link
            to="/verify"
            className="flex items-center justify-between px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-white transition"
          >
            <span>Open Verification Portal</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </section>

      {/* Why Soulbound Tokens Matter (Comparison Table) */}
      <section className="rounded-xl bg-slate-900 border border-slate-800 p-8 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">Why Soulbound Tokens (SBTs) for Credentials?</h2>
          <p className="text-xs text-slate-400">
            Standard NFTs can be sold or traded on secondary marketplaces. Soulbound Tokens are permanently bound to the student's identity.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-mono">
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-4">Traditional PDF / Paper</th>
                <th className="py-3 px-4">Standard NFT (ERC-721)</th>
                <th className="py-3 px-4 text-blue-400">VeriCred SBT (ERC-5192)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-300">
              <tr>
                <td className="py-3 px-4 font-medium text-white">Transferability</td>
                <td className="py-3 px-4 text-slate-400">Shareable file (trivially copied)</td>
                <td className="py-3 px-4 text-red-400">Transferable / Can be sold</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">Strictly Non-Transferable (Locked)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Tamper Resistance</td>
                <td className="py-3 px-4 text-red-400">Vulnerable to Photoshop fraud</td>
                <td className="py-3 px-4 text-emerald-400">Cryptographically secure</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">Cryptographically secure</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Verification Speed</td>
                <td className="py-3 px-4 text-red-400">Days to weeks (manual registrar)</td>
                <td className="py-3 px-4 text-emerald-400">Instant (seconds)</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">Instant (&lt; 2 seconds)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">On-Chain Revocation</td>
                <td className="py-3 px-4 text-slate-400">No public registry</td>
                <td className="py-3 px-4 text-slate-400">Requires burning token</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">Immutable Status Flag + Audit Log</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-white">Student Privacy</td>
                <td className="py-3 px-4 text-slate-400">Full PII exposed on paper</td>
                <td className="py-3 px-4 text-amber-400">Often leaks metadata on IPFS</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">Zero Sensitive PII On-Chain</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Technical Specifications Bar */}
      <section className="grid sm:grid-cols-4 gap-4 p-6 rounded-xl bg-slate-900 border border-slate-800 text-xs">
        <div>
          <span className="text-slate-500 block uppercase font-mono text-[10px]">Consensus Layer</span>
          <span className="font-semibold text-white">Base Sepolia (EVM)</span>
        </div>
        <div>
          <span className="text-slate-500 block uppercase font-mono text-[10px]">Chain ID</span>
          <span className="font-mono text-white">84532</span>
        </div>
        <div>
          <span className="text-slate-500 block uppercase font-mono text-[10px]">Token Standard</span>
          <span className="font-mono text-white">EIP-5192 / ERC-721</span>
        </div>
        <div>
          <span className="text-slate-500 block uppercase font-mono text-[10px]">Verification Query</span>
          <span className="font-semibold text-emerald-400">Direct Public JSON-RPC</span>
        </div>
      </section>
    </div>
  );
};
