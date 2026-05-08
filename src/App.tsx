import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield,
  FileText,
  CheckCircle,
  AlertTriangle,
  Upload,
  History,
  ArrowRight,
  Lock,
  Cpu,
  Database,
  ArrowRightLeft,
  Clock,
  Scan,
  Globe,
  Activity,
  Award,
  ExternalLink,
  Zap,
  Fingerprint
} from "lucide-react";

// --- API Configuration ---
const API = axios.create({
  baseURL: "/api"
});

// --- Components ---

const DbStatus = () => {
  const [status, setStatus] = useState<"connected" | "disconnected" | "loading">("loading");

  useEffect(() => {
    const check = () => {
      API.get("/health")
        .then(res => setStatus(res.data.db))
        .catch(() => setStatus("disconnected"));
    };
    check();
    const interval = setInterval(check, 10000);
    return () => clearInterval(interval);
  }, []);

  if (status === "connected") return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 px-6 py-2 text-center text-amber-400 text-xs font-medium flex items-center justify-center gap-2">
      <Database className="w-3 h-3" />
      Database not connected. Please set your MONGODB_URI in AI Studio Secrets to use the MERN stack.
    </div>
  );
};

const Navbar = ({ currentPage, setCurrentPage }: { currentPage: string, setCurrentPage: (p: string) => void }) => (
  <nav className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
    <div
      className="flex items-center gap-2 cursor-pointer"
      onClick={() => setCurrentPage("home")}
    >
      <Shield className="text-blue-500 w-8 h-8" />
      <span className="text-xl font-bold text-white tracking-tight">QuantumShield</span>
    </div>
    <div className="flex gap-6">
      {[
        { id: "home", label: "Home", icon: Shield },
        { id: "register", label: "Register", icon: Upload },
        { id: "map", label: "Browser", icon: Globe },
        { id: "transfer", label: "Transfer", icon: ArrowRightLeft },
        { id: "history", label: "Audit", icon: Clock },
        { id: "ledger", label: "Ledger", icon: Database },
        { id: "stats", label: "Security", icon: Activity },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => setCurrentPage(item.id)}
          className={`flex items-center gap-1.5 capitalize text-xs font-bold transition-all px-3 py-1.5 rounded-lg ${currentPage === item.id
            ? "text-white bg-blue-600 shadow-lg shadow-blue-600/20"
            : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
        >
          <item.icon className="w-3.5 h-3.5" />
          {item.label}
        </button>
      ))}
    </div>
  </nav>
);

const HomePage = ({ onStart, ...props }: { onStart: (p: string) => void, [key: string]: any }) => (
  <div className="max-w-5xl mx-auto py-20 px-6" {...props}>
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center mb-16"
    >
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold uppercase tracking-widest mb-6">
        <Cpu className="w-3 h-3" /> Post-Quantum Secured
      </div>
      <h1 className="text-6xl font-extrabold text-white mb-6 tracking-tighter">
        The Future of <span className="text-blue-500">Land Registry</span> is Here.
      </h1>
      <p className="text-slate-400 text-xl max-w-2xl mx-auto leading-relaxed">
        Secure your property documents with CRYSTALS-Dilithium post-quantum cryptography
        and an immutable blockchain ledger.
      </p>
      <div className="mt-10 flex justify-center gap-4">
        <button
          onClick={() => onStart("register")}
          className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
        >
          Register Document <ArrowRight className="w-5 h-5" />
        </button>
        <button
          onClick={() => onStart("verify")}
          className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold border border-slate-700 transition-all"
        >
          Verify Authenticity
        </button>
      </div>
    </motion.div>

    <div className="grid md:grid-cols-3 gap-8">
      {[
        { icon: Lock, title: "PQC Security", desc: "Protected against future quantum computer attacks using Dilithium signatures." },
        { icon: Database, title: "Blockchain Ledger", desc: "Every registration is hashed and linked in an immutable chain of custody." },
        { icon: FileText, title: "Instant Verification", desc: "Verify any document in seconds to ensure it hasn't been tampered with." }
      ].map((feature, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 * i }}
          className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl"
        >
          <feature.icon className="text-blue-500 w-10 h-10 mb-4" />
          <h3 className="text-white font-bold text-xl mb-2">{feature.title}</h3>
          <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
        </motion.div>
      ))}
    </div>
  </div>
);

const RegisterPage = () => {
  const [owner, setOwner] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [lat, setLat] = useState("12.9716");
  const [lng, setLng] = useState("77.5946");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ status: string, owner: string, property_id: string } | null>(null);
  const [error, setError] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!owner || !file || !propertyId || !propertyAddress) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("owner", owner);
    formData.append("property_id", propertyId);
    formData.append("property_address", propertyAddress);
    formData.append("latitude", lat);
    formData.append("longitude", lng);
    formData.append("file", file);

    try {
      const res = await API.post("/register", formData);
      setResult(res.data);
      setOwner("");
      setFile(null);
    } catch (err: any) {
      console.error("Registration error:", err);
      const errorMessage = err.response?.data?.error || err.message || "Failed to register document";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl"
      >
        <h2 className="text-3xl font-bold text-white mb-2">Register Property</h2>
        <p className="text-slate-400 mb-8">Upload your PDF document to secure it on the ledger.</p>

        <form onSubmit={handleRegister} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Owner Full Name</label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. John Doe"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Property ID</label>
              <input
                type="text"
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. PROP-123"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Physical Location / Survey No</label>
            <input
              type="text"
              value={propertyAddress}
              onChange={(e) => setPropertyAddress(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
              placeholder="e.g. Survey No 42, Near Anganwadi, Green Villa"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. 12.9716"
                required
              />
            </div>
            <div>
              <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="e.g. 77.5946"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Document (PDF Only)</label>
            <div className="relative group">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                required
              />
              <div className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${file ? "border-blue-500 bg-blue-500/5" : "border-slate-700 group-hover:border-slate-500"
                }`}>
                <Upload className={`w-10 h-10 mx-auto mb-4 ${file ? "text-blue-500" : "text-slate-500"}`} />
                <p className="text-slate-300 font-medium">
                  {file ? file.name : "Click or drag PDF here"}
                </p>
                <p className="text-slate-500 text-sm mt-1">Maximum file size: 10MB</p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Shield className="w-5 h-5" />}
            {loading ? "Processing PQC Signature..." : "Register & Secure"}
          </button>
        </form>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-start gap-4"
            >
              <CheckCircle className="text-emerald-500 w-6 h-6 shrink-0" />
              <h4 className="text-emerald-400 font-bold">Successfully Registered</h4>
              <p className="text-slate-400 text-sm mb-4">Property <strong>{result.property_id}</strong> for <strong>{result.owner}</strong> has been signed and added to the blockchain.</p>

              <div className="flex gap-4">
                <div className="flex-1 bg-slate-950/50 p-3 rounded-xl border border-emerald-500/20">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[10px] text-slate-500 font-bold uppercase">AI Authenticity</span>
                    <span className="text-emerald-400 text-[10px] font-bold">{result.ai_score}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${result.ai_score}%` }}
                      className="h-full bg-emerald-500"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-center bg-slate-950/50 px-4 rounded-xl border border-emerald-500/20">
                  <Award className="text-amber-400 w-5 h-5" />
                  <span className="text-xs text-slate-300 font-bold ml-2">PQC Cert Issued</span>
                </div>
              </div>
            </motion.div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-4"
            >
              <AlertTriangle className="text-red-500 w-6 h-6 shrink-0" />
              <div>
                <h4 className="text-red-400 font-bold">Registration Failed</h4>
                <p className="text-slate-400 text-sm">{error}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const VerifyPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ result: string, owner?: string, timestamp?: string, detail?: string } | null>(null);
  const [error, setError] = useState("");

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await API.post("/verify", formData);
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to verify document");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl"
      >
        <h2 className="text-3xl font-bold text-white mb-2">Verify Authenticity</h2>
        <p className="text-slate-400 mb-8">Check if a document is registered and untampered.</p>

        <form onSubmit={handleVerify} className="space-y-6">
          <div>
            <label className="block text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Upload Document</label>
            <div className="relative group">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                required
              />
              <div className={`border-2 border-dashed rounded-xl p-12 text-center transition-all ${file ? "border-blue-500 bg-blue-500/5" : "border-slate-700 group-hover:border-slate-500"
                }`}>
                <FileText className={`w-12 h-12 mx-auto mb-4 ${file ? "text-blue-500" : "text-slate-500"}`} />
                <p className="text-slate-300 font-medium">
                  {file ? file.name : "Select PDF to verify"}
                </p>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-100 hover:bg-white disabled:bg-slate-700 text-slate-900 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" /> : <CheckCircle className="w-5 h-5" />}
            {loading ? "Verifying Hash & Signature..." : "Verify Document"}
          </button>
        </form>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-8 p-8 rounded-2xl border ${result.result === "VALID"
                ? "bg-emerald-500/10 border-emerald-500/20"
                : "bg-red-500/10 border-red-500/20"
                }`}
            >
              <div className="flex items-center gap-3 mb-4">
                {result.result === "VALID" ? (
                  <CheckCircle className="text-emerald-500 w-8 h-8" />
                ) : (
                  <AlertTriangle className="text-red-500 w-8 h-8" />
                )}
                <h3 className={`text-2xl font-black ${result.result === "VALID" ? "text-emerald-500" : "text-red-500"}`}>
                  {result.result}
                </h3>
              </div>

              {result.result === "VALID" ? (
                <div className="space-y-2">
                  <p className="text-slate-300">This document is authentic and registered.</p>
                  <div className="pt-4 border-t border-emerald-500/10 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500 uppercase font-bold">Owner</p>
                      <p className="text-white font-medium">{result.owner}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 uppercase font-bold">Registered On</p>
                      <p className="text-white font-medium">{new Date(result.timestamp!).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-slate-300">{result.detail || "This document has been tampered with or is not in our registry."}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

const TransferPage = () => {
  const [propertyId, setPropertyId] = useState("");
  const [seller, setSeller] = useState("");
  const [buyer, setBuyer] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [userRole, setUserRole] = useState("seller"); // seller or buyer
  const [pendingTransfers, setPendingTransfers] = useState<any[]>([]);

  useEffect(() => {
    if (userRole === "buyer" && buyer) {
      API.get(`/transfer/pending/${buyer}`).then(res => setPendingTransfers(res.data));
    }
  }, [userRole, buyer]);

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await API.post("/transfer/initiate", { property_id: propertyId, seller, buyer });
      setResult(res.data);
      setPropertyId("");
      setSeller("");
    } catch (err: any) {
      setError(err.response?.data?.error || "Initiation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (txId: string) => {
    setLoading(true);
    try {
      await API.post("/transfer/complete", { transaction_id: txId, buyer_name: buyer });
      setPendingTransfers(prev => prev.filter(t => t.transaction_id !== txId));
      alert("PQC Multi-Sig Transfer Completed Successfully!");
    } catch (err: any) {
      alert(err.response?.data?.error || "Completion failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="flex justify-center mb-12">
        <div className="bg-slate-900 p-1 rounded-2xl flex border border-slate-800 shadow-xl overflow-hidden">
          <button
            onClick={() => setUserRole("seller")}
            className={`px-8 py-3 rounded-xl text-sm font-black transition-all ${userRole === "seller" ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 hover:text-white"}`}
          >
            SELLER (Initiate)
          </button>
          <button
            onClick={() => setUserRole("buyer")}
            className={`px-8 py-3 rounded-xl text-sm font-black transition-all ${userRole === "buyer" ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 hover:text-white"}`}
          >
            BUYER (Sign Bond)
          </button>
        </div>
      </div>

      {userRole === "seller" ? (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-slate-900 border border-slate-800 rounded-3xl p-10 shadow-2xl">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white mb-2">Initiate Secure Transfer</h2>
            <p className="text-slate-400">Step 1: Sign the Digital Transfer Bond using your PQC key.</p>
          </div>
          <form onSubmit={handleInitiate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 text-xs font-bold uppercase mb-2">Property ID</label>
                <input type="text" value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" placeholder="PROP-XYZ" required />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold uppercase mb-2">Your Name (Seller)</label>
                <input type="text" value={seller} onChange={(e) => setSeller(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" placeholder="Seller Name" required />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 text-xs font-bold uppercase mb-2">Buyer Name</label>
              <input type="text" value={buyer} onChange={(e) => setBuyer(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none" placeholder="Buyer Name" required />
            </div>
            <button disabled={loading} className="w-full bg-blue-600 py-4 rounded-xl font-black text-white hover:bg-blue-500 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20">
              {loading ? "Signing Bond..." : "Initiate PQC Signing"} <Zap className="w-4 h-4" />
            </button>
          </form>
          {result && (
            <div className="mt-8 p-6 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-start gap-4">
              <CheckCircle className="text-blue-500 w-6 h-6" />
              <div>
                <p className="text-blue-400 font-bold">Transfer Initiated!</p>
                <p className="text-slate-400 text-sm">Bond Hash: <code className="text-xs bg-slate-950 px-1">{result.bond_hash}</code></p>
                <p className="text-slate-500 text-xs mt-2">Waiting for {buyer} to sign on the ledger.</p>
              </div>
            </div>
          )}
          {error && (
            <div className="mt-8 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-start gap-4">
              <AlertTriangle className="text-red-500 w-6 h-6" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}
        </motion.div>
      ) : (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <label className="block text-slate-400 text-xs font-black uppercase mb-3">Login as Buyer to Sign</label>
            <input type="text" value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder="Enter your full name..." className="w-full bg-slate-950 border border-slate-800 rounded-xl px-5 py-4 text-white focus:border-blue-500 outline-none mb-4" />
            <p className="text-slate-500 text-[10px] font-bold uppercase">System will check for pending transfers assigned to this name.</p>
          </div>
          <div className="grid gap-6">
            {pendingTransfers.length > 0 ? pendingTransfers.map((tx, i) => (
              <motion.div key={tx.transaction_id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="bg-slate-900 border-l-4 border-l-blue-500 border-y border-r border-slate-800 p-8 rounded-r-3xl flex justify-between items-center shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Shield className="w-32 h-32" />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-bold text-white mb-2">Pending Transfer Bond</h3>
                  <p className="text-slate-400 text-sm">Property: <span className="text-white font-bold">{tx.property_id}</span> | From: <span className="text-white font-bold">{tx.seller}</span></p>
                  <p className="text-xs text-slate-600 mt-2 font-mono">ID: {tx.transaction_id}</p>
                </div>
                <button onClick={() => handleComplete(tx.transaction_id)} disabled={loading} className="relative z-10 bg-blue-600 hover:bg-blue-500 px-8 py-4 rounded-xl font-black text-white flex items-center gap-2 shadow-lg shadow-blue-600/30">
                  <Award className="w-5 h-5" /> Co-Sign & Finalize
                </button>
              </motion.div>
            )) : (
              <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
                <Clock className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                <p className="text-slate-500 font-bold uppercase tracking-widest">No Pending PQC Bonds for {buyer || "Guest"}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const HistoryPage = () => {
  const [propertyId, setPropertyId] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any>(null);
  const [error, setError] = useState("");

  const fetchHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!propertyId) return;

    setLoading(true);
    setError("");
    setHistory(null);

    try {
      const res = await API.get(`/history/${propertyId}`);
      setHistory(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Property not found");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="mb-10 text-center">
        <h2 className="text-4xl font-black text-white mb-4">Ownership History</h2>
        <form onSubmit={fetchHistory} className="flex gap-2 max-w-md mx-auto">
          <input
            type="text"
            value={propertyId}
            onChange={(e) => setPropertyId(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            placeholder="Enter Property ID (e.g. PROP-123)"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-white px-6 rounded-xl font-bold transition-all"
          >
            {loading ? "Searching..." : "Track History"}
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl text-center text-red-400">
          {error}
        </div>
      )}

      {history && (
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-px bg-slate-800 hidden md:block" />

          <div className="space-y-8">
            <div className="relative md:pl-20">
              <div className="absolute left-6 top-2 w-4 h-4 rounded-full bg-blue-500 border-4 border-slate-950 hidden md:block" />
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                <span className="text-blue-500 text-xs font-bold uppercase tracking-widest block mb-2">Initial Genesis Registration</span>
                <h3 className="text-xl font-bold text-white mb-4">{history.initial_registration.owner}</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-slate-950/50 p-3 rounded-xl">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Date</p>
                    <p className="text-sm text-slate-300">{new Date(history.initial_registration.date).toLocaleString()}</p>
                  </div>
                  <div className="bg-slate-950/50 p-3 rounded-xl overflow-hidden">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Doc Hash</p>
                    <p className="text-sm text-slate-300 font-mono truncate">{history.initial_registration.hash}</p>
                  </div>
                </div>
              </div>
            </div>

            {history.transfers.map((tx: any) => (
              <div key={tx._id} className="relative md:pl-20">
                <div className="absolute left-6 top-2 w-4 h-4 rounded-full bg-emerald-500 border-4 border-slate-950 hidden md:block" />
                <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-emerald-500 text-xs font-bold uppercase tracking-widest block mb-1">Property Transfer</span>
                      <p className="text-xs text-slate-500">{new Date(tx.timestamp).toLocaleString()}</p>
                    </div>
                    <div className="bg-white/5 px-3 py-1 rounded-full text-[10px] text-slate-400 font-mono">
                      TX: {tx.transaction_id}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-white font-bold mb-6">
                    <div className="flex-1 bg-slate-950/50 p-4 rounded-2xl border border-slate-800 text-center">
                      <span className="block text-[10px] text-slate-500 uppercase tracking-tighter mb-1">Seller</span>
                      {tx.seller}
                    </div>
                    <ArrowRight className="text-slate-600" />
                    <div className="flex-1 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10 text-center">
                      <span className="block text-[10px] text-emerald-500 uppercase tracking-tighter mb-1">Buyer</span>
                      {tx.buyer}
                    </div>
                  </div>

                  <div className="bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                    <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">PQC Transfer Bond Hash</p>
                    <p className="text-xs text-slate-400 font-mono break-all">{tx.bond_hash}</p>
                  </div>
                </div>
              </div>
            ))}

            {history.transfers.length === 0 && (
              <div className="py-20 text-center text-slate-600 italic">No transfers recorded for this property.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const MapPage = () => {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/properties")
      .then(res => {
        setProperties(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto py-12 px-6">
      <div className="mb-10 text-center">
        <h2 className="text-4xl font-black text-white mb-2 flex items-center justify-center gap-4">
          <Globe className="text-blue-500 w-10 h-10" /> PQC Geospatial Ledger
        </h2>
        <p className="text-slate-500 uppercase text-xs font-black tracking-widest">Global Satellite Pinning & Boundary Verification</p>
      </div>

      <div className="relative aspect-[21/9] bg-slate-950 rounded-[48px] border border-slate-900 overflow-hidden shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]">
        {/* Animated Grid Background */}
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(#334155 1px, transparent 1px)", backgroundSize: "40px 40px" }} />

        {/* Simulated Global Map SVG */}
        <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 1000 400">
          <path d="M150,150 Q250,50 400,150 T650,150 T850,250" fill="none" stroke="#1e293b" strokeWidth="20" strokeLinecap="round" />
          <circle cx="200" cy="180" r="40" fill="#1e293b" />
          <circle cx="500" cy="120" r="60" fill="#1e293b" />
          <circle cx="800" cy="220" r="50" fill="#1e293b" />
        </svg>

        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : (
          <AnimatePresence>
            {properties.map((p, i) => {
              // Map lat/lng to container percentages (simulated projection)
              // Bangalore centered at 12.97, 77.59. Let's provide some variety.
              const xPos = 50 + (p.longitude - 77.59) * 1000;
              const yPos = 50 - (p.latitude - 12.97) * 1000;

              const safeX = Math.max(10, Math.min(90, isNaN(xPos) ? 10 + (i * 15) % 80 : xPos));
              const safeY = Math.max(20, Math.min(80, isNaN(yPos) ? 20 + (i * 25) % 60 : yPos));

              return (
                <motion.div
                  key={p.property_id}
                  initial={{ y: -50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: "spring", delay: i * 0.1 }}
                  style={{ left: `${safeX}%`, top: `${safeY}%` }}
                  className="absolute z-10 cursor-pointer group -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="relative">
                    <motion.div
                      animate={{ scale: [1, 2, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="absolute inset-0 bg-blue-500/20 rounded-full blur-xl"
                    />
                    <div className="bg-blue-600 p-2 rounded-full border-2 border-white/20 shadow-lg shadow-blue-500/30 group-hover:scale-125 transition-transform flex items-center justify-center">
                      <Shield className="text-white w-4 h-4" />
                    </div>

                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-48 bg-slate-900 border border-slate-800 p-4 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-2xl">
                      <p className="text-[10px] text-blue-400 font-bold mb-1">QUANTUM SECURED</p>
                      <p className="text-white font-bold text-xs truncate">{p.property_id}</p>
                      <p className="text-slate-500 text-[10px] mb-2">{p.current_owner}</p>
                      <div className="flex justify-between items-center bg-slate-950 px-2 py-1 rounded-lg border border-slate-800">
                        <span className="text-[8px] text-slate-600 font-mono">
                          {p.latitude ? p.latitude.toFixed(4) : "0.0000"}, {p.longitude ? p.longitude.toFixed(4) : "0.0000"}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {/* Radar Scanner Effect */}
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          className="absolute top-0 bottom-0 w-[30%] bg-gradient-to-r from-transparent via-blue-500/5 to-transparent skew-x-12"
        />
      </div>

      <div className="mt-12 grid md:grid-cols-3 gap-8">
        {[
          { Icon: Scan, title: "Boundary Verification", color: "text-blue-500", desc: "Cross-referenced coordinate validation prevents property boundary overlap at the quantum ledger level." },
          { Icon: Globe, title: "Satellite Overlay", color: "text-emerald-500", desc: "Live visual audit of physical land assets with PQC-signed cryptographic metadata anchors." },
          { Icon: Award, title: "Dual-Sig Confirmed", color: "text-amber-500", desc: "Every geospatial pin represents a fully finalized Multi-Signature agreement between legal stakeholders." }
        ].map((feature, i) => (
          <div key={i} className="bg-slate-900/50 border border-slate-800 p-8 rounded-3xl hover:bg-slate-900 transition-colors group">
            <feature.Icon className={`${feature.color} w-8 h-8 mb-4 group-hover:scale-110 transition-transform`} />
            <h4 className="text-white font-bold mb-2 text-lg">{feature.title}</h4>
            <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatsPage = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    API.get("/stats").then(res => setStats(res.data));
  }, []);

  return (
    <div className="max-w-5xl mx-auto py-12 px-6">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-black text-white mb-2">Quantum Dashboard</h2>
        <p className="text-slate-500 uppercase text-xs font-bold tracking-[0.2em]">Real-time Cryptographic Security Metrics</p>
      </div>

      <div className="grid md:grid-cols-4 gap-8 mb-12">
        {[
          { label: "Active Nodes", val: stats?.totalProperties || 0, icon: Globe, color: "text-blue-500" },
          { label: "Ledger Blocks", val: stats?.totalBlocks || 0, icon: Database, color: "text-emerald-500" },
          { label: "Threats Blocked", val: stats?.threatsBlocked || 0, icon: AlertTriangle, color: "text-red-500" },
          { label: "PQC Stability", val: stats?.pqcStability || "---", icon: Zap, color: "text-amber-500" },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-slate-800 p-8 rounded-[32px] text-center hover:border-slate-700 transition-colors">
            <stat.icon className={`${stat.color} w-8 h-8 mx-auto mb-4`} />
            <p className="text-4xl font-black text-white mb-2">{stat.val}</p>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[40px]">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Fingerprint className="text-blue-500" /> AI Forgery Logs
          </h3>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800">
                <div className={`w-2 h-2 rounded-full ${i === 0 ? "bg-red-500 animate-ping" : "bg-emerald-500"}`} />
                <div className="flex-1">
                  <p className="text-xs text-white font-bold">{i === 0 ? "Potential Deepfake Detected" : "CNN Analysis Complete"}</p>
                  <p className="text-[10px] text-slate-500 font-mono">HASH: FD42...{i}6A</p>
                </div>
                <span className="text-[10px] text-slate-600 font-bold uppercase">{10 + i}m ago</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[40px] flex flex-col items-center justify-center text-center">
          <Shield className="text-blue-500 w-16 h-16 mb-6 opacity-20" />
          <h3 className="text-2xl font-black text-white mb-2">Neural Scan Status</h3>
          <p className="text-slate-500 max-w-xs mx-auto mb-8">All incoming property documents are verified against 64-layer CNN for pixel-level tampering detection.</p>
          <div className="px-6 py-2 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
            SECURE ENGINE v2.4
          </div>
        </div>
      </div>
    </div>
  );
};
const LedgerPage = () => {
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/blockchain")
      .then(res => {
        if (Array.isArray(res.data)) {
          setBlocks(res.data);
        } else {
          console.error("Blockchain API returned non-array data:", res.data);
          setBlocks([]);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch blockchain:", err);
        setBlocks([]);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <h2 className="text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <History className="text-blue-500" /> Blockchain Ledger
      </h2>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : Array.isArray(blocks) && blocks.length > 0 ? (
        <div className="space-y-4">
          {blocks.map((block, i) => (
            <motion.div
              key={block.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex gap-6 items-center"
            >
              <div className="bg-blue-500/10 text-blue-500 font-mono text-lg font-bold w-12 h-12 rounded-full flex items-center justify-center shrink-0">
                #{block.block_index}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between mb-2 items-center">
                  <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">{new Date(block.timestamp).toLocaleString()}</span>
                  <div className="flex gap-2">
                    <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px] font-bold">{block.property_id}</span>
                    <span className="text-blue-400 text-xs font-mono">Prev: {block.previous_hash.substring(0, 8)}...</span>
                  </div>
                </div>
                <div className="flex gap-4 mb-3">
                  <div className="flex-1">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Ownership</p>
                    <p className="text-sm text-slate-300">
                      {block.previous_owner ? block.previous_owner : "Genesis"}
                      <ArrowRight className="inline w-3 h-3 mx-1 text-slate-600" />
                      <span className="text-white font-bold">{block.new_owner}</span>
                    </p>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] text-slate-600 uppercase font-bold">Bond Hash</p>
                    <p className="text-sm text-slate-400 font-mono truncate">{block.bond_hash}</p>
                  </div>
                </div>
                <p className="text-white font-mono text-xs truncate border-t border-slate-800 pt-2 opacity-50">Current Block Hash: {block.hash}</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 p-12 rounded-3xl text-center">
          <Database className="w-12 h-12 text-slate-700 mx-auto mb-4" />
          <p className="text-slate-500">No blocks found in the ledger yet.</p>
        </div>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <DbStatus />
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />

      <main>
        <AnimatePresence mode="wait">
          {currentPage === "home" && <HomePage key="home" onStart={setCurrentPage} />}
          {currentPage === "register" && <RegisterPage key="register" />}
          {currentPage === "map" && <MapPage key="map" />}
          {currentPage === "transfer" && <TransferPage key="transfer" />}
          {currentPage === "verify" && <VerifyPage key="verify" />}
          {currentPage === "history" && <HistoryPage key="history" />}
          {currentPage === "ledger" && <LedgerPage key="ledger" />}
          {currentPage === "stats" && <StatsPage key="stats" />}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-900 py-12 mt-20">
        <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Shield className="text-slate-700 w-6 h-6" />
            <span className="text-slate-500 font-bold">QuantumShield Registry</span>
          </div>
          <p className="text-slate-600 text-sm">© 2026 Secured by Post-Quantum Cryptography. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
