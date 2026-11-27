import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context";
import {
  ShieldCheck,
  Wallet,
  ExternalLink,
  AlertTriangle,
  Building2,
  GraduationCap,
  Search,
  CheckCircle2,
  ChevronDown,
  Info,
} from "lucide-react";

export const Navbar = () => {
  const { account, isConnecting, isBaseSepolia, connectWallet, switchNetworkToBaseSepolia } = useWeb3();
  const location = useLocation();
  const [showDemoMenu, setShowDemoMenu] = useState(false);

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/95 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Identity */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="text-base font-semibold text-white tracking-tight">VeriCred</span>
                  <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    SBT Registry
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-normal">Verifiable Academic Credentials</span>
              </div>
            </Link>

            {/* Main Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1">
              <Link
                to="/"
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  isActive("/")
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                Overview
              </Link>
              <Link
                to="/university"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  isActive("/university")
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Building2 className="w-3.5 h-3.5 text-blue-400" />
                University Portal
              </Link>
              <Link
                to="/student"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  isActive("/student")
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                Student Portal
              </Link>
              <Link
                to="/verify"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition ${
                  isActive("/verify")
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                }`}
              >
                <Search className="w-3.5 h-3.5 text-emerald-400" />
                Public Verification
              </Link>
            </nav>
          </div>

          {/* Right Action Section */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Helper Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowDemoMenu(!showDemoMenu)}
                className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700/80 text-xs font-medium transition"
              >
                <Info className="w-3.5 h-3.5 text-blue-400" />
                Demo Credentials
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {showDemoMenu && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg bg-slate-900 border border-slate-700 shadow-xl p-3 space-y-2 z-50 text-xs text-slate-300">
                  <div className="font-semibold text-white border-b border-slate-800 pb-1.5 flex items-center justify-between">
                    <span>Quick Demo Accounts</span>
                    <span className="text-[10px] text-slate-500 font-mono">Pre-loaded</span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">University Admin (GIKI):</p>
                    <div className="p-1.5 rounded bg-slate-800 font-mono text-[10px] select-all text-slate-200">
                      admin@giki.edu.pk / Password123!
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[11px] font-medium text-slate-400">Sample Credential ID:</p>
                    <Link
                      to="/verify/CRED-0001"
                      onClick={() => setShowDemoMenu(false)}
                      className="block p-1.5 rounded bg-slate-800 font-mono text-[10px] text-blue-400 hover:underline"
                    >
                      CRED-0001 (Click to Verify)
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Network & Wallet Controls */}
            {account && !isBaseSepolia && (
              <button
                onClick={switchNetworkToBaseSepolia}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-medium hover:bg-amber-500/20 transition"
                title="Click to switch MetaMask to Base Sepolia Testnet"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Switch Network</span>
              </button>
            )}

            {account ? (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Base Sepolia
                </span>

                <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 border border-slate-700 text-slate-200 text-xs font-mono">
                  <Wallet className="w-3.5 h-3.5 text-slate-400" />
                  <span>{account.slice(0, 6)}...{account.slice(-4)}</span>
                </div>
              </div>
            ) : (
              <button
                onClick={connectWallet}
                disabled={isConnecting}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium shadow-sm transition active:scale-98"
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
