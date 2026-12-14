import { getUserScopedStorageKey } from "./user-scoped-storage";
import {
  MAX_PARTIES,
  WITNESS_SLOTS,
  PROPERTY_TYPES,
  LAND_USE_TYPES,
  USAGE_NATURES,
  POSSESSION_SOURCES,
  PropertyType,
  TransferPurpose,
  TransferCause,
  ParcelAndProperty,
  PersonData,
  LegalEntityData,
  SellerParty,
  BuyerParty,
  WitnessData,
  TransferApplication,
  emptyPersonData,
  emptyLegalEntityData,
  emptySellerParty,
  emptyBuyerParty,
  emptyWitnessData,
  emptyTransferApplication,
  createSampleTransferApplication,
  normalizeTransferApplication,
} from "./transfer-application-types";

export {
  MAX_PARTIES,
  WITNESS_SLOTS,
  PROPERTY_TYPES,
  LAND_USE_TYPES,
  USAGE_NATURES,
  POSSESSION_SOURCES,
  emptyPersonData,
  emptyLegalEntityData,
  emptySellerParty,
  emptyBuyerParty,
  emptyWitnessData,
};

export type {
  PropertyType,
  TransferPurpose,
  TransferCause,
  ParcelAndProperty,
  PersonData,
  LegalEntityData,
  SellerParty,
  BuyerParty,
  WitnessData,
};

/* ═════════════════════════ Perpetual Lease Constants ═════════════════════════ */

export const PERPETUAL_LEASE_PURPOSES = [
  { key: "whole", label: "ការផ្ទេរសិទ្ធិជួលអចិន្រ្តៃយ៍ទាំងមូល" },
  { key: "part", label: "ការផ្ទេរសិទ្ធិជួលអចិន្រ្តៃយ៍មួយផ្នែក" },
  {
    key: "coWhole",
    label:
      "ការផ្ទេរចំណែកសិទ្ធិជួលអចិន្រ្តៃយ៍អវិភាគទាំងមូលរបស់ម្ចាស់សិទ្ធិអវិភាគឈ្មោះ",
  },
  {
    key: "coPart",
    label:
      "ការផ្ទេរចំណែកសិទ្ធិជួលអចិន្រ្តៃយ៍អវិភាគមួយផ្នែករបស់ម្ចាស់សិទ្ធិអវិភាគឈ្មោះ",
  },
] as const;

export const PERPETUAL_LEASE_CAUSES = [
  { key: "sale", label: "ការលក់ទិញ / ផ្ទេរសិទ្ធិជួល" },
  { key: "gift", label: "ប្រទានកម្ម" },
  { key: "exchange", label: "ការដូរ" },
  { key: "succession", label: "សន្តតិកម្ម" },
  { key: "inheritanceSplit", label: "ការបែងចែកមត៌ក" },
  { key: "bequest", label: "អច្ច័យទាន" },
  { key: "judgment", label: "សាលក្រម/សាលដីកា" },
  { key: "coSplit", label: "ការបែងចែកសិទ្ធិជួលអវិភាគ" },
  { key: "renounce", label: "ការលះបង់ចំណែកសិទ្ធិជួលអវិភាគ" },
  { key: "other", label: "ផ្សេងៗ" },
] as const;

export interface PerpetualLeaseTransfer extends TransferApplication {
  leaseContractNo?: string;
  leaseDuration?: string;
  leaseStartDate?: string;
}

/* ═════════════════════════ Factories & Normalizer ═════════════════════════ */

export function emptyPerpetualLeaseTransfer(): PerpetualLeaseTransfer {
  return {
    ...emptyTransferApplication(),
    leaseContractNo: "",
    leaseDuration: "",
    leaseStartDate: "",
  };
}

export function createSamplePerpetualLeaseTransfer(): PerpetualLeaseTransfer {
  const sample = createSampleTransferApplication();
  return {
    ...sample,
    id: "sample-perpetual-lease-01",
    title: "ពាក្យសុំផ្ទេរសិទ្ធិជួលអចិន្រ្តៃយ៍ - ក្បាលដី 12050605-4575",
    leaseContractNo: "ក.ស.ជ-០០១/២៦",
    leaseDuration: "៥០ ឆ្នាំ",
    leaseStartDate: "06.11.2026",
    attachments:
      "វិញ្ញាបនប័ត្រសិទ្ធិជួលអចិន្រ្តៃយ៍, កិច្ចសន្យាជួលអចិន្រ្តៃយ៍, អត្តសញ្ញាណប័ណ្ណ, សៀវភៅគ្រួសារ",
  };
}

export function normalizePerpetualLeaseTransfer(
  raw: unknown,
): PerpetualLeaseTransfer {
  const base = normalizeTransferApplication(raw);
  const o =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    ...base,
    leaseContractNo: String(o.leaseContractNo || "").trim(),
    leaseDuration: String(o.leaseDuration || "").trim(),
    leaseStartDate: String(o.leaseStartDate || "").trim(),
  };
}

/* ═════════════════════════ Local Storage Persistence ═════════════════════════ */

const DRAFT_KEY = "perpetual_lease_transfer_draft_v1";
const RECORDS_KEY = "perpetual_lease_transfer_records_v1";

export const perpetualLeaseTransferStorage = {
  getDraft: (): PerpetualLeaseTransfer => {
    if (typeof window === "undefined") return emptyPerpetualLeaseTransfer();
    const storageKey = getUserScopedStorageKey(DRAFT_KEY);
    if (!storageKey) return emptyPerpetualLeaseTransfer();
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return emptyPerpetualLeaseTransfer();
      return normalizePerpetualLeaseTransfer(JSON.parse(raw));
    } catch {
      return emptyPerpetualLeaseTransfer();
    }
  },

  saveDraft: (data: PerpetualLeaseTransfer) => {
    if (typeof window === "undefined") return;
    const storageKey = getUserScopedStorageKey(DRAFT_KEY);
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (e) {
      console.warn("Could not save perpetual lease draft:", e);
    }
  },

  listRecords: (): PerpetualLeaseTransfer[] => {
    if (typeof window === "undefined") return [];
    const storageKey = getUserScopedStorageKey(RECORDS_KEY);
    if (!storageKey) return [];
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed)
        ? parsed.map(normalizePerpetualLeaseTransfer)
        : [];
    } catch {
      return [];
    }
  },

  saveRecord: (item: PerpetualLeaseTransfer): PerpetualLeaseTransfer => {
    const now = new Date().toISOString();
    const record: PerpetualLeaseTransfer = {
      ...item,
      id: item.id || crypto.randomUUID(),
      createdAt: item.createdAt || now,
      updatedAt: now,
    };
    if (typeof window === "undefined") return record;
    const storageKey = getUserScopedStorageKey(RECORDS_KEY);
    if (!storageKey) return record;
    try {
      const records = perpetualLeaseTransferStorage.listRecords();
      const idx = records.findIndex((r) => r.id === record.id);
      const next =
        idx !== -1
          ? records.map((r, i) => (i === idx ? record : r))
          : [record, ...records];
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (e) {
      console.warn("Could not save perpetual lease record:", e);
    }
    return record;
  },

  deleteRecord: (id: string): PerpetualLeaseTransfer[] => {
    if (typeof window === "undefined") return [];
    const storageKey = getUserScopedStorageKey(RECORDS_KEY);
    if (!storageKey) return [];
    try {
      const records = perpetualLeaseTransferStorage.listRecords();
      const next = records.filter((r) => r.id !== id);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    } catch {
      return [];
    }
  },
};
