import { saveChoices } from "./consent";

export const PRIVACY_NOTICE_VERSION = "2026-12-02-v1";
const AUDIT_STORAGE_KEY = "privacy_consent_audit_v1";

export interface ConsentAuditRecord {
  at: number;
  purpose: "advertising";
  choice: "denied";
  noticeVersion: string;
  purposesDisclosed: string[];
  recipients: string[];
  source: "privacy-policy-opt-out";
}

export function readConsentAuditRecords(): ConsentAuditRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(AUDIT_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as ConsentAuditRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordAdvertisingRefusal(): ConsentAuditRecord {
  const entry: ConsentAuditRecord = {
    at: Date.now(),
    purpose: "advertising",
    choice: "denied",
    noticeVersion: PRIVACY_NOTICE_VERSION,
    purposesDisclosed: ["Medição de visitas (PageView)", "Desempenho e otimização de anúncios"],
    recipients: ["Meta Platforms (Pixel 1579153283872953)"],
    source: "privacy-policy-opt-out",
  };

  try {
    const existing = readConsentAuditRecords();
    localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify([...existing, entry]));
  } catch {
    // Storage may be unavailable in restricted contexts; consent choice still applies in memory.
  }

  saveChoices({ advertising: "denied" });
  return entry;
}