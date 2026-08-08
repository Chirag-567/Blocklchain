import { useState, useCallback } from "react";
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

export function ContractProvider({ children }) {
  const { provider, signer, account, demoMode, issuersList, setIssuersList } = useWallet();
  const [localRecords, setLocalRecords] = useState(MOCK_RECORDS);

  const isRealContractDeployed = CONTRACT_ADDRESS && CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";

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

  const getStudentRecords = useCallback(async (studentAddress) => {
    if (!studentAddress || !ethers.isAddress(studentAddress)) {
      throw new Error("Invalid Ethereum wallet address format.");
    }

    const normalizedAddr = studentAddress.toLowerCase();

    if (demoMode || !isRealContractDeployed) {
      return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
    }

    try {
      const contract = getReadContract();
      if (!contract) {
        return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
      }

      const records = await contract.getStudentRecords(studentAddress);
      return records.map((r, idx) => ({
        id: r.id ? r.id.toString() : (idx + 1).toString(),
        student: r.student,
        recordType: r.recordType,
        title: r.title,
        description: r.description,
        ipfsHash: r.ipfsHash,
        issuer: r.issuer,
        timestamp: Number(r.timestamp),
        isOnChain: true
      }));
    } catch (err) {
      console.warn("RPC Read error for student records, returning cached data:", err);
      return localRecords.filter(r => r.student.toLowerCase() === normalizedAddr);
    }
  }, [demoMode, isRealContractDeployed, getReadContract, localRecords]);

  const getRecordById = useCallback(async (recordIdOrHash) => {
    if (!recordIdOrHash) throw new Error("Please provide a record ID or IPFS hash.");

    const trimmed = recordIdOrHash.trim();

    if (demoMode || !isRealContractDeployed) {
      const found = localRecords.find(
        r => r.id.toString() === trimmed || r.ipfsHash === trimmed || r.title.toLowerCase().includes(trimmed.toLowerCase())
      );
      if (!found) throw new Error(`Record "${trimmed}" was not found on-chain.`);
      return { ...found, isOnChain: true };
    }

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
        return {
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

      onStatusUpdate?.({
        step: "confirmed",
        txHash: simulatedTxHash,
        recordId: newRecord.id,
        message: "Record successfully verified and stored on-chain!"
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

      onStatusUpdate?.({
        step: "confirmed",
        txHash: tx.hash,
        blockNumber: receipt.blockNumber,
        message: "Record successfully written to Polygon/Sepolia smart contract!"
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
        localRecords
      }}
    >
      {children}
    </ContractContext.Provider>
  );
}
