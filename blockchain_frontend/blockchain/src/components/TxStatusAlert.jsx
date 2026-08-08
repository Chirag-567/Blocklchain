import { Loader2, CheckCircle2, AlertCircle, ExternalLink, ShieldCheck } from "lucide-react";
import { SUPPORTED_NETWORKS, DEFAULT_CHAIN_ID } from "../constants/contractConfig";
import { useWallet } from "../hooks/useWallet";

export default function TxStatusAlert({ txState, onClose }) {
  const { chainId } = useWallet();
  if (!txState || txState.step === "idle") return null;

  const currentChain = SUPPORTED_NETWORKS[chainId] || SUPPORTED_NETWORKS[DEFAULT_CHAIN_ID];
  const explorerBase = currentChain.blockExplorerUrls[0];
  const explorerTxUrl = txState.txHash ? `${explorerBase}tx/${txState.txHash}` : null;

  return (
    <div className="rounded-2xl border p-4 sm:p-5 shadow-xl backdrop-blur-md transition-all duration-300 my-4 animate-in fade-in slide-in-from-bottom-3">
      {txState.step === "signing" && (
        <div className="flex items-start gap-4 text-indigo-200 bg-indigo-950/40 border-indigo-500/30 p-4 rounded-xl">
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-white text-base">Signature Requested</h4>
            <p className="text-xs text-indigo-200/80">{txState.message || "Please confirm the transaction prompt in your wallet extension."}</p>
          </div>
        </div>
      )}

      {txState.step === "pending" && (
        <div className="flex items-start gap-4 text-amber-200 bg-amber-950/40 border border-amber-500/30 p-4 rounded-xl">
          <Loader2 className="w-6 h-6 text-amber-400 animate-spin shrink-0 mt-0.5" />
          <div className="space-y-1.5 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-white text-base">Transaction Pending On-Chain</h4>
              <span className="text-[11px] font-mono bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                Broadcasting...
              </span>
            </div>
            <p className="text-xs text-amber-200/80">
              {txState.message || "Writing data to blockchain smart contract. Block mining in progress..."}
            </p>
            {explorerTxUrl && (
              <div className="pt-2">
                <a
                  href={explorerTxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 font-mono hover:underline"
                >
                  <span>Tx Hash: {txState.txHash.slice(0, 14)}...{txState.txHash.slice(-8)}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {txState.step === "confirmed" && (
        <div className="flex items-start gap-4 text-emerald-200 bg-emerald-950/40 border border-emerald-500/30 p-4 rounded-xl">
          <div className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-white text-base flex items-center gap-2">
                <span>Transaction Confirmed</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </h4>
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
            <p className="text-xs text-emerald-200/90">{txState.message || "Record successfully verified and permanently saved on smart contract!"}</p>

            {explorerTxUrl && (
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={explorerTxUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-mono text-xs rounded-lg border border-emerald-500/30 transition-colors"
                >
                  <span>View on Explorer ({txState.txHash.slice(0, 10)}...)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {txState.step === "failed" && (
        <div className="flex items-start gap-4 text-rose-200 bg-rose-950/40 border border-rose-500/30 p-4 rounded-xl">
          <div className="p-2 bg-rose-500/20 rounded-lg text-rose-400 shrink-0">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-white text-base">Transaction Failed</h4>
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-xs text-slate-400 hover:text-white px-2 py-1 bg-slate-800 rounded transition-colors"
                >
                  Dismiss
                </button>
              )}
            </div>
            <p className="text-xs text-rose-200/90 font-mono break-all">{txState.error || "Execution reverted or cancelled by user."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
