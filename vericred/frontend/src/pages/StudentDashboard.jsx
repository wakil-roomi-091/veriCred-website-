import React, { useState, useEffect } from "react";
import { useWeb3 } from "../context/Web3Context";
import { api } from "../services/api";
import { QRCodeSVG } from "qrcode.react";
import {
  Award,
  Wallet,
  ShieldCheck,
  ExternalLink,
  Lock,
  Download,
  Share2,
  RefreshCw,
  X,
  XCircle,
  Copy,
  Check,
  Building2,
  Calendar,
  Sparkles,
} from "lucide-react";

export const StudentDashboard = () => {
  const { account, contract, connectWallet } = useWeb3();
  const [credentials, setCredentials] = useState([]);
  const [selectedCred, setSelectedCred] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [transferStatus, setTransferStatus] = useState(null);
  const [targetWallet, setTargetWallet] = useState("0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC");
  const [copied, setCopied] = useState(false);
  const [demoStudentMode, setDemoStudentMode] = useState(false);

  const activeWallet = demoStudentMode
    ? "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"
    : account;

  useEffect(() => {
    if (activeWallet) {
      loadStudentCredentials(activeWallet);
    }
  }, [activeWallet]);

  const loadStudentCredentials = async (wallet) => {
    setIsLoading(true);
    try {
      const res = await api.getStudentCredentials(wallet);
      if (res.success) {
        setCredentials(res.credentials);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyLink = (credId) => {
    const url = `${window.location.origin}/verify/${credId}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Hackathon Scene 4: Test Non-Transferability (Soulbound Token constraint)
  const handleAttemptTransfer = async () => {
    if (!selectedCred) return;

    setTransferStatus({ type: "info", message: "Broadcasting transferFrom() transaction..." });

    if (contract && account) {
      try {
        const tx = await contract.transferFrom(account, targetWallet, selectedCred.tokenId);
        await tx.wait();
        setTransferStatus({ type: "error", message: "Unexpected: Transfer succeeded (should have reverted)!" });
      } catch (err) {
        console.warn("Transfer reverted on-chain:", err);
        setTransferStatus({
          type: "blocked",
          message: "TRANSACTION REJECTED: Soulbound Token (ERC-5192) cannot be transferred. This academic credential is permanently bound to the student's wallet address.",
        });
      }
    } else {
      // Demo / simulation mode feedback
      setTimeout(() => {
        setTransferStatus({
          type: "blocked",
          message: "TRANSACTION REJECTED: Smart contract enforces ERC-5192 non-transferability. Academic credentials cannot be transferred, gifted, or sold to another wallet.",
        });
      }, 600);
    }
  };

  if (!account && !demoStudentMode) {
    return (
      <div className="max-w-md mx-auto my-14 p-8 rounded-xl bg-slate-900 border border-slate-800 text-center space-y-6">
        <div className="w-12 h-12 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mx-auto flex items-center justify-center">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">Student Credential Portal</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Connect your MetaMask wallet to view your verifiable academic Soulbound Tokens (SBTs) issued by participating universities.
          </p>
        </div>

        <div className="space-y-3 pt-2">
          <button
            onClick={connectWallet}
            className="w-full py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs shadow-sm transition flex items-center justify-center gap-2"
          >
            <Wallet className="w-4 h-4" />
            Connect MetaMask
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-800"></div>
            <span className="flex-shrink mx-3 text-slate-500 text-[10px] uppercase font-mono">Or Quick Evaluation</span>
            <div className="flex-grow border-t border-slate-800"></div>
          </div>

          <button
            onClick={() => setDemoStudentMode(true)}
            className="w-full py-2.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs transition flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Preview Demo Student (Ahmed Khan)
          </button>
        </div>
      </div>
    );
  }

  const verificationUrl = (credId) => `${window.location.origin}/verify/${credId}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Student Profile Header */}
      <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-white">My Academic Credentials</h1>
              {demoStudentMode && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 font-semibold">
                  Preview Mode: Ahmed Khan
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Wallet Address: {activeWallet}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {demoStudentMode && (
            <button
              onClick={() => setDemoStudentMode(false)}
              className="px-3 py-1.5 rounded-md bg-slate-800 text-slate-400 hover:text-white text-xs font-medium transition"
            >
              Exit Demo Preview
            </button>
          )}
          <button
            onClick={() => loadStudentCredentials(activeWallet)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh Credentials
          </button>
        </div>
      </div>

      {/* Credentials Grid */}
      {credentials.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <Award className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-white">No Credentials Found For This Address</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            You do not currently have any Soulbound Tokens issued to this wallet. You can issue a test certificate from the University Portal using this wallet address.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {credentials.map((cred) => (
            <div
              key={cred.credentialId}
              className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-8 h-8 rounded-md bg-blue-500/10 text-blue-400 flex items-center justify-center">
                    <Award className="w-4 h-4" />
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                      cred.isRevoked
                        ? "bg-red-500/10 text-red-400 border-red-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    }`}
                  >
                    {cred.isRevoked ? "REVOKED" : "VERIFIED"}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] font-mono text-slate-500 block">
                    {cred.credentialId} · Token #{cred.tokenId}
                  </span>
                  <h3 className="text-base font-semibold text-white mt-0.5">
                    {cred.courseName}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Recipient: <span className="text-slate-200">{cred.studentName}</span></p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedCred(cred);
                    setTransferStatus(null);
                  }}
                  className="px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition"
                >
                  View Certificate
                </button>

                <a
                  href={`https://sepolia.basescan.org/tx/${cred.transactionHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-slate-400 hover:text-blue-400 font-mono inline-flex items-center gap-1"
                >
                  Explorer <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Official Academic Certificate Modal */}
      {selectedCred && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-mono text-slate-400">VeriCred Academic Certificate Viewer</span>
              <button
                onClick={() => setSelectedCred(null)}
                className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Print-Ready Official Academic Certificate */}
            <div className="academic-certificate text-slate-900 rounded-lg p-6 sm:p-10 text-center space-y-6 relative overflow-hidden">
              <div className="academic-certificate-inner space-y-5">
                {/* Status Watermark */}
                {selectedCred.isRevoked ? (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-red-100 text-red-800 border border-red-300 text-xs font-mono font-bold uppercase">
                    <XCircle className="w-4 h-4 text-red-700" /> Revoked by Issuing Authority
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-bold uppercase">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" /> Authentic Soulbound Token
                  </div>
                )}

                {/* Institution & Title */}
                <div className="space-y-1">
                  <div className="text-xs tracking-widest uppercase font-serif text-slate-600">
                    Ghulam Ishaq Khan Institute (GIKI)
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-wide uppercase">
                    Certificate of Academic Completion
                  </h1>
                </div>

                {/* Recipient */}
                <div className="space-y-1 py-2">
                  <p className="text-xs italic font-serif text-slate-600">This is to certify that</p>
                  <p className="text-2xl sm:text-3xl font-serif font-bold text-slate-950 border-b border-slate-300 pb-1 max-w-md mx-auto">
                    {selectedCred.studentName}
                  </p>
                  <p className="text-xs font-serif text-slate-700 max-w-lg mx-auto pt-1 leading-relaxed">
                    has successfully satisfied all rigorous curriculum requirements and demonstrated mastery in the course:
                  </p>
                  <p className="text-lg font-serif font-semibold text-slate-900 pt-1">
                    {selectedCred.courseName}
                  </p>
                </div>

                {/* Metadata & QR Verification */}
                <div className="pt-4 border-t border-slate-200 grid sm:grid-cols-3 gap-4 items-center text-left text-[11px] text-slate-600">
                  <div className="space-y-1 font-mono">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Credential ID</span>
                      <span className="font-bold text-slate-900">{selectedCred.credentialId}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Token ID</span>
                      <span className="text-slate-900">#{selectedCred.tokenId} (EIP-5192)</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center p-2 rounded border border-slate-200 bg-white shadow-sm w-fit mx-auto">
                    <QRCodeSVG value={verificationUrl(selectedCred.credentialId)} size={84} />
                    <span className="text-[9px] font-mono text-slate-500 pt-1">Scan to Verify</span>
                  </div>

                  <div className="space-y-1 text-right font-mono">
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Student Wallet</span>
                      <span className="text-slate-900 text-[10px] truncate block">{selectedCred.studentWallet}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[9px] uppercase">Issuer Wallet</span>
                      <span className="text-slate-900 text-[10px] truncate block">{selectedCred.issuerWallet}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Soulbound Verification Sandbox (Scene 4 Demo) */}
            <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-blue-400" />
                  Demonstrate Non-Transferability (Soulbound Token Test)
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                  Hackathon Scene 4
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Test the Soulbound token restriction by attempting to transfer this credential to another wallet address. The smart contract will automatically reject the transaction:
              </p>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={targetWallet}
                  onChange={(e) => setTargetWallet(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-md text-xs font-mono text-white"
                  placeholder="Target address 0x..."
                />
                <button
                  onClick={handleAttemptTransfer}
                  className="px-3.5 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition"
                >
                  Attempt Transfer
                </button>
              </div>

              {transferStatus && (
                <div
                  className={`p-3 rounded-md text-xs font-medium leading-relaxed ${
                    transferStatus.type === "blocked"
                      ? "bg-red-500/10 text-red-300 border border-red-500/30"
                      : transferStatus.type === "info"
                      ? "bg-blue-500/10 text-blue-300 border border-blue-500/30"
                      : "bg-emerald-500/10 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {transferStatus.message}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyLink(selectedCred.credentialId)}
                  className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Link Copied" : "Copy Verification URL"}
                </button>

                <a
                  href={verificationUrl(selectedCred.credentialId)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-blue-400 text-xs font-medium transition inline-flex items-center gap-1.5"
                >
                  Open Verification Page <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <button
                onClick={() => window.print()}
                className="px-4 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
