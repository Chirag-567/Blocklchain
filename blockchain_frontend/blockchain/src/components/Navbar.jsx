import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  ShieldCheck, 
  Wallet, 
  ChevronDown, 
  Copy, 
  Check, 
  Sparkles, 
  UserCheck, 
  ShieldAlert,
  LogOut,
  Award,
  Search,
  PlusCircle,
  Home as HomeIcon,
  Database
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";

export default function Navbar() {
  const location = useLocation();
  const { backendStatus } = useContract();
  const { 
    account, 
    realAccount,
    status, 
    role, 
    networkName, 
    isCorrectNetwork, 
    connectWallet, 
    disconnectWallet, 
    switchNetwork,
    demoMode,
    demoRole,
    toggleDemoMode,
    setDemoRole
  } = useWallet();

  const [copied, setCopied] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncatedAddress = account 
    ? `${account.slice(0, 6)}...${account.slice(-4)}` 
    : "";

  const isActive = (path) => {
    if (path === "/" && location.pathname === "/") return true;
    if (path !== "/" && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 via-rose-400 to-rose-300 p-0.5 shadow-lg shadow-rose-500/25 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-rose-400 group-hover:text-rose-300 transition-colors" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-white tracking-tight flex items-center gap-1.5">
                  EduTrust <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-mono border border-rose-500/30">Web3</span>
                </span>
                <span className="text-[10px] text-slate-400 hidden sm:inline">Verifiable Student Credentials</span>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800">
            <Link
              to="/"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive("/") 
                  ? "bg-rose-600 text-white shadow-md shadow-rose-500/30" 
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <HomeIcon className="w-3.5 h-3.5" />
              Home
            </Link>

            <Link
              to={`/portfolio/${account || "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"}`}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive("/portfolio") 
                  ? "bg-rose-600 text-white shadow-md shadow-rose-500/30" 
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Portfolio View
            </Link>

            <Link
              to="/issue"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive("/issue") 
                  ? "bg-rose-600 text-white shadow-md shadow-rose-500/30" 
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Add Data / Issue
              {role === "issuer" && (
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              )}
            </Link>

            <Link
              to="/verify"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive("/verify") 
                  ? "bg-rose-600 text-white shadow-md shadow-rose-500/30" 
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              Verify
            </Link>

            <Link
              to="/admin"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive("/admin") 
                  ? "bg-rose-600 text-white shadow-md shadow-rose-500/30" 
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <div 
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                backendStatus?.online 
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" 
                  : "bg-slate-900 text-slate-400 border-slate-800"
              }`}
              title={backendStatus?.online ? `MongoDB Indexer Connected (${backendStatus.database})` : "Backend Indexer Offline (Fallback Mode)"}
            >
              <Database className={`w-3.5 h-3.5 ${backendStatus?.online ? "text-emerald-400" : "text-slate-500"}`} />
              <span className="hidden xl:inline">Backend:</span>
              <span className="font-semibold">{backendStatus?.online ? "Cached" : "Offline"}</span>
            </div>

            <div className="relative">
              <button
                onClick={() => toggleDemoMode()}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  demoMode 
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40" 
                    : "bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
                title="Toggle interactive mode to test UI without live gas or MetaMask"
              >
                <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                <span className="hidden sm:inline">Demo Mode:</span>
                <span className="font-semibold">{demoMode ? "ON" : "OFF"}</span>
              </button>
            </div>

            {account && (
              <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-medium">
                {role === "admin" && (
                  <span className="text-amber-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> Admin
                  </span>
                )}
                {role === "issuer" && (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <UserCheck className="w-3 h-3" /> Authorized Issuer
                  </span>
                )}
                {role === "visitor" && (
                  <span className="text-slate-400">Visitor Wallet</span>
                )}
              </div>
            )}

            {status === "connected" && (
              <button
                onClick={() => switchNetwork(80002)}
                className={`hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono border ${
                  isCorrectNetwork 
                    ? "bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700" 
                    : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isCorrectNetwork ? "bg-emerald-400" : "bg-amber-400"}`}></span>
                <span>{networkName}</span>
              </button>
            )}

            {account ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700/80 rounded-xl text-xs font-mono font-medium text-slate-200 hover:border-slate-600 transition-all shadow-md"
                >
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                  <span>{truncatedAddress}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-3 z-50 animate-in fade-in slide-in-from-top-2">
                    <div className="p-2 border-b border-slate-800 mb-2">
                      <div className="text-[11px] text-slate-400 uppercase tracking-wider mb-1 font-sans">Connected Wallet</div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-medium text-white break-all">{account}</span>
                        <button
                          onClick={() => handleCopy(account)}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors"
                          title="Copy address"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>

                    {demoMode && (
                      <div className="p-2 bg-rose-950/40 border border-rose-500/20 rounded-xl mb-2">
                        <div className="text-[11px] text-rose-300 font-semibold mb-1.5 flex items-center justify-between">
                          <span>Simulated Role Test:</span>
                          <span className="uppercase text-[10px] bg-rose-500/20 px-1.5 py-0.5 rounded text-rose-200">{demoRole}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-1">
                          <button
                            onClick={() => setDemoRole("issuer")}
                            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                              demoRole === "issuer" ? "bg-emerald-600 text-white border-emerald-500" : "bg-slate-900 text-slate-400 border-slate-800"
                            }`}
                          >
                            Issuer
                          </button>
                          <button
                            onClick={() => setDemoRole("admin")}
                            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                              demoRole === "admin" ? "bg-amber-600 text-white border-amber-500" : "bg-slate-900 text-slate-400 border-slate-800"
                            }`}
                          >
                            Admin
                          </button>
                          <button
                            onClick={() => setDemoRole("visitor")}
                            className={`px-2 py-1 rounded text-[11px] font-medium border transition-colors ${
                              demoRole === "visitor" ? "bg-rose-600 text-white border-rose-500" : "bg-slate-900 text-slate-400 border-slate-800"
                            }`}
                          >
                            Visitor
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      {demoMode && !realAccount && (
                        <button
                          onClick={() => {
                            connectWallet();
                            setDropdownOpen(false);
                          }}
                          className="flex items-center gap-2 w-full px-2.5 py-2 text-xs text-rose-300 hover:text-white hover:bg-rose-600/20 rounded-lg transition-colors font-semibold"
                        >
                          <Wallet className="w-4 h-4 text-rose-400" />
                          Connect Real Wallet (MetaMask)
                        </button>
                      )}

                      <Link
                        to={`/portfolio/${account}`}
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2 w-full px-2.5 py-2 text-xs text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
                      >
                        <Award className="w-4 h-4 text-rose-400" />
                        My On-Chain Portfolio
                      </Link>

                      <button
                        onClick={() => {
                          disconnectWallet();
                          setDropdownOpen(false);
                        }}
                        className="flex items-center gap-2 w-full px-2.5 py-2 text-xs text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        {demoMode && !realAccount ? "Exit Demo Mode" : "Disconnect Wallet"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={connectWallet}
                className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-medium text-xs rounded-xl shadow-lg shadow-rose-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Wallet className="w-4 h-4" />
                <span>Connect Wallet</span>
              </button>
            )}
          </div>
        </div>

        <div className="md:hidden flex items-center justify-around border-t border-slate-800/80 py-2">
          <Link to="/" className={`text-xs flex flex-col items-center gap-1 ${isActive('/') ? 'text-rose-400' : 'text-slate-400'}`}>
            <HomeIcon className="w-4 h-4" /> Home
          </Link>
          <Link to={`/portfolio/${account || "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"}`} className={`text-xs flex flex-col items-center gap-1 ${isActive('/portfolio') ? 'text-rose-400' : 'text-slate-400'}`}>
            <Award className="w-4 h-4" /> Portfolio
          </Link>
          <Link to="/issue" className={`text-xs flex flex-col items-center gap-1 ${isActive('/issue') ? 'text-rose-400' : 'text-slate-400'}`}>
            <PlusCircle className="w-4 h-4" /> Add Data
          </Link>
          <Link to="/verify" className={`text-xs flex flex-col items-center gap-1 ${isActive('/verify') ? 'text-rose-400' : 'text-slate-400'}`}>
            <Search className="w-4 h-4" /> Verify
          </Link>
          <Link to="/admin" className={`text-xs flex flex-col items-center gap-1 ${isActive('/admin') ? 'text-rose-400' : 'text-slate-400'}`}>
            <ShieldAlert className="w-4 h-4" /> Admin
          </Link>
        </div>
      </div>
    </header>
  );
}
