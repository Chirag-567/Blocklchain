import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { 
  ShieldAlert, 
  UserPlus, 
  Trash2, 
  AlertCircle, 
  Building2, 
  Loader2, 
  Lock, 
  UserCheck,
  Wallet
} from "lucide-react";
import { useWallet } from "../hooks/useWallet";
import { useContract } from "../hooks/useContract";
import TxStatusAlert from "../components/TxStatusAlert";

export default function AdminPage() {
  const { account, realAccount, role, connectWallet, demoMode, setDemoRole, error: walletError } = useWallet();
  const { fetchAllIssuers, addIssuer, removeIssuer } = useContract();

  const [issuers, setIssuers] = useState([]);
  const [loadingIssuers, setLoadingIssuers] = useState(true);
  const [newIssuerAddress, setNewIssuerAddress] = useState("");
  const [txState, setTxState] = useState({ step: "idle" });
  const [formError, setFormError] = useState(null);

  const isAdmin = role === "admin";

  useEffect(() => {
    let isMounted = true;
    async function loadIssuers() {
      if (!isAdmin) {
        setLoadingIssuers(false);
        return;
      }
      setLoadingIssuers(true);
      try {
        const list = await fetchAllIssuers();
        if (isMounted) setIssuers(list);
      } catch (err) {
        console.error("Failed to load issuer list:", err);
      } finally {
        if (isMounted) setLoadingIssuers(false);
      }
    }

    loadIssuers();
    return () => { isMounted = false; };
  }, [isAdmin, fetchAllIssuers]);

  const handleAddIssuer = async (e) => {
    e.preventDefault();
    setFormError(null);

    const addr = newIssuerAddress.trim();
    if (!addr || !ethers.isAddress(addr)) {
      setFormError("Please enter a valid 42-character Ethereum address.");
      return;
    }

    if (issuers.some(i => i.toLowerCase() === addr.toLowerCase())) {
      setFormError("This address is already registered as an authorized issuer.");
      return;
    }

    try {
      await addIssuer(addr, (statusUpdate) => {
        setTxState(statusUpdate);
      });
      setNewIssuerAddress("");
      const updatedList = await fetchAllIssuers();
      setIssuers(updatedList);
    } catch (err) {
      console.error("Add issuer transaction failed:", err);
    }
  };

  const handleRemoveIssuer = async (issuerAddr) => {
    setFormError(null);
    try {
      await removeIssuer(issuerAddr, (statusUpdate) => {
        setTxState(statusUpdate);
      });
      const updatedList = await fetchAllIssuers();
      setIssuers(updatedList);
    } catch (err) {
      console.error("Remove issuer transaction failed:", err);
    }
  };

  if (!account || !isAdmin) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 space-y-6">
        {walletError && (
          <div className="p-4 bg-rose-950/50 border border-rose-500/40 rounded-2xl flex items-center gap-3 text-rose-200 text-xs sm:text-sm">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span><strong>Wallet Error:</strong> {walletError}</span>
          </div>
        )}
        <div className="glass-panel p-8 sm:p-12 rounded-3xl border border-rose-500/30 text-center space-y-6 shadow-2xl relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/15 text-rose-400 border border-rose-500/30 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-white">Admin Privileges Required</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {!account 
                ? "Connect the contract owner admin wallet to manage educational issuer authorizations."
                : `Connected wallet ${account.slice(0, 6)}...${account.slice(-4)} does not have admin permissions.`}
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
                onClick={() => setDemoRole("admin")}
                className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Switch to Demo Admin Role</span>
              </button>
            ) : account && (
              <div className="text-xs text-slate-400 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
                Contact contract owner to add your wallet address to admin list.
              </div>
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
            <span className="px-3 py-1 bg-amber-500/15 text-amber-300 rounded-full text-xs font-semibold uppercase tracking-wider border border-amber-500/30 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Contract Owner Dashboard
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Issuer Authorization Management</h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Authorize educational institutions or remove credentials issuers from smart contract access control.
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

      <TxStatusAlert txState={txState} onClose={() => setTxState({ step: "idle" })} />

      {(formError || walletError) && (
        <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-200 text-xs">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{formError || walletError}</span>
        </div>
      )}

      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <UserPlus className="w-5 h-5 text-rose-400" />
          Authorize New Educational Issuer
        </h3>

        <form onSubmit={handleAddIssuer} className="flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            required
            placeholder="Issuer Wallet Address (0x...)"
            value={newIssuerAddress}
            onChange={(e) => setNewIssuerAddress(e.target.value)}
            disabled={txState.step === "signing" || txState.step === "pending"}
            className="flex-1 w-full bg-slate-950 border border-slate-800 focus:border-rose-500 text-slate-100 font-mono text-xs sm:text-sm rounded-xl px-4 py-3 outline-none transition-colors"
          />

          <button
            type="submit"
            disabled={txState.step === "signing" || txState.step === "pending"}
            className="w-full sm:w-auto px-6 py-3 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-md transition-all shrink-0 flex items-center justify-center gap-2"
          >
            {(txState.step === "signing" || txState.step === "pending") ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Broadcasting...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Authorize Issuer</span>
              </>
            )}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            Currently Authorized Issuers
          </h3>
          <span className="text-xs font-mono bg-slate-900 text-slate-300 px-3 py-1 rounded-full border border-slate-800">
            {issuers.length} Authorized
          </span>
        </div>

        {loadingIssuers ? (
          <div className="space-y-3">
            {[1, 2].map(n => (
              <div key={n} className="h-16 bg-slate-900/60 rounded-2xl animate-pulse"></div>
            ))}
          </div>
        ) : issuers.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center text-xs text-slate-400">
            No authorized issuers found on smart contract.
          </div>
        ) : (
          <div className="space-y-3">
            {issuers.map((issuerAddr) => (
              <div
                key={issuerAddr}
                className="glass-card p-4 sm:p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>

                  <div className="space-y-0.5">
                    <div className="font-mono text-xs sm:text-sm font-semibold text-white break-all">
                      {issuerAddr}
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2">
                      <span className="text-emerald-400 font-semibold">Active Issuer</span>
                      {issuerAddr.toLowerCase() === account.toLowerCase() && (
                        <span className="bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded text-[10px]">
                          Your Connected Wallet
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleRemoveIssuer(issuerAddr)}
                  disabled={txState.step === "signing" || txState.step === "pending"}
                  className="px-3.5 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 hover:text-rose-200 border border-rose-500/30 font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 self-end sm:self-center shrink-0"
                  title="Revoke issuer authorization on-chain"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Revoke Issuer</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
