import { useState } from "react";
import { Link } from "react-router-dom";
import { ethers } from "ethers";
import { 
  Search, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink, 
  UserCheck, 
  Database, 
  Loader2, 
  Award,
  Building2
} from "lucide-react";
import { useContract } from "../hooks/useContract";
import VerifiedBadge from "../components/VerifiedBadge";
import { CONTRACT_ADDRESS } from "../constants/contractConfig";
import { getIPFSGatewayUrl } from "../services/ipfsService";

export default function VerifyRecord() {
  const { getRecordById, getStudentRecords, checkIsIssuer } = useContract();

  const [lookupQuery, setLookupQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    setError(null);
    setVerificationResult(null);

    const query = lookupQuery.trim();
    if (!query) {
      setError("Please enter a student wallet address, record ID, or IPFS hash.");
      return;
    }

    setLoading(true);

    try {
      if (ethers.isAddress(query)) {
        const studentRecords = await getStudentRecords(query);
        if (!studentRecords || studentRecords.length === 0) {
          setError(`No verified records found on-chain for wallet address ${query}`);
        } else {
          setVerificationResult({
            type: "student_records",
            address: query,
            records: studentRecords
          });
        }
      } else {
        const record = await getRecordById(query);
        const isIssuerVerified = await checkIsIssuer(record.issuer);

        setVerificationResult({
          type: "single_record",
          record,
          isIssuerVerified
        });
      }
    } catch (err) {
      console.error("Verification lookup failed:", err);
      setError(err.message || `No matching on-chain record found for "${query}"`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 text-center space-y-4 shadow-2xl relative overflow-hidden">
        <div className="w-14 h-14 bg-gradient-to-tr from-rose-500 to-rose-300 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-rose-500/25">
          <ShieldCheck className="w-7 h-7 text-slate-950" />
        </div>

        <div className="space-y-2 max-w-xl mx-auto">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Standalone On-Chain Verification</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Verify academic credentials directly against the smart contract storage state. No wallet connection required.
          </p>
        </div>

        <form onSubmit={handleSearch} className="max-w-2xl mx-auto pt-2 flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Enter Student Address (0x...), Record ID (1), or IPFS Hash (Qm...)"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs sm:text-sm rounded-xl pl-11 pr-4 py-3 outline-none transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full sm:w-auto px-6 py-3 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Checking On-Chain...</span>
              </>
            ) : (
              <span>Verify Now</span>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-slate-400 pt-2">
          <span>Try sample lookup:</span>
          <button
            onClick={() => { setLookupQuery("1"); }}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 font-mono text-[11px]"
          >
            Record ID: 1
          </button>
          <button
            onClick={() => { setLookupQuery("0x71C7656EC7ab88b098defB751B7401B5f6d8976F"); }}
            className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 rounded-lg border border-slate-800 font-mono text-[11px]"
          >
            Address 0x71C7...
          </button>
        </div>
      </div>

      {error && (
        <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-rose-200 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-white text-sm">Verification Failed</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {verificationResult?.type === "single_record" && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/30 space-y-6 shadow-2xl animate-in fade-in slide-in-from-bottom-2">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">AUTHENTIC ON-CHAIN RECORD</span>
                <h2 className="text-xl font-bold text-white">{verificationResult.record.title}</h2>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {verificationResult.record.isCached && (
                <span className="text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded font-mono">
                  Indexed via Backend
                </span>
              )}
              <VerifiedBadge record={verificationResult.record} compact />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 flex items-center gap-1 font-sans">
                <UserCheck className="w-3.5 h-3.5 text-rose-400" /> Student Address:
              </span>
              <span className="font-mono text-slate-200 font-medium break-all">{verificationResult.record.student}</span>
            </div>

            <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-slate-400 flex items-center gap-1 font-sans">
                <Building2 className="w-3.5 h-3.5 text-emerald-400" /> Issuer Address & Authorization:
              </span>
              <div className="flex items-center justify-between">
                <span className="font-mono text-slate-200 font-medium break-all">{verificationResult.record.issuer}</span>
                {verificationResult.isIssuerVerified && (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
                    Authorized
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Description & Metadata</span>
            <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">{verificationResult.record.description}</p>
          </div>

          <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 font-sans border-b border-slate-800 pb-2">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Database className="w-4 h-4 text-rose-400" /> IPFS Decentralized File Check
              </span>
              <a
                href={getIPFSGatewayUrl(verificationResult.record.ipfsHash)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-rose-400 hover:text-rose-300 text-xs"
              >
                <span>View File on IPFS Gateway</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="font-mono text-xs text-slate-300 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">IPFS CID Hash:</span>
                <span className="text-emerald-300 font-medium break-all">{verificationResult.record.ipfsHash}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Smart Contract Address:</span>
                <span className="text-slate-300">{CONTRACT_ADDRESS}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Timestamp:</span>
                <span className="text-slate-300">
                  {new Date(verificationResult.record.timestamp * 1000).toUTCString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              to={`/portfolio/${verificationResult.record.student}`}
              className="flex items-center gap-2 px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-medium transition-colors"
            >
              <Award className="w-4 h-4" />
              <span>View Full Student Portfolio</span>
            </Link>
          </div>

        </div>
      )}

      {verificationResult?.type === "student_records" && (
        <div className="space-y-6">
          <div className="glass-panel p-4 rounded-2xl border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Found {verificationResult.records.length} On-Chain Verified Records for Address
            </span>
            <Link
              to={`/portfolio/${verificationResult.address}`}
              className="text-xs text-white underline hover:text-rose-300"
            >
              Go to Portfolio Page
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {verificationResult.records.map((r) => (
              <div key={r.id} className="glass-card p-5 rounded-2xl space-y-3">
                <h4 className="font-bold text-white text-base">{r.title}</h4>
                <p className="text-xs text-slate-300">{r.description}</p>
                <VerifiedBadge record={r} />
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
