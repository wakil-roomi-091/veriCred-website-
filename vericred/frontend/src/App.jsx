import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Web3Provider } from "./context/Web3Context";
import { Navbar } from "./components/Navbar";
import { Landing } from "./pages/Landing";
import { UniversityDashboard } from "./pages/UniversityDashboard";
import { StudentDashboard } from "./pages/StudentDashboard";
import { PublicVerification } from "./pages/PublicVerification";

function App() {
  return (
    <Web3Provider>
      <Router>
        <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/university" element={<UniversityDashboard />} />
              <Route path="/student" element={<StudentDashboard />} />
              <Route path="/verify" element={<PublicVerification />} />
              <Route path="/verify/:credentialId" element={<PublicVerification />} />
            </Routes>
          </main>
          <footer className="border-t border-slate-800/80 bg-slate-900/50 py-8 px-4 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto space-y-2">
              <p className="font-medium text-slate-400">
                VeriCred · Verifiable University & Event Credentials using Soulbound Tokens (EIP-5192 / ERC-721)
              </p>
              <p>
                Deployed on <span className="text-blue-400 font-mono">Base Sepolia Testnet (Chain ID 84532)</span> · Direct on-chain public verification
              </p>
            </div>
          </footer>
        </div>
      </Router>
    </Web3Provider>
  );
}

export default App;
