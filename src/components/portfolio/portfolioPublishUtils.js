import { CRM_BASE_URL } from "../../services/crmService";
import { getSessionToken } from "../../utils/deviceUtils";
import { MODULES_CATALOG, createInitialPortfolioData } from "./portfolioData";

/**
 * Removes fragile Vite-hashed bundled asset paths (e.g. "/assets/mockup-laptop-XYZ.jpg")
 * before storing a portfolio snapshot on the backend. Preserves https://, http://, and data:image/.
 */
export function sanitizeSnapshotImages(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeSnapshotImages);
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = sanitizeSnapshotImages(v);
    }
    return out;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^\/assets\/[^?#]+\.(png|jpe?g|webp|gif|svg)/i.test(trimmed)) {
      return "";
    }
    return value;
  }
  return value;
}

/**
 * Returns visible modules whose saved content is still identical to default sample data.
 */
export function findModulesWithSampleData(portfolioData, moduleVisibility = {}) {
  const defaults = createInitialPortfolioData();
  const sampleMods = defaults.modules || {};
  const userMods = portfolioData?.modules || {};
  const hits = [];

  for (const mod of MODULES_CATALOG) {
    if (moduleVisibility[mod.id] === false) continue;
    const defMod = sampleMods[mod.id];
    const curMod = userMods[mod.id];
    if (!defMod || !curMod) continue;
    try {
      if (JSON.stringify(sanitizeSnapshotImages(curMod)) === JSON.stringify(sanitizeSnapshotImages(defMod))) {
        hits.push({ id: mod.id, title: mod.title });
      }
    } catch {
      // ignore non-serializable comparisons
    }
  }
  return hits;
}

function buildAuthHeaders() {
  const headers = { Accept: "application/json" };
  const token = getSessionToken();
  if (token) {
    headers["X-Session-Token"] = token;
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Owner-only metadata fetch: GET /lms/portfolio/me/
 */
export async function fetchMyPortfolioStatus() {
  const res = await fetch(`${CRM_BASE_URL}/lms/portfolio/me/`, {
    headers: buildAuthHeaders(),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error || `Failed to load portfolio status (${res.status})`);
  }
  return json;
}

/**
 * Owner-only atomic publish: POST /lms/portfolio/publish/ (multipart pdf + snapshot JSON)
 */
export async function uploadPortfolioSnapshot({
  pdfBlob,
  fileName,
  portfolioData,
  theme,
  moduleVisibility,
  moduleOrder,
}) {
  const token = getSessionToken();
  if (!token) {
    throw new Error("Please log in again to save your portfolio to your account.");
  }

  const sanitizedPortfolio = sanitizeSnapshotImages(portfolioData);
  const showPhone = sanitizedPortfolio?.student?.showPhone !== false;
  const snapshot = {
    portfolio: sanitizedPortfolio,
    theme,
    moduleVisibility: moduleVisibility || {},
    moduleOrder: Array.isArray(moduleOrder) ? moduleOrder : sanitizedPortfolio?.moduleOrder || [],
    showPhone,
  };

  const form = new FormData();
  form.append("pdf", pdfBlob, fileName);
  form.append("snapshot", JSON.stringify(snapshot));

  const res = await fetch(`${CRM_BASE_URL}/lms/portfolio/publish/`, {
    method: "POST",
    headers: buildAuthHeaders(),
    body: form,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new Error(json?.error || `Upload failed (${res.status})`);
  }
  return json;
}
