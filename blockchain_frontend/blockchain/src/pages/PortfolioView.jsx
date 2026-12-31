import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { 
  Award, 
  Search, 
  Copy, 
  Check, 
  Calendar, 
  UserCheck, 
  FileText, 
  ShieldCheck,
  AlertCircle,
  FolderGit2,
  GraduationCap,
  FileCheck2
} from "lucide-react";
import { useContract } from "../hooks/useContract";
import VerifiedBadge from "../components/VerifiedBadge";

export default function PortfolioView() {
  const { address } = useParams();
  const navigate = useNavigate();
  const { getStudentRecords } = useContract();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [searchAddressInput, setSearchAddressInput] = useState("");

  const targetAddress = address || "";
  const isValidEthAddress = targetAddress && ethers.isAddress(targetAddress);

  useEffect(() => {
    let isMounted = true;
    async function loadRecords() {
      setLoading(true);
      setError(null);

      if (!targetAddress) {
        setLoading(false);
        return;
      }

      if (!ethers.isAddress(targetAddress)) {
        setError("Invalid Ethereum wallet address format. Please check the address URL.");
        setLoading(false);
        return;
      }

      try {
        const data = await getStudentRecords(targetAddress);
        if (isMounted) {
          setRecords(data);
        }
      } catch (err) {
        console.error("Failed to load portfolio records:", err);
        if (isMounted) {
          setError(err.message || "Failed to fetch student records from smart contract.");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadRecords();
    return () => { isMounted = false; };
  }, [targetAddress, getStudentRecords]);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddressSearch = (e) => {
    e.preventDefault();
    if (!searchAddressInput.trim()) return;
    navigate(`/portfolio/${searchAddressInput.trim()}`);
  };

  const filteredRecords = records.filter((r) => {
    const matchesType = filterType === "all" || r.recordType.toLowerCase() === filterType.toLowerCase();
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.ipfsHash.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getRecordIcon = (type) => {
    switch (type.toLowerCase()) {
      case "project":
        return <FolderGit2 className="w-5 h-5 text-rose-400" />;
      case "grade":
        return <GraduationCap className="w-5 h-5 text-emerald-400" />;
      case "certificate":
        return <FileCheck2 className="w-5 h-5 text-rose-300" />;
      default:
        return <Award className="w-5 h-5 text-rose-400" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-rose-500/10 via-rose-400/10 to-transparent rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-rose-500/15 text-rose-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-rose-500/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-rose-400" />
                Public Verified Student Portfolio
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight flex flex-wrap items-center gap-3">
              <span>Portfolio Records</span>
            </h1>

            {isValidEthAddress && (
              <div className="flex items-center gap-3 flex-wrap text-xs sm:text-sm font-mono text-slate-300">
                <span className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 break-all">
                  {targetAddress}
                </span>
                <button
                  onClick={() => handleCopy(targetAddress)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl transition-colors text-xs font-sans"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? "Copied" : "Copy Address"}</span>
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleAddressSearch} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Enter student 0x address..."
                value={searchAddressInput}
                onChange={(e) => setSearchAddressInput(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 focus:border-rose-500 text-slate-100 text-xs rounded-xl pl-9 pr-4 py-2.5 outline-none transition-all placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-medium transition-colors shrink-0"
            >
              Lookup
            </button>
          </form>
        </div>
      </div>

      {!isValidEthAddress && !loading && (
        <div className="glass-panel p-8 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-center space-y-4 max-w-xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">Invalid Wallet Address</h3>
          <p className="text-xs text-rose-200/80 leading-relaxed">
            The requested address <code className="bg-slate-900 px-2 py-1 rounded text-rose-300">{targetAddress}</code> is not a valid 42-character Ethereum hex address.
          </p>
        </div>
      )}

      {error && isValidEthAddress && (
        <div className="glass-panel p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-rose-200 text-xs flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-white text-sm">On-Chain Fetch Error</h4>
            <p>{error}</p>
          </div>
        </div>
      )}

      {loading && isValidEthAddress && (
        <div className="space-y-4">
          <div className="h-10 bg-slate-900 rounded-xl animate-pulse w-full max-w-md"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-slate-900/60 rounded-2xl border border-slate-800 animate-pulse p-6"></div>
            ))}
          </div>
        </div>
      )}

      {!loading && isValidEthAddress && !error && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-900/60 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: "all", label: "All Records", count: records.length },
                { id: "project", label: "Projects", count: records.filter(r => r.recordType.toLowerCase() === "project").length },
                { id: "grade", label: "Grades", count: records.filter(r => r.recordType.toLowerCase() === "grade").length },
                { id: "certificate", label: "Certificates", count: records.filter(r => r.recordType.toLowerCase() === "certificate").length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setFilterType(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    filterType === tab.id
                      ? "bg-rose-600 text-white shadow-md shadow-rose-500/20"
                      : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${filterType === tab.id ? 'bg-rose-500 text-slate-950 font-semibold' : 'bg-slate-800 text-slate-400'}`}>
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter title or keyword..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-slate-100 text-xs rounded-xl pl-9 pr-3 py-1.5 outline-none focus:border-rose-500 transition-colors w-full sm:w-60"
              />
            </div>
          </div>

          {filteredRecords.length === 0 && (
            <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-4 max-w-lg mx-auto my-8">
              <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-bold text-white">No Portfolio Records Found</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {records.length === 0 
                    ? "This student address does not have any verified records issued on the smart contract yet."
                    : "No records match your active search filter."}
                </p>
              </div>
            </div>
          )}

          {filteredRecords.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredRecords.map((record) => {
                const formattedDate = record.timestamp
                  ? new Date(record.timestamp * 1000).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "On-Chain Record";

                return (
                  <div
                    key={record.id}
                    className="glass-card p-6 rounded-2xl border border-slate-800 flex flex-col justify-between space-y-5 hover:border-rose-500/40"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold uppercase tracking-wider bg-slate-900 border border-slate-800 text-slate-200">
                          {getRecordIcon(record.recordType)}
                          <span className="capitalize">{record.recordType}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          {record.isCached && (
                            <span className="text-[10px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono">
                              Cached
                            </span>
                          )}
                          <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                            <Calendar className="w-3.5 h-3.5 text-slate-500" />
                            {formattedDate}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-white leading-snug">{record.title}</h3>
                        <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">{record.description}</p>
                      </div>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                        <span className="flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                          Issuer:
                        </span>
                        <span className="text-slate-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                          {record.issuer?.slice(0, 6)}...{record.issuer?.slice(-4)}
                        </span>
                      </div>

                      <VerifiedBadge record={record} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
