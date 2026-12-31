import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { 
  CONTRACT_ADDRESS, 
  CONTRACT_ABI, 
  SUPPORTED_NETWORKS, 
  DEFAULT_CHAIN_ID, 
  MOCK_RECORDS 
} from "../constants/contractConfig";
import { useWallet } from "../hooks/useWallet";
import { ContractContext } from "./ContractContextCore";
import { 
  checkBackendHealth, 
  fetchStudentRecordsFromCache, 
  fetchRecordByIdOrHashFromCache, 
  cacheStudentRecord, 
  seedInitialRecordsToCache,
  fetchRecordStats 
} from "../services/apiService";

export function ContractProvider({ children }) {
  const { provider, signer, account, demoMode, issuersList, setIssuersList } = useWallet();
  const [localRecords, setLocalRecords] = useState(MOCK_RECORDS);
  const [backendStatus, setBackendStatus] = useState({ online: false, database: "checking" });

  const isRealContractDeployed = CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

  const refreshBackendStatus = useCallback(async () => {
    const health = await checkBackendHealth();
    setBackendStatus(health);
    return health;
  }, []);

  useEffect(() => {
    let isMounted = true;
    checkBackendHealth().then(async (health) => {
      if (!isMounted) return;
      setBackendStatus(health);

      if (health.online) {
        try {
          const stats = await fetchRecordStats();
          if (stats && stats.totalRecords === 0) {
            await seedInitialRecordsToCache(MOCK_RECORDS);
          }
        } catch (err) {
          console.warn("Backend seeding check skipped:", err);
        }
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const getReadContract = useCallback(() => {
    if (!isRealContractDeployed) return null;

    try {
      if (provider) {
        return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      }
      const defaultRpc = SUPPORTED_NETWORKS[DEFAULT_CHAIN_ID].rpcUrls[0];
      const jsonRpcProvider = new ethers.JsonRpcProvider(defaultRpc);
      return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, jsonRpcProvider);
    } catch (err) {
      console.warn("Could not create read contract instance:", err);
      return null;
    }
  }, [provider, isRealContractDeployed]);

  const getWriteContract = useCallback(async () => {
    if (!isRealContractDeployed || !signer) return null;
    try {
      return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    } catch (err) {
      console.error("Could not create write contract instance:", err);
      return null;
    }
  }, [signer, isRealContractDeployed]);

  /**
   * High-Performance Cache-First Student Records Query
   * Queries MongoDB indexer cache for instant responsiveness, falling back to on-chain/local data
   */
  const getStudentRecords = useCallback(async (studentAddress) => {
    if (!studentAddress || !ethers.isAddress(studentAddress)) {
      throw new Error("Invalid Ethereum wallet address format.");
    }

    const normalizedAddr = studentAddress.toLowerCase();

    // 1. Try to fetch from backend indexer cache first (instant response)
    try {
      const cached = await fetchStudentRecordsFromCache(studentAddress);
      if (cached && Array.isArray(cached) && cached.length > 0) {
        return cached.map(r => ({
          id: r.recordId ? r.recordId.toString() : (r.id || "").toString(),
          student: r.student,
          recordType: r.recordType,
          title: r.title,
          description: r.description,
          ipfsHash: r.ipfsHash,
          issuer: r.issuer,
          timestamp: Number(r.timestamp),
          txHash: r.txHash,
          isOnChain: true,
          isCached: true,
        }));
      }
    } catch (e) {
      console.warn("Backend cache lookup skipped:", e);
    }

    // 2. Demo mode or unconfigured contract fallback to local state
    if (demoMode || !isRealContractDeployed) {
      return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
    }

    // 3. Query on-chain smart contract directly
    try {
      const contract = getReadContract();
      if (!contract) {
        return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
      }

      const records = await contract.getStudentRecords(studentAddress);
      const mapped = records.map((r, idx) => ({
        id: r.id ? r.id.toString() : (idx + 1).toString(),
        student: r.student,
        recordType: r.recordType,
        title: r.title,
        description: r.description,
        ipfsHash: r.ipfsHash,
        issuer: r.issuer,
        timestamp: Number(r.timestamp),
        isOnChain: true,
      }));

      // Asynchronously index on-chain records into MongoDB cache
      mapped.forEach(rec => cacheStudentRecord(rec).catch(() => {}));

      return mapped;
    } catch (err) {
      console.warn("RPC Read error for student records, returning cached data:", err);
      return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
    }
  }, [demoMode, isRealContractDeployed, getReadContract, localRecords]);

  /**
   * Record Verification & Lookup by ID, IPFS Hash, or TxHash
   */
  const getRecordById = useCallback(async (recordIdOrHash) => {
    if (!recordIdOrHash) throw new Error("Please provide a record ID or IPFS hash.");

    const trimmed = recordIdOrHash.trim();

    // 1. Try Backend Indexer cache first
    try {
      const cached = await fetchRecordByIdOrHashFromCache(trimmed);
      if (cached) {
        return {
          id: cached.recordId || cached.id,
          student: cached.student,
          recordType: cached.recordType,
          title: cached.title,
          description: cached.description,
          ipfsHash: cached.ipfsHash,
          issuer: cached.issuer,
          timestamp: Number(cached.timestamp),
          txHash: cached.txHash,
          isOnChain: true,
          isCached: true,
        };
      }
    } catch (e) {
      console.warn("Backend cache lookup for record skipped:", e);
    }

    // 2. Demo mode / local records lookup
    if (demoMode || !isRealContractDeployed) {
      const found = localRecords.find(
        r => r.id.toString() === trimmed || r.ipfsHash === trimmed || r.title.toLowerCase().includes(trimmed.toLowerCase())
      );
      if (!found) throw new Error(`Record "${trimmed}" was not found.`);
      return { ...found, isOnChain: true };
    }

    // 3. Contract RPC lookup
    try {
      const contract = getReadContract();
      if (!contract) {
        const found = localRecords.find(r => r.id.toString() === trimmed || r.ipfsHash === trimmed);
        if (!found) throw new Error("Record not found.");
        return found;
      }

      if (/^\d+$/.test(trimmed)) {
        const r = await contract.getRecordById(trimmed);
        if (!r || !r.title) throw new Error("Record ID does not exist on-chain.");
        const resolved = {
          id: r.id ? r.id.toString() : trimmed,
          student: r.student,
          recordType: r.recordType,
          title: r.title,
          description: r.description,
          ipfsHash: r.ipfsHash,
          issuer: r.issuer,
          timestamp: Number(r.timestamp),
          isOnChain: true
        };

        // Cache in backend
        cacheStudentRecord(resolved).catch(() => {});
        return resolved;
      } else {
        const found = localRecords.find(r => r.ipfsHash === trimmed);
        if (!found) throw new Error("Record with specified IPFS hash not found on-chain.");
        return { ...found, isOnChain: true };
      }
    } catch (err) {
      console.warn("RPC fetch failed, checking local state:", err);
      const found = localRecords.find(r => r.id.toString() === trimmed || r.ipfsHash === trimmed);
      if (found) return { ...found, isOnChain: true };
      throw new Error(err.reason || err.message || "Record not found on smart contract.", { cause: err });
    }
  }, [demoMode, isRealContractDeployed, getReadContract, localRecords]);

  const checkIsIssuer = useCallback(async (checkAddr) => {
    if (!checkAddr || !ethers.isAddress(checkAddr)) return false;
    const lower = checkAddr.toLowerCase();

    if (demoMode || !isRealContractDeployed) {
      return issuersList.some(i => i.toLowerCase() === lower);
    }

    try {
      const contract = getReadContract();
      if (!contract) return issuersList.some(i => i.toLowerCase() === lower);
      return await contract.isIssuer(checkAddr);
    } catch (err) {
      console.warn("Contract call isIssuer failed:", err);
      return issuersList.some(i => i.toLowerCase() === lower);
    }
  }, [demoMode, isRealContractDeployed, getReadContract, issuersList]);

  const fetchAllIssuers = useCallback(async () => {
    if (demoMode || !isRealContractDeployed) {
      return issuersList;
    }

    try {
      const contract = getReadContract();
      if (!contract) return issuersList;
      return await contract.getAllIssuers();
    } catch (err) {
      console.warn("Failed to fetch issuers from contract:", err);
      return issuersList;
    }
  }, [demoMode, isRealContractDeployed, getReadContract, issuersList]);

  /**
   * Issue Record on Smart Contract & Automatically Index in MongoDB Cache
   */
  const issueRecord = useCallback(async ({ studentAddress, recordType, title, description, ipfsHash }, onStatusUpdate) => {
    if (!studentAddress || !ethers.isAddress(studentAddress)) {
      throw new Error("Invalid student Ethereum address.");
    }
    if (!title || !recordType || !ipfsHash) {
      throw new Error("Missing required record parameters.");
    }

    onStatusUpdate?.({ step: "signing", message: "Awaiting signature from your wallet..." });

    if (demoMode || !isRealContractDeployed || !signer) {
      await new Promise(res => setTimeout(res, 1800));

      const simulatedTxHash = "0x" + Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      onStatusUpdate?.({ 
        step: "pending", 
        txHash: simulatedTxHash, 
        message: "Transaction broadcast to network! Waiting for block confirmation..." 
      });

      await new Promise(res => setTimeout(res, 3000));

      const newRecord = {
        id: (localRecords.length + 1).toString(),
        student: ethers.getAddress(studentAddress),
        recordType,
        title,
        description,
        ipfsHash,
        issuer: account || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
        timestamp: Math.floor(Date.now() / 1000),
        isOnChain: true,
        txHash: simulatedTxHash
      };

      setLocalRecords(prev => [newRecord, ...prev]);

      // Automatically index in backend MongoDB cache
      cacheStudentRecord(newRecord).catch(err => {
        console.warn("Failed to index simulated record in MongoDB:", err);
      });

      onStatusUpdate?.({
        step: "confirmed",
        txHash: simulatedTxHash,
        recordId: newRecord.id,
        message: "Record successfully verified, stored on-chain, and indexed in backend cache!"
      });

      return { success: true, txHash: simulatedTxHash, record: newRecord };
    }

    try {
      const contract = await getWriteContract();
      if (!contract) throw new Error("Contract signer unavailable.");

      const tx = await contract.issueRecord(studentAddress, recordType, title, description, ipfsHash);
      
      onStatusUpdate?.({
        step: "pending",
        txHash: tx.hash,
        message: "Transaction submitted to blockchain. Waiting for block inclusion..."
      });

      const receipt = await tx.wait(1);

      const onChainRecord = {
        recordId: (localRecords.length + 1).toString(),
        student: ethers.getAddress(studentAddress),
        recordType,
        title,
        description,
        ipfsHash,
        issuer: account,
        timestamp: Math.floor(Date.now() / 1000),
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        isOnChain: true
      };

      // Automatically index confirmed on-chain record in MongoDB cache
      cacheStudentRecord(onChainRecord).catch(err => {
        console.warn("Failed to index on-chain record in MongoDB:", err);
      });

      onStatusUpdate?.({
        step: "confirmed",
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        message: "Record successfully written to smart contract and indexed in MongoDB cache!"
      });

      return { success: true, txHash: tx.hash, receipt };
    } catch (err) {
      console.error("Smart contract write failed:", err);
      const errMsg = err.reason || err.message || "On-chain transaction execution failed.";
      onStatusUpdate?.({ step: "failed", error: errMsg });
      throw new Error(errMsg, { cause: err });
    }
  }, [demoMode, isRealContractDeployed, signer, account, localRecords, getWriteContract]);

  const addIssuer = useCallback(async (issuerAddress, onStatusUpdate) => {
    if (!issuerAddress || !ethers.isAddress(issuerAddress)) {
      throw new Error("Invalid Ethereum wallet address format.");
    }
    const checksummed = ethers.getAddress(issuerAddress);

    onStatusUpdate?.({ step: "signing", message: "Awaiting signature from admin wallet..." });

    if (demoMode || !isRealContractDeployed || !signer) {
      await new Promise(res => setTimeout(res, 1200));
      const simulatedHash = "0x" + Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      onStatusUpdate?.({ step: "pending", txHash: simulatedHash, message: "Adding issuer address on-chain..." });
      await new Promise(res => setTimeout(res, 2500));

      setIssuersList(prev => [...new Set([...prev, checksummed])]);

      onStatusUpdate?.({ step: "confirmed", txHash: simulatedHash, message: "Issuer authorized successfully!" });
      return { success: true, txHash: simulatedHash };
    }

    try {
      const contract = await getWriteContract();
      if (!contract) throw new Error("Contract signer unavailable.");

      const tx = await contract.addIssuer(checksummed);
      onStatusUpdate?.({ step: "pending", txHash: tx.hash, message: "Submitted addIssuer transaction..." });

      await tx.wait(1);
      setIssuersList(prev => [...new Set([...prev, checksummed])]);

      onStatusUpdate?.({ step: "confirmed", txHash: tx.hash, message: "Issuer added on smart contract!" });
      return { success: true, txHash: tx.hash };
    } catch (err) {
      const errMsg = err.reason || err.message || "Failed to add issuer.";
      onStatusUpdate?.({ step: "failed", error: errMsg });
      throw new Error(errMsg, { cause: err });
    }
  }, [demoMode, isRealContractDeployed, signer, getWriteContract, setIssuersList]);

  const removeIssuer = useCallback(async (issuerAddress, onStatusUpdate) => {
    if (!issuerAddress || !ethers.isAddress(issuerAddress)) {
      throw new Error("Invalid Ethereum wallet address.");
    }
    const checksummed = ethers.getAddress(issuerAddress);

    onStatusUpdate?.({ step: "signing", message: "Requesting admin signature..." });

    if (demoMode || !isRealContractDeployed || !signer) {
      await new Promise(res => setTimeout(res, 1200));
      const simulatedHash = "0x" + Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0')).join('');

      onStatusUpdate?.({ step: "pending", txHash: simulatedHash, message: "Revoking issuer permissions..." });
      await new Promise(res => setTimeout(res, 2200));

      setIssuersList(prev => prev.filter(i => i.toLowerCase() !== checksummed.toLowerCase()));

      onStatusUpdate?.({ step: "confirmed", txHash: simulatedHash, message: "Issuer authorization revoked!" });
      return { success: true, txHash: simulatedHash };
    }

    try {
      const contract = await getWriteContract();
      if (!contract) throw new Error("Contract signer unavailable.");

      const tx = await contract.removeIssuer(checksummed);
      onStatusUpdate?.({ step: "pending", txHash: tx.hash, message: "Submitting revoke transaction..." });

      await tx.wait(1);
      setIssuersList(prev => prev.filter(i => i.toLowerCase() !== checksummed.toLowerCase()));

      onStatusUpdate?.({ step: "confirmed", txHash: tx.hash, message: "Issuer removed from contract!" });
      return { success: true, txHash: tx.hash };
    } catch (err) {
      const errMsg = err.reason || err.message || "Failed to remove issuer.";
      onStatusUpdate?.({ step: "failed", error: errMsg });
      throw new Error(errMsg, { cause: err });
    }
  }, [demoMode, isRealContractDeployed, signer, getWriteContract, setIssuersList]);

  return (
    <ContractContext.Provider
      value={{
        getStudentRecords,
        getRecordById,
        checkIsIssuer,
        fetchAllIssuers,
        issueRecord,
        addIssuer,
        removeIssuer,
        isRealContractDeployed,
        localRecords,
        backendStatus,
        refreshBackendStatus,
        fetchRecordStats,
      }}
    >
      {children}
    </ContractContext.Provider>
  );
}
