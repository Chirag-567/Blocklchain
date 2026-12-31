/**
 * Backend Indexer & Caching API Service
 * Connects the frontend dApp to the Express + MongoDB backend
 */

const API_BASE = (import.meta.env?.VITE_API_URL || "http://localhost:5001/api").replace(/\/+$/, "");
const HEALTH_URL = API_BASE.replace(/\/api$/, "");

/**
 * Checks backend connectivity and MongoDB database status
 */
export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(HEALTH_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) {
      return { online: false, database: "disconnected" };
    }
    const data = await res.json();
    return {
      online: true,
      database: data.database || "connected",
      message: data.message,
    };
  } catch {
    return { online: false, database: "offline" };
  }
}

/**
 * Fetches cached records for a student address from backend
 */
export async function fetchStudentRecordsFromCache(studentAddress) {
  if (!studentAddress) return [];
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`${API_BASE}/records/student/${encodeURIComponent(studentAddress)}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    console.warn("Backend cache fetch error:", err);
    return null;
  }
}

/**
 * Verifies or fetches a single record by recordId, ipfsHash, or txHash
 */
export async function fetchRecordByIdOrHashFromCache(idOrHash) {
  if (!idOrHash) return null;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const res = await fetch(`${API_BASE}/records/${encodeURIComponent(idOrHash.trim())}`, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (err) {
    console.warn("Backend cache record lookup error:", err);
    return null;
  }
}

/**
 * Indexes / caches a record into MongoDB
 */
export async function cacheStudentRecord(recordData) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);

    const res = await fetch(`${API_BASE}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recordId: recordData.id || recordData.recordId,
        student: recordData.student,
        recordType: recordData.recordType,
        title: recordData.title,
        description: recordData.description || "",
        ipfsHash: recordData.ipfsHash,
        issuer: recordData.issuer,
        timestamp: recordData.timestamp || Math.floor(Date.now() / 1000),
        txHash: recordData.txHash || "",
        blockNumber: recordData.blockNumber || null,
        network: recordData.network || "Polygon Amoy Testnet",
        isOnChain: recordData.isOnChain !== undefined ? recordData.isOnChain : true,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) {
      console.warn("Failed to cache record in backend:", res.statusText);
      return false;
    }
    const json = await res.json();
    return json.success;
  } catch (err) {
    console.warn("Backend caching error:", err);
    return false;
  }
}

/**
 * Seeds initial demo mock records to MongoDB if cache is currently empty
 */
export async function seedInitialRecordsToCache(records) {
  try {
    const res = await fetch(`${API_BASE}/records/seed`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ records }),
    });
    if (!res.ok) return false;
    const json = await res.json();
    return json.success;
  } catch {
    return false;
  }
}

/**
 * Fetches indexer statistics (counts, breakdown, latest credentials)
 */
export async function fetchRecordStats() {
  try {
    const res = await fetch(`${API_BASE}/records/stats`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * Searches and filters all indexed records
 */
export async function searchIndexedRecords({ search = "", recordType = "all", page = 1, limit = 20 } = {}) {
  try {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (recordType && recordType !== "all") params.append("recordType", recordType);
    params.append("page", page);
    params.append("limit", limit);

    const res = await fetch(`${API_BASE}/records?${params.toString()}`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
