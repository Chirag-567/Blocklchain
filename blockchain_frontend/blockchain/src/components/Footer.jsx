import { ShieldCheck, ExternalLink, Code2 } from "lucide-react";
import { CONTRACT_ADDRESS, SUPPORTED_NETWORKS, DEFAULT_CHAIN_ID } from "../constants/contractConfig";

export default function Footer() {
  const currentNetwork = SUPPORTED_NETWORKS[DEFAULT_CHAIN_ID];

  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950/80 text-slate-400 py-10 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2 text-center md:text-left">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <span>EduTrust Decentralized Credentials</span>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Tamper-proof academic and professional achievements stored on Polygon Amoy & Ethereum Sepolia smart contracts with IPFS integration.
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end gap-2 text-xs">
          <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-[11px]">
            <Code2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400">Contract:</span>
            <span className="text-slate-200">{CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-6)}</span>
            <a
              href={`${currentNetwork.blockExplorerUrls[0]}address/${CONTRACT_ADDRESS}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-400 hover:text-indigo-300 ml-1"
              title="View Smart Contract on Block Explorer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="text-[11px] text-slate-500">
            Target Networks: Polygon Amoy (80002) • Ethereum Sepolia (11155111)
          </div>
        </div>
      </div>
    </footer>
  );
}
