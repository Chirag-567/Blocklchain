import { Link } from "react-router-dom";
import { 
  ShieldCheck, 
  Wallet, 
  Award, 
  Search, 
  PlusCircle, 
  ArrowRight, 
  Database, 
  Globe2, 
  Sparkles,
  AlertTriangle,
  RefreshCw,
  Building2
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { DEFAULT_CHAIN_ID } from "../constants/contractConfig";

export default function Home() {
  const { 
    account, 
    role, 
    networkName, 
    isCorrectNetwork, 
    connectWallet, 
    switchNetwork,
    demoMode
  } = useWallet();

  const sampleStudentAddress = "0x71C7656EC7ab88b098defB751B7401B5f6d8976F";

  return (
    <div className="space-y-16 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      <div className="text-center space-y-6 pt-6 pb-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold tracking-wide">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Polygon Amoy & Ethereum Sepolia Testnet</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto">
          Verifiable Student Portfolios Powered by <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 bg-clip-text text-transparent">Blockchain Smart Contracts</span>
        </h1>

        <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          EduTrust brings permanent, tamper-proof verification to academic achievements, capstone projects, course grades, and certificates. Stored directly on-chain with decentralized IPFS document storage.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {!account ? (
            <button
              onClick={connectWallet}
              className="flex items-center gap-2.5 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
            >
              <Wallet className="w-5 h-5" />
              <span>Connect Wallet (MetaMask)</span>
            </button>
          ) : (
            <Link
              to={`/portfolio/${account}`}
              className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-105"
            >
              <Award className="w-5 h-5" />
              <span>View My On-Chain Portfolio</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}

          <Link
            to={`/portfolio/${sampleStudentAddress}`}
            className="flex items-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-sm rounded-xl transition-all"
          >
            <span>Explore Demo Portfolio</span>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
        </div>
      </div>

      <div className="glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-indigo-400 font-semibold">
                Wallet Status
              </span>
              {account && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Active
                </span>
              )}
            </div>

            {account ? (
              <div className="space-y-1">
                <div className="text-xl sm:text-2xl font-bold font-mono text-white break-all">
                  {account}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                  <span>Network: <strong className="text-slate-200">{networkName}</strong></span>
                  <span>•</span>
                  <span>Role: <strong className="text-indigo-300 capitalize">{role}</strong></span>
                  {demoMode && (
                    <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30 text-[10px]">
                      Demo Mode Active
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold text-white">Wallet Disconnected</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Connect your Web3 wallet (e.g. MetaMask) to issue new student credentials or verify permissions.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
            {account ? (
              <>
                {!isCorrectNetwork && !demoMode && (
                  <button
                    onClick={() => switchNetwork(80002)}
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium rounded-xl text-xs transition-all shadow-md"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Switch Network</span>
                  </button>
                )}
                {role === "issuer" && (
                  <Link
                    to="/issue"
                    className="flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-xl text-xs transition-all shadow-md"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Issue Credentials</span>
                  </Link>
                )}
              </>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-xl shadow-md transition-all"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect MetaMask</span>
              </button>
            )}
          </div>
        </div>

        {account && !isCorrectNetwork && !demoMode && (
          <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-start gap-3 text-amber-200 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="flex-1 space-y-1">
              <h4 className="font-semibold text-white">Wrong Network Warning</h4>
              <p>
                Your wallet is currently connected to <strong>{networkName}</strong>. Smart contract operations require Polygon Amoy (Chain ID 80002) or Sepolia Testnet.
              </p>
              <div className="pt-2">
                <button
                  onClick={() => switchNetwork(DEFAULT_CHAIN_ID)}
                  className="px-3 py-1.5 bg-amber-500 text-slate-950 font-medium rounded-lg text-xs hover:bg-amber-400 transition-colors"
                >
                  Prompt Network Switch to Polygon Amoy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">1. Cryptographic Trust</h3>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Every record (project, course grade, or diploma) is signed on-chain by authorized educational institutions or verified lab mentors.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">2. Decentralized IPFS Storage</h3>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Project source proofs, grade transcripts, and PDF credentials are saved to IPFS. Content hashes are stored immutably inside the smart contract.
          </p>
        </div>

        <div className="glass-card p-6 rounded-2xl space-y-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Globe2 className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold text-white">3. Public Verifiability</h3>
          <p className="text-slate-400 text-xs sm:text-sm leading-relaxed">
            Employers or admission committees can instantly verify any student's records by wallet address or record ID without requiring a wallet connection.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white tracking-tight">App Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <Link to={`/portfolio/${sampleStudentAddress}`} className="glass-card p-5 rounded-2xl hover:border-indigo-500/50 group space-y-3">
            <div className="flex items-center justify-between text-indigo-400">
              <Award className="w-6 h-6" />
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </div>
            <h4 className="font-bold text-white text-base">Public Portfolio</h4>
            <p className="text-slate-400 text-xs">Read-only view listing all on-chain student credentials.</p>
          </Link>

          <Link to="/issue" className="glass-card p-5 rounded-2xl hover:border-emerald-500/50 group space-y-3">
            <div className="flex items-center justify-between text-emerald-400">
              <PlusCircle className="w-6 h-6" />
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </div>
            <h4 className="font-bold text-white text-base">Issue Record</h4>
            <p className="text-slate-400 text-xs">Authorized issuers form for uploading files to IPFS and minting records.</p>
          </Link>

          <Link to="/verify" className="glass-card p-5 rounded-2xl hover:border-purple-500/50 group space-y-3">
            <div className="flex items-center justify-between text-purple-400">
              <Search className="w-6 h-6" />
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </div>
            <h4 className="font-bold text-white text-base">Instant Lookup</h4>
            <p className="text-slate-400 text-xs">Standalone verify tool checking contract storage state directly.</p>
          </Link>

          <Link to="/admin" className="glass-card p-5 rounded-2xl hover:border-amber-500/50 group space-y-3">
            <div className="flex items-center justify-between text-amber-400">
              <Building2 className="w-6 h-6" />
              <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
            </div>
            <h4 className="font-bold text-white text-base">Issuer Admin</h4>
            <p className="text-slate-400 text-xs">Contract owner dashboard to authorize or revoke university issuers.</p>
          </Link>

        </div>
      </div>
    </div>
  );
}
