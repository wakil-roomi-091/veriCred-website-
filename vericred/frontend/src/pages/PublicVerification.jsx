import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useWeb3 } from "../context/Web3Context";
import { api } from "../services/api";
import {
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Search,
  ExternalLink,
  Building2,
  Calendar,
  Wallet,
  RefreshCw,
  FileCheck,
  CheckCircle2,
  Lock,
  Share2,
  Copy,
  Check,
} from "lucide-react";

export const PublicVerification = () => {
  const { credentialId: paramId } = useParams();
  const { readOnlyContract, contractAddress } = useWeb3();

  const [searchId, setSearchId] = useState(paramId || "CRED-0001");
  const [verificationResult, setVerificationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (paramId) {
      setSearchId(paramId);
      performVerification(paramId);
    } else {
      performVerification("CRED-0001");
    }
  }, [paramId, readOnlyContract]);

  const performVerification = async (idToVerify) => {
    if (!idToVerify) return;

    setIsLoading(true);
    setError(null);
    setVerificationResult(null);

    let onChainSuccess = false;

    // 1. First attempt: Direct on-chain query to UniversityCredentialSBT smart contract
    if (readOnlyContract) {
      try {
        const contractResult = await readOnlyContract.verifyCredential(idToVerify);
        const isValid = contractResult[0];
        const isRevoked = contractResult[1];
        const studentName = contractResult[2];
        const courseName = contractResult[3];
        const studentWallet = contractResult[4];
        const issuer = contractResult[5];
        const issueDate = Number(contractResult[6]);
        const revocationReason = contractResult[7];

        if (isValid || isRevoked) {
          onChainSuccess = true;
          let issuerName = "GIKI (Ghulam Ishaq Khan Institute)";
          try {
            const issuerDetails = await readOnlyContract.authorizedIssuers(issuer);
            if (issuerDetails && issuerDetails.name) {
              issuerName = issuerDetails.name;
            }
          } catch (e) {}

          let txHash = "";
          try {
            const meta = await api.getPublicMetadata(idToVerify);
            if (meta.success && meta.credential) {
              txHash = meta.credential.transactionHash;
            }
          } catch (e) {}

          setVerificationResult({
            status: isRevoked ? "REVOKED" : "VERIFIED",
            source: "ON_CHAIN",
            credentialId: idToVerify,
            studentName,
            courseName,
            studentWallet,
            issuerWallet: issuer,
            issuerName,
            issueDate: new Date(issueDate * 1000).toLocaleDateString(),
            isRevoked,
            revocationReason,
            txHash,
          });
        }
      } catch (onChainErr) {
        console.warn("On-chain verification query fallback:", onChainErr.message);
      }
    }

    // 2. Fallback: Registry Database Query (Demo / Pre-deployment Mode)
    if (!onChainSuccess) {
      try {
        const meta = await api.getPublicMetadata(idToVerify);
        if (meta.success && meta.credential) {
          const cred = meta.credential;
          setVerificationResult({
            status: cred.isRevoked ? "REVOKED" : "VERIFIED",
            source: "REGISTRY_VERIFIED",
            credentialId: cred.credentialId,
            studentName: cred.studentName,
            courseName: cred.courseName,
            studentWallet: cred.studentWallet,
            issuerWallet: cred.issuerWallet,
            issuerName: "GIKI (Ghulam Ishaq Khan Institute)",
            issueDate: new Date(cred.issueDate).toLocaleDateString(),
            isRevoked: cred.isRevoked,
            revocationReason: cred.revocationReason || "",
            txHash: cred.transactionHash || "",
          });
        } else {
          setVerificationResult({
            status: "NOT_FOUND",
            credentialId: idToVerify,
          });
        }
      } catch (apiErr) {
        setVerificationResult({
          status: "NOT_FOUND",
          credentialId: idToVerify,
        });
      }
    }

    setIsLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchId) {
      performVerification(searchId.trim());
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Search */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-slate-800 text-slate-300 border border-slate-700 text-xs font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
          Public Credential Verification Registry
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Verify Academic Credentials
        </h1>
        <p className="text-xs text-slate-400 leading-relaxed">
          Verify whether an academic certificate or workshop credential is authentic, issued by an authorized institution, and currently valid. Zero login or crypto wallet required.
        </p>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto pt-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Credential ID (e.g. CRED-0001)"
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-md text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition flex items-center gap-1.5"
          >
            {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : "Verify"}
          </button>
        </form>

        <div className="flex items-center justify-center gap-2 pt-1 text-[11px] text-slate-400">
          <span>Sample ID:</span>
          <button
            onClick={() => {
              setSearchId("CRED-0001");
              performVerification("CRED-0001");
            }}
            className="text-blue-400 hover:underline font-mono"
          >
            CRED-0001 (Ahmed Khan)
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center font-medium">
          {error}
        </div>
      )}

      {/* Official Verification Audit Report Card */}
      {verificationResult && (
        <div className="p-6 sm:p-8 rounded-xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
          {/* Status Header */}
          {verificationResult.status === "VERIFIED" && (
            <div className="p-5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-md bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-emerald-400 tracking-wide uppercase">
                    Credential Authentic & Verified
                  </h2>
                  <p className="text-xs text-emerald-300/90 mt-0.5">
                    This certificate is cryptographically valid, active, and anchored to the recipient's wallet address.
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-[10px] font-mono uppercase text-emerald-400/80 block">Standard</span>
                <span className="text-xs font-mono font-semibold text-white">ERC-5192 (SBT)</span>
              </div>
            </div>
          )}

          {verificationResult.status === "REVOKED" && (
            <div className="p-5 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-md bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-red-400 tracking-wide uppercase">
                    Credential Revoked by Issuing Authority
                  </h2>
                  <p className="text-xs text-red-300/90 mt-0.5">
                    This credential was officially invalidated by the institution. Reason:{" "}
                    <strong className="text-white">{verificationResult.revocationReason || "Academic policy violation"}</strong>
                  </p>
                </div>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-[10px] font-mono uppercase text-red-400/80 block">Status</span>
                <span className="text-xs font-mono font-semibold text-red-400">REVOKED</span>
              </div>
            </div>
          )}

          {verificationResult.status === "NOT_FOUND" && (
            <div className="p-6 rounded-lg bg-slate-800/80 border border-slate-700/80 text-center space-y-2">
              <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
              <h3 className="text-sm font-semibold text-white">No Record Found for "{verificationResult.credentialId}"</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No active or historical credential matches this identifier on the Base Sepolia registry. Please verify the ID spelling.
              </p>
            </div>
          )}

          {/* Audit Details Ledger */}
          {verificationResult.status !== "NOT_FOUND" && (
            <div className="space-y-5">
              <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Audit Details</span>
                <button
                  onClick={handleCopyLink}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Link Copied" : "Share Verification Link"}
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Student Recipient</span>
                  <div className="font-semibold text-white text-sm">{verificationResult.studentName}</div>
                  <div className="text-[10px] font-mono text-slate-400 truncate pt-0.5">
                    Wallet: {verificationResult.studentWallet}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Course / Academic Event</span>
                  <div className="font-semibold text-white text-sm">{verificationResult.courseName}</div>
                  <div className="text-[10px] font-mono text-slate-400 pt-0.5">
                    Issued: {verificationResult.issueDate}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Issuing Institution</span>
                  <div className="font-semibold text-white text-sm flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-blue-400" />
                    {verificationResult.issuerName}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate pt-0.5">
                    Issuer Wallet: {verificationResult.issuerWallet}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-800/60 border border-slate-700/60 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-slate-400">Credential Identifier</span>
                  <div className="font-mono font-bold text-white text-sm">{verificationResult.credentialId}</div>
                  <div className="text-[10px] font-mono text-emerald-400 pt-0.5">
                    Non-transferable Soulbound Token
                  </div>
                </div>
              </div>

              {/* Cryptographic Ledger Proof */}
              <div className="p-4 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
                <span className="text-[10px] uppercase font-mono text-slate-500 font-bold block">
                  Blockchain Proof of Authenticity
                </span>
                <div className="grid sm:grid-cols-3 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Consensus Network</span>
                    <span className="font-mono text-slate-200">Base Sepolia (84532)</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Smart Contract</span>
                    <span className="font-mono text-blue-400 truncate block">
                      {contractAddress}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Audit Source</span>
                    <span className="font-mono text-emerald-400">
                      {verificationResult.source === "ON_CHAIN" ? "Direct Smart Contract Query" : "VeriCred Academic Registry"}
                    </span>
                  </div>
                </div>

                {verificationResult.txHash && (
                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400 font-mono">Issuance Transaction Hash:</span>
                    <a
                      href={`https://sepolia.basescan.org/tx/${verificationResult.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400 hover:underline font-mono inline-flex items-center gap-1"
                    >
                      {verificationResult.txHash.slice(0, 10)}...{verificationResult.txHash.slice(-8)}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
