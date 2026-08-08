import { AlertTriangle, RefreshCw } from "lucide-react";
import { useWallet } from "../hooks/useWallet";

export default function NetworkBanner() {
  const { isCorrectNetwork, status, networkName, switchNetwork, demoMode } = useWallet();

  if (isCorrectNetwork || status !== "wrong_network" || demoMode) {
    return null;
  }

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-200 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>
            <strong className="font-semibold text-white">Wrong Network Detected:</strong> You are currently connected to <span className="underline decoration-amber-400/50">{networkName}</span>. Please switch to Polygon Amoy or Ethereum Sepolia to interact with smart contracts.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => switchNetwork(80002)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-medium rounded-lg text-xs transition-colors shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Switch to Polygon Amoy
          </button>
          <button
            onClick={() => switchNetwork(11155111)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-medium rounded-lg text-xs transition-colors"
          >
            Switch to Sepolia
          </button>
        </div>
      </div>
    </div>
  );
}
