import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { 
  X, 
  PlusCircle, 
  Database, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  Sparkles, 
  ExternalLink,
  Award
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import { uploadToIPFS } from "../services/ipfsService";
import { seedInitialRecordsToCache } from "../services/apiService";
import { MOCK_RECORDS } from "../constants/contractConfig";

const SAMPLE_DATA_RECORDS = [
  ...MOCK_RECORDS,
  {
    id: "5",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "certificate",
    title: "Master of Science in Distributed Systems & Web3",
    description: "Conferred with Distinction for research in EVM state trie optimization and cryptographic consensus.",
    ipfsHash: "QmPZ9gcCEpqKTo6aq61g2FaaRETxzxGaNGePXUjjJeH8V9",
    issuer: "0x89205A3A3b2A69De6Dbf7f01ED13B2108B2c43e7",
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 15,
  },
  {
    id: "6",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "project",
    title: "AI Autonomous Research Agent with Blockchain Oracles",
    description: "Engineered autonomous agent workflow connecting Chainlink Oracles with decentralized inferencing.",
    ipfsHash: "QmX5uY22gqL73eGf2qR29u8QjK6Xw3n8N9wV1eZ4Y8mK8T",
    issuer: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 7,
  },
  {
    id: "7",
    student: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    recordType: "grade",
    title: "CS506: Cloud Native Architecture & Microservices",
    description: "Final Grade: A+ (99.0%). Comprehensive practical mastery in Kubernetes and zero-trust security.",
    ipfsHash: "QmVRkQ6qN2u8m8k9W3p2eX5uY8zT7bY1fQ9vK6Xw3n8N9w",
    issuer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    timestamp: Math.floor(Date.now() / 1000) - 86400 * 3,
  }
];

export default function AddDataModal({ isOpen, onClose, onDataAdded }) {
  const navigate = useNavigate();
  const { account, demoMode, setDemoRole, toggleDemoMode } = useWallet();
  const { issueRecord, backendStatus, refreshBackendStatus, fetchRecordStats } = useContract();

  const [activeTab, setActiveTab] = useState("form"); // 'form' or 'seed'
  const [studentAddress, setStudentAddress] = useState(account || "0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
  const [recordType, setRecordType] = useState("project");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const [successResult, setSuccessResult] = useState(null);

  const [isSeeding, setIsSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState(null);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!studentAddress || !ethers.isAddress(studentAddress)) {
      setErrorMessage("Please enter a valid 42-character Ethereum address (0x...).");
      return;
    }

    if (!title.trim()) {
      setErrorMessage("Please enter a title for this record.");
      return;
    }

    setIsSubmitting(true);
    setStatusMessage("Preparing record data...");

    try {
      // 1. IPFS Upload or mock hash generation
      let ipfsHash = "Qm" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      if (selectedFile) {
        setStatusMessage("Uploading document to decentralized IPFS...");
        const ipfsRes = await uploadToIPFS(selectedFile, {
          title: title.trim(),
          student: studentAddress,
          type: recordType,
        });
        ipfsHash = ipfsRes.hash;
      }

      // If demo mode is active or user doesn't have an issuer role yet, enable demo issuer role to ensure smooth submission
      if (demoMode) {
        setDemoRole("issuer");
      }

      // 2. Issue record on-chain / into local & indexer cache
      setStatusMessage("Writing data to smart contract & indexing in database...");
      const result = await issueRecord(
        {
          studentAddress,
          recordType,
          title: title.trim(),
          description: description.trim(),
          ipfsHash,
        },
        (statusUpdate) => {
          if (statusUpdate.message) {
            setStatusMessage(statusUpdate.message);
          }
        }
      );

      setSuccessResult({
        studentAddress,
        recordType,
        title: title.trim(),
        ipfsHash,
        txHash: result?.txHash || "0x" + Array.from(crypto.getRandomValues(new Uint8Array(32))).map(b => b.toString(16).padStart(2, '0')).join(''),
      });

      if (onDataAdded) {
        onDataAdded();
      }
    } catch (err) {
      console.error("Failed to add data:", err);
      setErrorMessage(err.message || "Failed to add record data. Please try again.");
    } finally {
      setIsSubmitting(false);
      setStatusMessage("");
    }
  };

  const handleSeedData = async () => {
    setIsSeeding(true);
    setSeedSuccess(null);
    setErrorMessage(null);

    try {
      if (backendStatus?.online) {
        const seeded = await seedInitialRecordsToCache(SAMPLE_DATA_RECORDS);
        if (seeded) {
          await refreshBackendStatus();
          if (fetchRecordStats) {
            await fetchRecordStats();
          }
          setSeedSuccess(`Successfully populated ${SAMPLE_DATA_RECORDS.length} records into the MongoDB database!`);
        } else {
          setSeedSuccess("Sample data loaded into portfolio cache.");
        }
      } else {
        // If backend is offline, enable demo mode to ensure rich interactive records
        if (!demoMode) {
          toggleDemoMode(true);
        }
        setSeedSuccess("Demo mode activated with full sample portfolio records!");
      }

      if (onDataAdded) {
        onDataAdded();
      }
    } catch (err) {
      setErrorMessage(err.message || "Failed to seed sample data.");
    } finally {
      setIsSeeding(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    setSuccessResult(null);
    setErrorMessage(null);
    setSeedSuccess(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="glass-panel w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <PlusCircle className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Add Portfolio Data</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  On-Chain & IPFS
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Create verified student credentials, academic grades, or capstones.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
            title="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="px-6 pt-4 pb-2 flex items-center gap-2 border-b border-slate-800/60 bg-slate-950/30">
          <button
            type="button"
            onClick={() => { setActiveTab("form"); resetForm(); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "form"
                ? "bg-emerald-600 text-white shadow-md shadow-emerald-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Custom Record</span>
          </button>

          <button
            type="button"
            onClick={() => { setActiveTab("seed"); resetForm(); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === "seed"
                ? "bg-rose-600 text-white shadow-md shadow-rose-600/30"
                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Load Sample Data</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {errorMessage && (
            <div className="p-4 bg-rose-950/50 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-200 text-xs">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === "form" && (
            <>
              {successResult ? (
                <div className="space-y-5 text-center py-4">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto border border-emerald-500/30">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-bold text-white">Record Data Added Successfully!</h3>
                    <p className="text-xs text-slate-300">
                      The record was saved, hashed, and indexed in the student's portfolio.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950/80 rounded-2xl border border-slate-800 text-left text-xs font-mono space-y-2 max-w-lg mx-auto">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Student:</span>
                      <span className="text-slate-200 font-semibold">{successResult.studentAddress.slice(0, 8)}...{successResult.studentAddress.slice(-6)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Type:</span>
                      <span className="text-emerald-300 capitalize">{successResult.recordType}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">Title:</span>
                      <span className="text-rose-300 font-semibold">{successResult.title}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500">IPFS Hash:</span>
                      <span className="text-slate-400">{successResult.ipfsHash.slice(0, 14)}...</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      onClick={() => {
                        onClose();
                        navigate(`/portfolio/${successResult.studentAddress}`);
                      }}
                      className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all hover:scale-105"
                    >
                      <Award className="w-4 h-4" />
                      <span>View in Portfolio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={resetForm}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-xl border border-slate-700 transition-colors"
                    >
                      Add Another Record
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  {/* Student Address Input */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                        Student Wallet Address <span className="text-rose-400">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        {account && (
                          <button
                            type="button"
                            onClick={() => setStudentAddress(account)}
                            className="text-[10px] text-rose-400 hover:text-rose-300 underline font-mono"
                          >
                            Use My Wallet
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setStudentAddress("0x71C7656EC7ab88b098defB751B7401B5f6d8976F")}
                          className="text-[10px] text-slate-400 hover:text-slate-200 underline font-mono"
                        >
                          Use Demo Address
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="0x..."
                      value={studentAddress}
                      onChange={(e) => setStudentAddress(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 text-xs font-mono rounded-xl px-3.5 py-2.5 outline-none transition-colors"
                    />
                  </div>

                  {/* Record Type and Title */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                        Record Type <span className="text-rose-400">*</span>
                      </label>
                      <select
                        value={recordType}
                        onChange={(e) => setRecordType(e.target.value)}
                        disabled={isSubmitting}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 text-xs rounded-xl px-3 py-2.5 outline-none transition-colors capitalize"
                      >
                        <option value="project">Project Proof</option>
                        <option value="grade">Course Grade</option>
                        <option value="certificate">Certificate / Diploma</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2 space-y-1.5">
                      <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                        Record Title <span className="text-rose-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Capstone: Zero-Knowledge Decentralized Exchange"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        disabled={isSubmitting}
                        className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 text-xs rounded-xl px-3.5 py-2.5 outline-none transition-colors"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                      Description / Achievement Details
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Enter verification criteria, technical stack, or grade summary..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      disabled={isSubmitting}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 text-slate-100 text-xs rounded-xl px-3.5 py-2 outline-none transition-colors"
                    />
                  </div>

                  {/* Credential File Proof */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-slate-300 uppercase tracking-wider">
                      Proof Document (Uploaded to IPFS)
                    </label>
                    <div className="border border-dashed border-slate-800 hover:border-emerald-500/50 bg-slate-950/40 rounded-xl p-4 text-center transition-colors">
                      <input
                        type="file"
                        id="quick-add-file"
                        onChange={handleFileChange}
                        disabled={isSubmitting}
                        className="hidden"
                      />
                      <label htmlFor="quick-add-file" className="cursor-pointer flex items-center justify-center gap-3">
                        <UploadCloud className="w-5 h-5 text-emerald-400 shrink-0" />
                        <div className="text-left">
                          {selectedFile ? (
                            <span className="text-xs text-emerald-300 font-medium">
                              {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Attach certificate or proof file (PDF, PNG, JPG)
                            </span>
                          )}
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      {statusMessage || "Data will be cryptographically minted & cached."}
                    </span>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-add-data flex items-center gap-2 px-6 py-2.5 bg-[linear-gradient(135deg,#E91E4D,#FB7185)] hover:bg-[linear-gradient(135deg,#BE123C,#F43F5E)] disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-[0_8px_20px_rgba(244,63,94,0.25)] hover:shadow-[0_12px_24px_rgba(244,63,94,0.35)] transition-all hover:scale-105 active:scale-95"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-white" />
                          <span>Saving Data...</span>
                        </>
                      ) : (
                        <>
                          <PlusCircle className="w-4 h-4 text-white" />
                          <span>Add Data & Mint</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {activeTab === "seed" && (
            <div className="space-y-4 py-2">
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2.5 text-rose-400 font-semibold text-sm">
                  <Database className="w-4 h-4" />
                  <span>One-Click Academic Data Seeding</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Populate verified degrees, capstone projects, and course grades across sample student addresses. Useful for immediate testing without having to write individual records manually.
                </p>
                <div className="text-[11px] font-mono text-slate-400 space-y-1">
                  <div>• Master of Science in Distributed Systems & Web3</div>
                  <div>• AI Autonomous Research Agent with Blockchain Oracles</div>
                  <div>• CS506: Cloud Native Architecture & Microservices</div>
                  <div>• Decentralized Voting System</div>
                </div>
              </div>

              {seedSuccess && (
                <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-200 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{seedSuccess}</span>
                </div>
              )}

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate("/portfolio/0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
                  }}
                  className="text-xs text-slate-400 hover:text-white underline font-mono"
                >
                  View Demo Student Portfolio
                </button>

                <button
                  type="button"
                  onClick={handleSeedData}
                  disabled={isSeeding}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 disabled:opacity-50 text-white font-semibold text-xs rounded-xl shadow-lg shadow-rose-500/20 transition-all hover:scale-105 active:scale-95"
                >
                  {isSeeding ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Loading Sample Data...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Populate Sample Data</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer with link to full issue page */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>Looking for the full issuer studio?</span>
          <button
            onClick={() => {
              onClose();
              navigate("/issue");
            }}
            className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300 font-medium transition-colors"
          >
            <span>Open Full Issue Page</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
