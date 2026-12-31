import { useState, useEffect, useCallback, useMemo } from "react";
import { ethers } from "ethers";
import { SUPPORTED_NETWORKS, DEFAULT_CHAIN_ID, MOCK_ADMIN_ADDRESS, INITIAL_MOCK_ISSUERS } from "../constants/contractConfig";
import { WalletContext } from "./WalletContextCore";

const API_BASE = (import.meta.env?.VITE_API_URL || "http://localhost:5001/api").replace(/\/+$/, "");

async function reportWalletDiagnostic(payload) {
  const fullPayload = {
    ...payload,
    route: typeof window !== "undefined" ? window.location.pathname : "unknown",
    hasEthereum: typeof window !== "undefined" && Boolean(window.ethereum),
  };

  if (fullPayload.level === "INFO") {
    console.info("[Wallet Diagnostic]", fullPayload);
  } else {
    console.error("[Wallet Diagnostic]", fullPayload);
  }

  // Send to Vite dev server terminal middleware
  try {
    fetch("/__wallet_log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullPayload),
    }).catch(() => {});
  } catch {
    // ignore network errors
  }

  // Also send to Express backend terminal logger
  try {
    fetch(`${API_BASE}/diagnostics`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullPayload),
    }).catch(() => {});
  } catch {
    // ignore network errors
  }
}

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [status, setStatus] = useState(() => (typeof window !== "undefined" && window.ethereum ? "disconnected" : "no_wallet"));
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [error, setError] = useState(null);

  const [demoMode, setDemoMode] = useState(false);
  const [demoRole, setDemoRole] = useState("issuer");
  const [demoAddress, setDemoAddress] = useState("0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC");

  const [issuersList, setIssuersList] = useState(INITIAL_MOCK_ISSUERS);
  const [adminAddress, setAdminAddress] = useState(MOCK_ADMIN_ADDRESS);

  const currentNetwork = chainId ? SUPPORTED_NETWORKS[chainId] : null;
  const isCorrectNetwork = Boolean(chainId && SUPPORTED_NETWORKS[chainId]);

  const handleAccountsChanged = useCallback(async (accounts) => {
    if (accounts.length === 0) {
      setAccount(null);
      setSigner(null);
      setStatus(window.ethereum ? "disconnected" : "no_wallet");
    } else {
      const connectedAddr = accounts[0];
      setAccount(connectedAddr);
      setError(null);

      if (window.ethereum) {
        try {
          const browserProvider = new ethers.BrowserProvider(window.ethereum);
          const newSigner = await browserProvider.getSigner();
          setProvider(browserProvider);
          setSigner(newSigner);

          const hexChainId = await window.ethereum.request({ method: "eth_chainId" });
          const parsedId = parseInt(hexChainId, 16);
          setChainId(parsedId);

          if (!SUPPORTED_NETWORKS[parsedId]) {
            setStatus("wrong_network");
          } else {
            setStatus("connected");
          }
        } catch (err) {
          console.error("Error setting signer:", err);
          reportWalletDiagnostic({
            level: "ERROR",
            code: err.code || "SIGNER_INIT_ERROR",
            message: `Error initializing Web3 signer: ${err.message}`,
            details: err.stack || err.toString(),
          });
        }
      }
    }
  }, []);

  const activeAddress = demoMode ? demoAddress : account;
  const role = useMemo(() => {
    if (!activeAddress && !demoMode) return "unconnected";
    const addrLower = (activeAddress || "").toLowerCase();
    if (addrLower === (adminAddress || "").toLowerCase()) return "admin";
    if (issuersList.some(i => i.toLowerCase() === addrLower)) return "issuer";
    return "visitor";
  }, [activeAddress, adminAddress, issuersList, demoMode]);

  useEffect(() => {
    if (typeof window !== "undefined" && window.ethereum) {
      window.ethereum.request({ method: "eth_accounts" })
        .then((accounts) => {
          if (accounts.length > 0) {
            handleAccountsChanged(accounts);
          } else {
            const browserProvider = new ethers.BrowserProvider(window.ethereum);
            setProvider(browserProvider);
          }
        })
        .catch(console.error);

      window.ethereum.request({ method: "eth_chainId" })
        .then((hexChainId) => {
          const parsedId = parseInt(hexChainId, 16);
          setChainId(parsedId);
          if (!SUPPORTED_NETWORKS[parsedId]) {
            setStatus("wrong_network");
          }
        })
        .catch(console.error);
    }
  }, [handleAccountsChanged]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;

    const handleAccountsChangedEvent = (accounts) => {
      handleAccountsChanged(accounts);
    };

    const handleChainChangedEvent = (hexChainId) => {
      const parsedId = parseInt(hexChainId, 16);
      setChainId(parsedId);
      if (!SUPPORTED_NETWORKS[parsedId]) {
        setStatus("wrong_network");
      } else {
        setStatus(account ? "connected" : "disconnected");
      }
      if (window.ethereum) {
        const newProvider = new ethers.BrowserProvider(window.ethereum);
        setProvider(newProvider);
      }
    };

    window.ethereum.on("accountsChanged", handleAccountsChangedEvent);
    window.ethereum.on("chainChanged", handleChainChangedEvent);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener("accountsChanged", handleAccountsChangedEvent);
        window.ethereum.removeListener("chainChanged", handleChainChangedEvent);
      }
    };
  }, [account, handleAccountsChanged]);

  const connectWallet = async () => {
    setError(null);
    if (typeof window === "undefined" || !window.ethereum) {
      const errMsg = "MetaMask or Web3 wallet extension is not installed in your browser.";
      setStatus("no_wallet");
      setError(errMsg);
      reportWalletDiagnostic({
        level: "ERROR",
        demoMode,
        code: "NO_WALLET_EXTENSION",
        message: errMsg,
        details: "window.ethereum is undefined. Install MetaMask extension or enable Web3 provider in browser.",
      });
      return { success: false, code: "NO_WALLET_EXTENSION", error: errMsg };
    }

    try {
      setStatus("connecting");
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      await handleAccountsChanged(accounts);
      if (demoMode) {
        setDemoMode(false);
      }
      reportWalletDiagnostic({
        level: "INFO",
        demoMode: false,
        code: "WALLET_CONNECTED",
        message: `Successfully connected wallet: ${accounts[0]}`,
        details: { account: accounts[0], previousDemoMode: demoMode },
      });
      return { success: true, account: accounts[0] };
    } catch (err) {
      setStatus(account ? "connected" : "disconnected");
      let errMsg = err.message || "Failed to connect wallet.";
      if (err.code === 4001) {
        errMsg = "Connection request rejected by user in MetaMask.";
      } else if (err.code === -32002) {
        errMsg = "A MetaMask connection request is already pending. Please open your MetaMask extension.";
      }
      setError(errMsg);
      reportWalletDiagnostic({
        level: "ERROR",
        demoMode,
        code: err.code || "ETH_REQUEST_ACCOUNTS_FAILED",
        message: errMsg,
        details: { rawMessage: err.message, code: err.code },
      });
      return { success: false, code: err.code, error: errMsg };
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setSigner(null);
    setDemoMode(false);
    setError(null);
    setStatus(typeof window !== "undefined" && window.ethereum ? "disconnected" : "no_wallet");
  };

  const switchNetwork = async (targetChainId = DEFAULT_CHAIN_ID) => {
    setError(null);
    if (typeof window === "undefined" || !window.ethereum) {
      const errMsg = "No Web3 wallet installed to switch networks.";
      setError(errMsg);
      reportWalletDiagnostic({
        level: "ERROR",
        demoMode,
        code: "NO_WALLET_FOR_NETWORK_SWITCH",
        message: errMsg,
        details: { targetChainId },
      });
      return;
    }

    const networkConfig = SUPPORTED_NETWORKS[targetChainId];
    if (!networkConfig) return;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: networkConfig.chainIdHex }],
      });
    } catch (switchError) {
      if (switchError.code === 4902 || switchError.message?.includes("Unrecognized chain")) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: networkConfig.chainIdHex,
                chainName: networkConfig.chainName,
                rpcUrls: networkConfig.rpcUrls,
                nativeCurrency: networkConfig.nativeCurrency,
                blockExplorerUrls: networkConfig.blockExplorerUrls,
              },
            ],
          });
        } catch (addError) {
          const errMsg = "Could not add target network to your wallet.";
          setError(errMsg);
          reportWalletDiagnostic({
            level: "ERROR",
            demoMode,
            code: addError.code || "ADD_CHAIN_FAILED",
            message: errMsg,
            details: { targetChainId, rawMessage: addError.message },
          });
        }
      } else {
        const errMsg = "Network switch request was cancelled or failed.";
        setError(errMsg);
        reportWalletDiagnostic({
          level: "ERROR",
          demoMode,
          code: switchError.code || "SWITCH_CHAIN_FAILED",
          message: errMsg,
          details: { targetChainId, rawMessage: switchError.message },
        });
      }
    }
  };

  const toggleDemoMode = (enabled) => {
    const nextVal = enabled !== undefined ? enabled : !demoMode;
    setDemoMode(nextVal);
    setError(null);
    if (nextVal && !account) {
      setStatus("connected");
    } else if (!nextVal && !account) {
      setStatus(typeof window !== "undefined" && window.ethereum ? "disconnected" : "no_wallet");
    }
  };

  const setDemoRoleHandler = (selectedRole) => {
    setDemoRole(selectedRole);
    if (selectedRole === "admin") {
      setDemoAddress(adminAddress);
    } else if (selectedRole === "issuer") {
      setDemoAddress(issuersList[0] || "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC");
    } else {
      setDemoAddress("0x71C7656EC7ab88b098defB751B7401B5f6d8976F");
    }
  };

  return (
    <WalletContext.Provider
      value={{
        account: activeAddress,
        realAccount: account,
        chainId,
        networkName: currentNetwork ? currentNetwork.chainName : "Unsupported Network",
        isCorrectNetwork,
        status: demoMode ? "connected" : status,
        role,
        provider,
        signer,
        error,
        connectWallet,
        disconnectWallet,
        switchNetwork,
        demoMode,
        demoRole,
        toggleDemoMode,
        setDemoRole: setDemoRoleHandler,
        issuersList,
        setIssuersList,
        adminAddress,
        setAdminAddress,
        reportWalletDiagnostic
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}
