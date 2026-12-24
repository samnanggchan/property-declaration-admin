import {
  declarationsApi,
  landParcelDataCollectionsApi,
  transferApplicationsApi,
} from "./api";
import {
  LegalEntityData,
  PersonData,
  TransferApplication,
  emptyPersonData,
} from "./transfer-application-types";
import { LandDeclaration, PersonFields } from "./types";
import { toArabicNum } from "./utils";
import { getUserScopedStorageKey } from "./user-scoped-storage";

/**
 * Normalizes an ID card string for matching:
 * converts Khmer digits to Arabic, removes whitespace, and strips trailing issue date after `/`.
 */
export function normalizeIdCardForMatch(raw?: string | null): {
  full: string;
  coreDigits: string;
} {
  if (!raw) return { full: "", coreDigits: "" };
  const arabic = toArabicNum(raw).replace(/\s+/g, "").trim();
  const beforeDate = arabic.split("/")[0] || "";
  const coreDigits = beforeDate.replace(/\(.*?\)/g, "").replace(/\D/g, "");
  return {
    full: beforeDate.toLowerCase(),
    coreDigits,
  };
}

function idMatches(
  candidateId: string | undefined,
  queryId: string,
): "exact" | "core" | null {
  const q = normalizeIdCardForMatch(queryId);
  if (!q.full && q.coreDigits.length < 5) return null;
  const c = normalizeIdCardForMatch(candidateId);
  if (!c.full && !c.coreDigits) return null;
  if (q.full && c.full && q.full === c.full) return "exact";
  if (
    q.coreDigits.length >= 6 &&
    c.coreDigits &&
    q.coreDigits === c.coreDigits
  ) {
    return "core";
  }
  return null;
}

function fromDeclarationPersonFields(
  p?: Partial<PersonFields> | null,
  defaultGender?: string,
): PersonData | null {
  if (!p || (!p.idNumber?.trim() && !p.name?.trim())) return null;
  return {
    ...emptyPersonData(),
    full_name: (p.name || "").trim(),
    id_card_number: (p.idNumber || "").trim(),
    dob: (p.dob || "").trim(),
    pob: (p.birthPlace || "").trim(),
    nationality: (p.nationality || "ខ្មែរ").trim(),
    marital_status: (p.status || "").trim(),
    father_name: (p.fatherName || "").trim(),
    mother_name: (p.motherName || "").trim(),
    current_address: (p.address || "").trim(),
    gender: defaultGender || "",
  };
}

function fromLegalEntityRep(le?: LegalEntityData | null): PersonData | null {
  if (
    !le ||
    (!le.representative_id?.trim() && !le.representative_name?.trim())
  ) {
    return null;
  }
  return {
    ...emptyPersonData(),
    full_name: (le.representative_name || "").trim(),
    id_card_number: (le.representative_id || "").trim(),
    dob: (le.representative_dob || "").trim(),
    nationality: (le.representative_nationality || "ខ្មែរ").trim(),
    pob: (le.representative_pob || "").trim(),
    father_name: (le.representative_father || "").trim(),
    mother_name: (le.representative_mother || "").trim(),
    current_address: (le.representative_address || "").trim(),
  };
}

function ensureGender(person: PersonData, fallbackGender?: string): PersonData {
  if (person.gender || !fallbackGender) return person;
  return { ...person, gender: fallbackGender };
}

export function collectPeopleFromTransferApplication(
  app?: TransferApplication | null,
): PersonData[] {
  if (!app) return [];
  const people: PersonData[] = [];

  for (const s of app.sellers || []) {
    if (s.husband?.full_name || s.husband?.id_card_number) {
      people.push(ensureGender(s.husband, "ប្រុស"));
    }
    if (s.wife?.full_name || s.wife?.id_card_number) {
      people.push(ensureGender(s.wife, "ស្រី"));
    }
    if (s.person?.full_name || s.person?.id_card_number) {
      people.push(s.person);
    }
    if (
      s.representative_person?.full_name ||
      s.representative_person?.id_card_number
    ) {
      people.push(s.representative_person);
    }
    const leRep = fromLegalEntityRep(s.legal_entity);
    if (leRep) people.push(leRep);
  }

  for (const b of app.buyers || []) {
    if (b.husband?.full_name || b.husband?.id_card_number) {
      people.push(ensureGender(b.husband, "ប្រុស"));
    }
    if (b.wife?.full_name || b.wife?.id_card_number) {
      people.push(ensureGender(b.wife, "ស្រី"));
    }
    if (b.person?.full_name || b.person?.id_card_number) {
      people.push(b.person);
    }
    if (
      b.representative_person?.full_name ||
      b.representative_person?.id_card_number
    ) {
      people.push(b.representative_person);
    }
    const leRep = fromLegalEntityRep(b.legal_entity);
    if (leRep) people.push(leRep);
  }

  for (const w of app.witnesses || []) {
    if (w?.full_name || w?.id_card_number) {
      people.push({
        ...emptyPersonData(),
        full_name: (w.full_name || "").trim(),
        id_card_number: (w.id_card_number || "").trim(),
        dob: (w.dob_or_age || "").trim(),
        current_address: (w.residence_address || "").trim(),
      });
    }
  }

  return people;
}

function collectPeopleFromDeclaration(
  decl?: LandDeclaration | null,
): PersonData[] {
  if (!decl) return [];
  const candidates: Array<PersonData | null> = [
    fromDeclarationPersonFields(decl.husband, "ប្រុស"),
    fromDeclarationPersonFields(decl.wife, "ស្រី"),
    fromDeclarationPersonFields(decl.seller?.husband, "ប្រុស"),
    fromDeclarationPersonFields(decl.seller?.wife, "ស្រី"),
    fromDeclarationPersonFields(decl.buyer?.husband, "ប្រុស"),
    fromDeclarationPersonFields(decl.buyer?.wife, "ស្រី"),
    fromDeclarationPersonFields(decl.joint?.repPerson),
    fromDeclarationPersonFields(decl.joint?.representativePerson),
  ];
  return candidates.filter((p): p is PersonData => Boolean(p));
}

/**
 * Lists distinct co-owners / individuals entered on the given side ("sellers" | "buyers")
 * so the user can pick one quickly as representative.
 */
export function listSidePeopleCandidates(
  app: TransferApplication,
  side: "sellers" | "buyers",
): PersonData[] {
  const list = side === "sellers" ? app.sellers : app.buyers;
  const seen = new Set<string>();
  const out: PersonData[] = [];

  for (const party of list || []) {
    const rawCandidates = [
      ensureGender(party.husband, "ប្រុស"),
      ensureGender(party.wife, "ស្រី"),
      party.person,
    ];
    for (const p of rawCandidates) {
      const name = (p?.full_name || "").trim();
      const id = (p?.id_card_number || "").trim();
      if (!name && !id) continue;
      const key = `${name}|${normalizeIdCardForMatch(id).full}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(p);
    }
  }
  return out;
}

function collectPeopleFromLandParcelCollection(record: {
  data: Record<string, unknown>;
}): PersonData[] {
  const candidates = record.data.owners;
  if (!Array.isArray(candidates)) return [];
  const people: PersonData[] = [];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    const raw = candidate as Partial<PersonData>;
    const fullName = (raw.full_name || "").trim();
    const idNumber = (raw.id_card_number || "").trim();
    if (!fullName && !idNumber) continue;
    people.push({
      ...emptyPersonData(),
      ...raw,
      full_name: fullName,
      id_card_number: idNumber,
      dob: raw.dob || "",
      nationality: raw.nationality || "",
      pob: raw.pob || "",
      father_name: raw.father_name || "",
      mother_name: raw.mother_name || "",
      current_address: raw.current_address || "",
    });
  }
  return people;
}
function pickBestMatch(
  people: PersonData[],
  idQuery: string,
): PersonData | null {
  let coreFallback: PersonData | null = null;
  for (const person of people) {
    if (!person.full_name?.trim()) continue;
    const matchType = idMatches(person.id_card_number, idQuery);
    if (matchType === "exact") return { ...person };
    if (matchType === "core" && !coreFallback) {
      coreFallback = { ...person };
    }
  }
  return coreFallback;
}

/**
 * Finds a person by ID card number across:
 * 1. Current TransferApplication form
 * 2. LocalStorage drafts
 * 3. Saved Transfer Applications, Land Declarations, and Parcel Collections via backend API
 */
export async function findPersonByIdCard(
  idQuery: string,
  currentApp?: TransferApplication | null,
): Promise<PersonData | null> {
  const q = normalizeIdCardForMatch(idQuery);
  if (!q.full && q.coreDigits.length < 5) return null;

  // 1. Check current form state first
  const currentPeople = collectPeopleFromTransferApplication(currentApp);
  const directMatch = pickBestMatch(currentPeople, idQuery);
  if (directMatch) return directMatch;

  // 2. Check localStorage drafts if in browser
  if (typeof window !== "undefined") {
    for (const key of [
      "transfer_application_draft_v1",
      "perpetual_lease_transfer_draft_v1",
    ]) {
      const storageKey = getUserScopedStorageKey(key);
      if (!storageKey) continue;
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (!raw) continue;
        const parsed = JSON.parse(raw) as TransferApplication;
        const match = pickBestMatch(
          collectPeopleFromTransferApplication(parsed),
          idQuery,
        );
        if (match) return match;
      } catch {
        // Ignore malformed drafts
      }
    }
  }

  // 3. Query backend API records (Transfer Applications + Declarations)
  const searchTerm = q.coreDigits || q.full;
  try {
    const [transfersRes, declarationsRes, collectionsRes] =
      await Promise.allSettled([
        transferApplicationsApi.list({
          page: 1,
          limit: 50,
          search: searchTerm,
        }),
        declarationsApi.list({ page: 1, limit: 50, search: searchTerm }),
        landParcelDataCollectionsApi.findPersonById(q.coreDigits),
      ]);

    if (
      transfersRes.status === "fulfilled" &&
      transfersRes.value?.data?.length
    ) {
      for (const app of transfersRes.value.data) {
        const match = pickBestMatch(
          collectPeopleFromTransferApplication(app),
          idQuery,
        );
        if (match) return match;
      }
    }

    if (
      declarationsRes.status === "fulfilled" &&
      declarationsRes.value?.data?.length
    ) {
      for (const decl of declarationsRes.value.data) {
        const match = pickBestMatch(
          collectPeopleFromDeclaration(decl),
          idQuery,
        );
        if (match) return match;
      }
    }

    if (collectionsRes.status === "fulfilled" && collectionsRes.value) {
      const match = pickBestMatch(
        collectPeopleFromLandParcelCollection({
          data: { owners: [collectionsRes.value] },
        }),
        idQuery,
      );
      if (match) return match;
    }
    // Fallback broader list check if search filter didn't index JSON nested IDs
    const [recentTransfers, recentDecls] = await Promise.allSettled([
      transferApplicationsApi.list({ page: 1, limit: 50 }),
      declarationsApi.list({ page: 1, limit: 50 }),
    ]);

    if (
      recentTransfers.status === "fulfilled" &&
      recentTransfers.value?.data?.length
    ) {
      for (const app of recentTransfers.value.data) {
        const match = pickBestMatch(
          collectPeopleFromTransferApplication(app),
          idQuery,
        );
        if (match) return match;
      }
    }

    if (recentDecls.status === "fulfilled" && recentDecls.value?.data?.length) {
      for (const decl of recentDecls.value.data) {
        const match = pickBestMatch(
          collectPeopleFromDeclaration(decl),
          idQuery,
        );
        if (match) return match;
      }
    }
  } catch {
    // Ignore network errors
  }

  return null;
}
