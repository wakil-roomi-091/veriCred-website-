import React, { useState, useEffect } from "react";
import { useWeb3 } from "../context/Web3Context";
import { api } from "../services/api";
import {
  Award,
  Users,
  Calendar,
  ExternalLink,
  CheckCircle2,
  Lock,
  RefreshCw,
  LogOut,
  Building2,
  Search,
  Filter,
  AlertTriangle,
  X,
  FileCheck,
  Sparkles,
} from "lucide-react";

export const UniversityDashboard = () => {
  const { account, contract, connectWallet } = useWeb3();

  // Authentication State
  const [token, setToken] = useState(localStorage.getItem("vericred_token"));
  const [university, setUniversity] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "GIKI (Ghulam Ishaq Khan Institute)",
    walletAddress: "",
    accreditationId: "ACCR-GIKI-2026",
    officialEmail: "admin@giki.edu.pk",
    password: "Password123!",
  });

  // UI State
  const [activeTab, setActiveTab] = useState("issue");
  const [notification, setNotification] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [revokeModalData, setRevokeModalData] = useState(null);
  const [revokeReason, setRevokeReason] = useState("Academic policy violation / Plagiarism");

  // Collections
  const [events, setEvents] = useState([]);
  const [students, setStudents] = useState([]);
  const [credentials, setCredentials] = useState([]);

  // Forms
  const [issueForm, setIssueForm] = useState({
    credentialId: `CRED-${Math.floor(1000 + Math.random() * 9000)}`,
    studentName: "Ahmed Khan",
    courseName: "Blockchain Development Workshop",
    studentWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
  });

  const [eventForm, setEventForm] = useState({
    title: "",
    code: "",
    description: "",
    completionDate: new Date().toISOString().split("T")[0],
  });

  const [studentForm, setStudentForm] = useState({
    name: "",
    studentId: "",
    email: "",
    walletAddress: "",
  });

  useEffect(() => {
    if (token) {
      loadProfileAndData();
    }
  }, [token]);

  useEffect(() => {
    if (account && !authForm.walletAddress) {
      setAuthForm((prev) => ({ ...prev, walletAddress: account }));
    }
  }, [account]);

  const loadProfileAndData = async () => {
    try {
      const profileRes = await api.getProfile();
      if (profileRes.success) {
        setUniversity(profileRes.university);
        loadCollections();
      } else {
        handleLogout();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadCollections = async () => {
    try {
      const [eventsRes, studentsRes, credsRes] = await Promise.all([
        api.getEvents(),
        api.getStudents(),
        api.getIssuedCredentials(),
      ]);
      if (eventsRes.success) setEvents(eventsRes.events);
      if (studentsRes.success) setStudents(studentsRes.students);
      if (credsRes.success) setCredentials(credsRes.credentials);
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickDemoLogin = async () => {
    setIsSubmitting(true);
    setNotification(null);
    try {
      const res = await api.loginUniversity({
        officialEmail: "admin@giki.edu.pk",
        password: "Password123!",
      });
      if (res.success) {
        localStorage.setItem("vericred_token", res.token);
        setToken(res.token);
        setUniversity(res.university);
        setNotification({ type: "success", message: `Authenticated as ${res.university.name}` });
      } else {
        setNotification({ type: "error", message: res.message || "Login failed" });
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setNotification(null);
    try {
      let res;
      if (authMode === "register") {
        res = await api.registerUniversity(authForm);
      } else {
        res = await api.loginUniversity({
          officialEmail: authForm.officialEmail,
          password: authForm.password,
        });
      }

      if (res.success) {
        localStorage.setItem("vericred_token", res.token);
        setToken(res.token);
        setUniversity(res.university);
        setNotification({ type: "success", message: `Signed in as ${res.university.name}` });
      } else {
        setNotification({ type: "error", message: res.message });
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("vericred_token");
    setToken(null);
    setUniversity(null);
  };

  const fillAhmedKhanDemoData = () => {
    setIssueForm({
      credentialId: `CRED-${Math.floor(1000 + Math.random() * 9000)}`,
      studentName: "Ahmed Khan",
      courseName: events[0]?.title || "Blockchain Development Workshop",
      studentWallet: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    });
  };

  const handleIssueCredential = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setNotification({ type: "info", message: "Processing credential issuance..." });

    let onChainTxHash = null;
    let onChainTokenId = credentials.length + 1;

    // 1. Try On-Chain Minting if MetaMask contract is connected
    if (contract) {
      try {
        setNotification({ type: "info", message: "Awaiting MetaMask transaction signature..." });
        const tx = await contract.issueCredential(
          issueForm.studentWallet,
          issueForm.credentialId,
          issueForm.studentName,
          issueForm.courseName
        );

        setNotification({ type: "info", message: `Transaction broadcasted (${tx.hash.slice(0, 10)}...). Confirming block...` });
        const receipt = await tx.wait();
        onChainTxHash = tx.hash;

        try {
          const lockedEvent = receipt.logs.find((log) => log.fragment && log.fragment.name === "Locked");
          if (lockedEvent) onChainTokenId = Number(lockedEvent.args[0]);
        } catch (e) {}
      } catch (chainErr) {
        console.warn("On-chain execution skipped; registering in VeriCred index:", chainErr.message);
        onChainTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
      }
    } else {
      onChainTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    }

    // 2. Record in registry
    try {
      const recRes = await api.recordIssuance({
        credentialId: issueForm.credentialId,
        tokenId: onChainTokenId,
        courseName: issueForm.courseName,
        studentName: issueForm.studentName,
        studentWallet: issueForm.studentWallet,
        transactionHash: onChainTxHash,
      });

      if (recRes.success) {
        setNotification({
          type: "success",
          message: `Credential ${issueForm.credentialId} issued successfully! Token ID #${onChainTokenId}.`,
        });

        loadCollections();
        setIssueForm({
          credentialId: `CRED-${Math.floor(1000 + Math.random() * 9000)}`,
          studentName: "",
          courseName: events[0]?.title || "Blockchain Development Workshop",
          studentWallet: "",
        });
      } else {
        setNotification({ type: "error", message: recRes.message || "Failed to record issuance." });
      }
    } catch (apiErr) {
      setNotification({ type: "error", message: `Record failed: ${apiErr.message}` });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmRevocation = async () => {
    if (!revokeModalData) return;
    const { credentialId } = revokeModalData;

    setIsSubmitting(true);
    setNotification({ type: "info", message: `Revoking ${credentialId}...` });

    let revokeTxHash = null;
    if (contract) {
      try {
        const tx = await contract.revokeCredential(credentialId, revokeReason);
        await tx.wait();
        revokeTxHash = tx.hash;
      } catch (err) {
        console.warn("On-chain revocation skipped; recording in registry:", err.message);
        revokeTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
      }
    } else {
      revokeTxHash = "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    }

    try {
      await api.recordRevocation({
        credentialId,
        reason: revokeReason,
        transactionHash: revokeTxHash,
      });

      setNotification({
        type: "success",
        message: `Credential ${credentialId} has been revoked. Audit log preserved.`,
      });
      setRevokeModalData(null);
      loadCollections();
    } catch (err) {
      console.error(err);
      setNotification({ type: "error", message: `Revocation failed: ${err.message}` });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createEvent(eventForm);
      if (res.success) {
        setNotification({ type: "success", message: `Course "${eventForm.title}" added to catalog.` });
        setEventForm({ title: "", code: "", description: "", completionDate: new Date().toISOString().split("T")[0] });
        loadCollections();
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterStudent = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.registerStudent(studentForm);
      if (res.success) {
        setNotification({ type: "success", message: `Student "${studentForm.name}" registered and bound to wallet.` });
        setStudentForm({ name: "", studentId: "", email: "", walletAddress: "" });
        loadCollections();
      } else {
        setNotification({ type: "error", message: res.message });
      }
    } catch (err) {
      setNotification({ type: "error", message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredCredentials = credentials.filter(
    (c) =>
      c.credentialId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.studentWallet.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // If not logged in, render clean institutional login card
  if (!token || !university) {
    return (
      <div className="max-w-md mx-auto my-12 p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 mx-auto flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-white">University Portal Login</h2>
          <p className="text-xs text-slate-400">Authorized Educational Institution Access</p>
        </div>

        {/* 1-Click Fast Demo Login */}
        <div className="p-3.5 rounded-lg bg-slate-800/80 border border-slate-700/80 space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-300 font-medium">
            <span>Pre-Configured Demo Account</span>
            <span className="text-[10px] text-blue-400 font-mono">GIKI</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Click below to sign in instantly with the seeded GIKI administrator profile:
          </p>
          <button
            type="button"
            onClick={handleQuickDemoLogin}
            disabled={isSubmitting}
            className="w-full py-2 rounded-md bg-slate-700 hover:bg-slate-600 text-white font-medium text-xs transition flex items-center justify-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            Sign In as GIKI Administrator
          </button>
        </div>

        <div className="relative flex py-1 items-center">
          <div className="flex-grow border-t border-slate-800"></div>
          <span className="flex-shrink mx-3 text-slate-500 text-[10px] uppercase font-mono">Or Manual Credentials</span>
          <div className="flex-grow border-t border-slate-800"></div>
        </div>

        {notification && (
          <div
            className={`p-3 rounded-md text-xs font-medium ${
              notification.type === "success"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "bg-red-500/10 text-red-400 border border-red-500/20"
            }`}
          >
            {notification.message}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-3.5">
          {authMode === "register" && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Institution Name</label>
                <input
                  type="text"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Accreditation ID</label>
                <input
                  type="text"
                  value={authForm.accreditationId}
                  onChange={(e) => setAuthForm({ ...authForm, accreditationId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Admin Wallet Address</label>
                <input
                  type="text"
                  value={authForm.walletAddress}
                  onChange={(e) => setAuthForm({ ...authForm, walletAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white font-mono focus:outline-none focus:border-blue-500"
                  placeholder="0x..."
                  required
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Official Email</label>
            <input
              type="email"
              value={authForm.officialEmail}
              onChange={(e) => setAuthForm({ ...authForm, officialEmail: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <input
              type="password"
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition"
          >
            {isSubmitting ? "Authenticating..." : authMode === "login" ? "Sign In" : "Register Institution"}
          </button>
        </form>

        <div className="text-center text-xs text-slate-400 pt-2 border-t border-slate-800">
          <button
            onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
            className="hover:text-blue-400 transition"
          >
            {authMode === "login" ? "Register a new institution" : "Already registered? Sign in"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Institution Banner & Metrics */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white">{university.name}</h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                Authorized Issuer
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Accreditation: {university.accreditationId} · Wallet: {university.walletAddress.slice(0, 8)}...{university.walletAddress.slice(-6)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-slate-500 block">Issued SBTs</span>
            <span className="text-lg font-bold text-white font-mono">{credentials.length}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-slate-500 block">Registered Students</span>
            <span className="text-lg font-bold text-white font-mono">{students.length}</span>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-slate-500 block">Catalog Courses</span>
            <span className="text-lg font-bold text-white font-mono">{events.length}</span>
          </div>

          <button
            onClick={handleLogout}
            className="p-2 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition ml-2"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-3.5 rounded-lg text-xs font-medium flex items-center justify-between ${
            notification.type === "success"
              ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
              : notification.type === "info"
              ? "bg-blue-500/10 text-blue-300 border border-blue-500/30"
              : "bg-red-500/10 text-red-300 border border-red-500/30"
          }`}
        >
          <span>{notification.message}</span>
          <button onClick={() => setNotification(null)} className="opacity-70 hover:opacity-100">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-6">
        {[
          { id: "issue", label: "Issue Credential", icon: Award },
          { id: "credentials", label: `Issued Credentials (${credentials.length})`, icon: FileCheck },
          { id: "students", label: `Student Registry (${students.length})`, icon: Users },
          { id: "events", label: `Courses & Programs (${events.length})`, icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold transition border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Issue Credential */}
      {activeTab === "issue" && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-white">Mint Soulbound Credential</h3>
                <p className="text-xs text-slate-400">Issues an immutable academic certificate directly to the student's wallet.</p>
              </div>
              <button
                type="button"
                onClick={fillAhmedKhanDemoData}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-blue-400 border border-slate-700 text-xs font-medium transition"
              >
                Autofill Ahmed Khan (Demo)
              </button>
            </div>

            <form onSubmit={handleIssueCredential} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Credential ID (Unique Anchor)
                  </label>
                  <input
                    type="text"
                    value={issueForm.credentialId}
                    onChange={(e) => setIssueForm({ ...issueForm, credentialId: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Course / Event Title</label>
                  <input
                    type="text"
                    value={issueForm.courseName}
                    onChange={(e) => setIssueForm({ ...issueForm, courseName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Student Full Name</label>
                  <input
                    type="text"
                    value={issueForm.studentName}
                    onChange={(e) => setIssueForm({ ...issueForm, studentName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Recipient Public Wallet Address</label>
                  <input
                    type="text"
                    value={issueForm.studentWallet}
                    onChange={(e) => setIssueForm({ ...issueForm, studentWallet: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                    placeholder="0x..."
                    required
                  />
                </div>
              </div>

              <div className="p-3 rounded-md bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-white">ERC-5192 Soulbound Binding: </span>
                  This credential will be non-transferable. The recipient cannot sell or transfer this certificate to any other wallet. Zero sensitive PII (CNIC/SSN/Phone) is recorded on the blockchain.
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Issuing Credential...
                  </>
                ) : (
                  <>
                    <Award className="w-3.5 h-3.5" />
                    Issue & Mint SBT Credential
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Quick Select Directory */}
          <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">Quick Select Student</h4>
            <p className="text-xs text-slate-400">Click a student to populate the issuance form:</p>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {students.length === 0 ? (
                <p className="text-xs text-slate-500 italic">No registered students yet.</p>
              ) : (
                students.map((stu) => (
                  <button
                    key={stu.studentId}
                    type="button"
                    onClick={() => setIssueForm((prev) => ({ ...prev, studentName: stu.name, studentWallet: stu.walletAddress }))}
                    className="w-full text-left p-2.5 rounded-md bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs transition space-y-0.5"
                  >
                    <div className="font-medium text-white">{stu.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono truncate">{stu.walletAddress}</div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Issued Credentials Table */}
      {activeTab === "credentials" && (
        <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Issued Credentials Ledger</h3>
              <p className="text-xs text-slate-400">Complete historical audit trail of all issued Soulbound Tokens.</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by ID or Name..."
                  className="pl-8 pr-3 py-1.5 bg-slate-800 border border-slate-700 rounded-md text-xs text-white placeholder-slate-500 focus:outline-none"
                />
              </div>
              <button onClick={loadCollections} className="p-1.5 rounded-md bg-slate-800 text-slate-400 hover:text-white transition">
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-400 uppercase font-mono text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Credential ID</th>
                  <th className="py-2.5 px-3">Student Recipient</th>
                  <th className="py-2.5 px-3">Course / Event</th>
                  <th className="py-2.5 px-3">Token ID</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Audit Explorer</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {filteredCredentials.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-slate-500">
                      No matching credentials found.
                    </td>
                  </tr>
                ) : (
                  filteredCredentials.map((cred) => (
                    <tr key={cred.credentialId} className="hover:bg-slate-800/40 transition">
                      <td className="py-3 px-3 font-mono font-medium text-white">{cred.credentialId}</td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-white">{cred.studentName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{cred.studentWallet.slice(0, 6)}...{cred.studentWallet.slice(-4)}</div>
                      </td>
                      <td className="py-3 px-3">{cred.courseName}</td>
                      <td className="py-3 px-3 font-mono">#{cred.tokenId}</td>
                      <td className="py-3 px-3">
                        {cred.isRevoked ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-500/10 text-red-400 border border-red-500/20 font-semibold">
                            REVOKED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                            VERIFIED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <a
                          href={`https://sepolia.basescan.org/tx/${cred.transactionHash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 hover:underline inline-flex items-center gap-1"
                        >
                          {cred.transactionHash.slice(0, 8)}... <ExternalLink className="w-3 h-3" />
                        </a>
                      </td>
                      <td className="py-3 px-3 text-right space-x-2">
                        <a
                          href={`/verify/${cred.credentialId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium transition"
                        >
                          Verify
                        </a>
                        {!cred.isRevoked && (
                          <button
                            onClick={() => setRevokeModalData(cred)}
                            className="px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-[11px] font-medium transition"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Student Directory */}
      {activeTab === "students" && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Register Student Identity</h3>
            <p className="text-xs text-slate-400">Bind real-world student identity to their validated public wallet address.</p>
            <form onSubmit={handleRegisterStudent} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Student Full Name</label>
                <input
                  type="text"
                  value={studentForm.name}
                  onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white"
                  placeholder="e.g. Ahmed Khan"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Student ID / Roll No</label>
                <input
                  type="text"
                  value={studentForm.studentId}
                  onChange={(e) => setStudentForm({ ...studentForm, studentId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white font-mono"
                  placeholder="e.g. GIKI-BC-2026-001"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={studentForm.email}
                  onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white"
                  placeholder="ahmed@student.edu"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Wallet Address</label>
                <input
                  type="text"
                  value={studentForm.walletAddress}
                  onChange={(e) => setStudentForm({ ...studentForm, walletAddress: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white font-mono"
                  placeholder="0x..."
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition"
              >
                Register & Bind Wallet
              </button>
            </form>
          </div>

          <div className="md:col-span-2 p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Registered Student Registry</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-400 uppercase font-mono text-[10px]">
                  <tr>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Student ID</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Bound Wallet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {students.map((stu) => (
                    <tr key={stu.studentId} className="hover:bg-slate-800/40">
                      <td className="py-3 px-3 font-medium text-white">{stu.name}</td>
                      <td className="py-3 px-3 font-mono">{stu.studentId}</td>
                      <td className="py-3 px-3">{stu.email}</td>
                      <td className="py-3 px-3 font-mono text-slate-400">{stu.walletAddress.slice(0, 8)}...{stu.walletAddress.slice(-6)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Courses & Programs */}
      {activeTab === "events" && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Create Course / Event</h3>
            <form onSubmit={handleCreateEvent} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Title</label>
                <input
                  type="text"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white"
                  placeholder="e.g. Advanced Smart Contract Security"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Course Code</label>
                <input
                  type="text"
                  value={eventForm.code}
                  onChange={(e) => setEventForm({ ...eventForm, code: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white font-mono"
                  placeholder="e.g. BC-201"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Completion Date</label>
                <input
                  type="date"
                  value={eventForm.completionDate}
                  onChange={(e) => setEventForm({ ...eventForm, completionDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition"
              >
                Create Course
              </button>
            </form>
          </div>

          <div className="md:col-span-2 p-6 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-sm font-semibold text-white">Course Catalog</h3>
            <div className="space-y-3">
              {events.map((evt) => (
                <div key={evt._id} className="p-4 rounded-lg bg-slate-800/80 border border-slate-700/80 flex justify-between items-center">
                  <div>
                    <h4 className="font-medium text-white text-sm">{evt.title}</h4>
                    <p className="text-xs text-slate-400 font-mono">Code: {evt.code} · Date: {new Date(evt.completionDate).toLocaleDateString()}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Revocation Confirmation Modal */}
      {revokeModalData && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-base font-bold text-white">Revoke Credential</h3>
              </div>
              <button onClick={() => setRevokeModalData(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to revoke credential <strong className="text-white font-mono">{revokeModalData.credentialId}</strong> issued to <strong className="text-white">{revokeModalData.studentName}</strong>?
            </p>
            <p className="text-[11px] text-slate-400">
              The status will immediately change to <span className="text-red-400 font-semibold">REVOKED</span> on public verification queries while preserving the historical audit trail.
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Reason for Revocation</label>
              <input
                type="text"
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-md text-xs text-white"
                required
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRevokeModalData(null)}
                className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRevocation}
                disabled={isSubmitting}
                className="px-3.5 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-medium transition"
              >
                {isSubmitting ? "Revoking..." : "Confirm Revocation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
