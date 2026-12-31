import { useState } from "react";
import { Link } from "react-router-dom";
import { ethers } from "ethers";
import { 
  PlusCircle, 
  UploadCloud, 
  FileText, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  Loader2, 
  AlertCircle,
  Award,
  UserCheck,
  Wallet
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import { uploadToIPFS } from "../services/ipfsService";
import TxStatusAlert from "../components/TxStatusAlert";

export default function IssueRecord() {
  const { account, realAccount, role, connectWallet, demoMode, setDemoRole, error: walletError } = useWallet();
  const { issueRecord } = useContract();

  const [studentAddress, setStudentAddress] = useState("");
  const [recordType, setRecordType] = useState("project");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const [ipfsUploading, setIpfsUploading] = useState(false);
  const [uploadedIpfsResult, setUploadedIpfsResult] = useState(null);
  const [txState, setTxState] = useState({ step: "idle" });
  const [formError, setFormError] = useState(null);

  const isIssuerAuthorized = role === "issuer" || role === "admin";

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!studentAddress || !ethers.isAddress(studentAddress)) {
      setFormError("Please enter a valid 42-character Ethereum student wallet address.");
      return;
    }
    if (!title.trim()) {
      setFormError("Please provide a title for the record.");
      return;
    }
    if (!selectedFile && !uploadedIpfsResult) {
      setFormError("Please select a document or certificate file to upload to IPFS.");
      return;
    }

    try {
      let finalIpfsHash = uploadedIpfsResult?.hash;

      if (!finalIpfsHash && selectedFile) {
        setIpfsUploading(true);
        const ipfsRes = await uploadToIPFS(selectedFile, {
          title,
          student: studentAddress,
          type: recordType
        });
        finalIpfsHash = ipfsRes.hash;
        setUploadedIpfsResult(ipfsRes);
        setIpfsUploading(false);
      }

      await issueRecord(
        {
          studentAddress,
          recordType,
          title: title.trim(),
          description: description.trim(),
          ipfsHash: finalIpfsHash
        },
        (statusUpdate) => {
          setTxState(statusUpdate);
        }
      );

    } catch (err) {
      console.error("Issue record flow failed:", err);
      setIpfsUploading(false);
      if (!txState.error) {
        setFormError(err.message || "Failed to complete credential issuance.");
      }
    }
  };

  const resetForm = () => {
    setStudentAddress("");
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    setUploadedIpfsResult(null);
    setTxState({ step: "idle" });
    setFormError(null);
  };

  if (!account || !isIssuerAuthorized) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        {walletError && (
          <div className="p-4 bg-rose-950/50 border border-rose-500/40 rounded-2xl flex items-center gap-3 text-rose-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span><strong>Wallet Error:</strong> {walletError}</span>
          </div>
        )}
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-amber-500/30 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-white">Issuer Authorization Required</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {!account 
                ? "You must connect an authorized issuer wallet to issue verified student records on-chain."
                : `Connected wallet ${account.slice(0, 6)}...${account.slice(-4)} is not registered as an authorized educational issuer in the smart contract.`}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            {(!account || (demoMode && !realAccount)) && (
              <button
                onClick={connectWallet}
                className="px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-rose-500/25 transition-all flex items-center gap-2"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet (MetaMask)</span>
              </button>
            )}
            {demoMode ? (
              <button
                onClick={() => setDemoRole("issuer")}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                <span>Switch to Demo Issuer Role</span>
              </button>
            ) : account && (
              <Link
                to="/admin"
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-xl border border-slate-700 transition-all"
              >
                Request Authorization from Admin
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-emerald-500/15 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-emerald-500/30 flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              Authorized Issuer Portal
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Issue Verifiable Student Record</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Upload student credential files to IPFS and mint immutable proof onto the smart contract.
          </p>
        </div>

        {demoMode && !realAccount && (
          <button
            onClick={connectWallet}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-all shrink-0"
          >
            <Wallet className="w-4 h-4" />
            <span>Connect Real Wallet (MetaMask)</span>
          </button>
        )}
      </div>

      <TxStatusAlert txState={txState} onClose={resetForm} />

      {(formError || walletError) && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-200 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{formError || walletError}</span>
        </div>
      )}

      {txState.step === "confirmed" ? (
        <div className="glass-panel p-8 rounded-3xl border border-emerald-500/30 space-y-6 text-center">
          <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-white">Record Successfully Issued On-Chain!</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              The record has been cryptographically signed and added to the student's portfolio.
            </p>
          </div>

          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-xs font-mono text-slate-300 space-y-2 text-left max-w-lg mx-auto">
            <div className="flex justify-between">
              <span className="text-slate-500">Student Address:</span>
              <span className="text-white">{studentAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Record Title:</span>
              <span className="text-rose-300">{title}</span>
            </div>
            {uploadedIpfsResult && (
              <div className="flex justify-between">
                <span className="text-slate-500">IPFS Hash:</span>
                <span className="text-emerald-300">{uploadedIpfsResult.hash.slice(0, 14)}...</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              to={`/portfolio/${studentAddress}`}
              className="flex items-center gap-2 px-6 py-3 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
            >
              <Award className="w-4 h-4" />
              <span>View Student Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <button
              onClick={resetForm}
              className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs rounded-xl border border-slate-700 transition-colors"
            >
              Issue Another Record
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                Student Wallet Address <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="0x..."
                value={studentAddress}
                onChange={(e) => setStudentAddress(e.target.value)}
                disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
                className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs sm:text-sm font-mono rounded-xl px-4 py-3 outline-none transition-colors disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
                Record Type <span className="text-rose-400">*</span>
              </label>
              <select
                value={recordType}
                onChange={(e) => setRecordType(e.target.value)}
                disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
                className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs sm:text-sm rounded-xl px-4 py-3 outline-none transition-colors capitalize disabled:opacity-50"
              >
                <option value="project">Project Proof</option>
                <option value="grade">Course Grade</option>
                <option value="certificate">Certificate / Diploma</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Capstone: Zero-Knowledge Decentralized Exchange"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
              className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs sm:text-sm rounded-xl px-4 py-3 outline-none transition-colors disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Description / Achievement Details
            </label>
            <textarea
              rows={4}
              placeholder="Provide context, grade scores, technical stack, or verification criteria..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
              className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs sm:text-sm rounded-xl px-4 py-3 outline-none transition-colors disabled:opacity-50"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-200 uppercase tracking-wider">
              Credential File (IPFS Upload) <span className="text-rose-400">*</span>
            </label>

            <div className="border-2 border-dashed border-slate-800 hover:border-rose-500/50 bg-slate-950/60 rounded-2xl p-6 text-center transition-colors">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileChange}
                disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
                className="hidden"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  {selectedFile ? (
                    <div className="flex items-center gap-2 text-rose-300 font-medium text-xs">
                      <FileText className="w-4 h-4" />
                      <span>{selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs font-medium text-white">Click to select PDF, Image, or Document</p>
                      <p className="text-[11px] text-slate-500">File will be hashed and uploaded directly to IPFS</p>
                    </>
                  )}
                </div>
              </label>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end">
            <button
              type="submit"
              disabled={txState.step === "signing" || txState.step === "pending" || ipfsUploading}
              className="flex items-center gap-2.5 px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold text-sm rounded-xl shadow-xl transition-all hover:scale-105 active:scale-95"
            >
              {(ipfsUploading || txState.step === "signing" || txState.step === "pending") ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>
                    {ipfsUploading ? "Uploading to IPFS..." : txState.step === "signing" ? "Awaiting Signature..." : "Mining On-Chain..."}
                  </span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" />
                  <span>Issue & Mint Record</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
