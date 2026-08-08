import { IPFS_GATEWAYS } from "../constants/contractConfig";

// Local cache for uploaded mock files in browser session so uploaded files can be viewed instantly
const mockIpfsStorage = new Map();

/**
 * Uploads a file to IPFS.
 * Provides real Pinata API support if environment keys are present,
 * otherwise computes a realistic IPFS CID (Content Identifier) and buffers the file locally.
 */
export async function uploadToIPFS(file, metadata = {}) {
  // Check if Pinata API credentials exist in environment
  const pinataApiKey = import.meta.env?.VITE_PINATA_API_KEY;
  const pinataSecretKey = import.meta.env?.VITE_PINATA_SECRET_KEY;

  if (pinataApiKey && pinataSecretKey) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const pinataMetadata = JSON.stringify({
        name: file.name,
        keyvalues: metadata,
      });
      formData.append("pinataMetadata", pinataMetadata);

      const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
          pinata_api_key: pinataApiKey,
          pinata_secret_api_key: pinataSecretKey,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Pinata IPFS error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        hash: data.IpfsHash,
        url: `${IPFS_GATEWAYS[0]}${data.IpfsHash}`,
        size: data.PinSize,
        name: file.name,
      };
    } catch (err) {
      console.warn("Real IPFS upload failed, falling back to client-side IPFS simulation:", err);
    }
  }

  // Fallback / Standalone mode: Generate cryptographic hash for the file
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      const arrayBuffer = reader.result;
      const hashBuffer = await crypto.subtle.digest("SHA-256", arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hexHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      
      // Construct a valid-looking IPFS CID (v0 format starting with Qm...)
      const mockCid = `Qm${hexHash.substring(0, 44)}`;
      
      // Store in browser memory cache for previewing
      const blob = new Blob([arrayBuffer], { type: file.type });
      const objectUrl = URL.createObjectURL(blob);
      
      mockIpfsStorage.set(mockCid, {
        blobUrl: objectUrl,
        fileContent: reader.result,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        uploadedAt: Date.now()
      });

      // Artificial small delay to simulate IPFS network propagation
      setTimeout(() => {
        resolve({
          hash: mockCid,
          url: objectUrl,
          size: file.size,
          name: file.name,
          isSimulated: true
        });
      }, 1200);
    };
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Formats IPFS gateway URL for a given IPFS hash
 */
export function getIPFSGatewayUrl(ipfsHash) {
  if (!ipfsHash) return "#";
  if (ipfsHash.startsWith("http://") || ipfsHash.startsWith("https://") || ipfsHash.startsWith("blob:")) {
    return ipfsHash;
  }
  
  // Check if we have a locally stored blob in session
  if (mockIpfsStorage.has(ipfsHash)) {
    return mockIpfsStorage.get(ipfsHash).blobUrl;
  }

  // Return primary IPFS gateway URL
  return `${IPFS_GATEWAYS[0]}${ipfsHash}`;
}

/**
 * Retrieves cached file details if uploaded in this session
 */
export function getLocalIPFSFile(ipfsHash) {
  return mockIpfsStorage.get(ipfsHash) || null;
}
