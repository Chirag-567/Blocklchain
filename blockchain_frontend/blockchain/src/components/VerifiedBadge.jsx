import { ShieldCheck, ExternalLink, FileText, CheckCircle2, Clock } from "lucide-react";
import { getIPFSGatewayUrl } from "../services/ipfsService";

export default function VerifiedBadge({ record, compact = false }) {
  if (!record) return null;

  const dateStr = record.timestamp
    ? new Date(record.timestamp * 1000).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "On-Chain Record";

  const ipfsUrl = getIPFSGatewayUrl(record.ipfsHash);

  if (compact) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
        <ShieldCheck className="w-3.5 h-3.5" />
        Verified On-Chain
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-900/80 border border-slate-800 rounded-xl text-xs">
      <div className="flex items-center gap-2">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          CRYPTOGRAPHICALLY VERIFIED
        </span>
        <span className="text-slate-400 flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-500" />
          {dateStr}
        </span>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11px]">
        <span className="text-slate-400 hidden sm:inline">IPFS:</span>
        <a
          href={ipfsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 hover:underline transition-colors"
          title="View raw document on IPFS"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{record.ipfsHash?.slice(0, 8)}...{record.ipfsHash?.slice(-6)}</span>
          <ExternalLink className="w-3 h-3 ml-0.5 opacity-70" />
        </a>
      </div>
    </div>
  );
}
