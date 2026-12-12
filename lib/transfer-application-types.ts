import { calculateAgeFromDob, toArabicNum } from "./utils";
import { toKhmerDigits } from "./inheritance-request-types";

/* ═════════════════════════ Constants ═════════════════════════ */

export const MAX_PARTIES = 10;
export const WITNESS_SLOTS = 2;

export type PropertyType =
  | "លីវ"
  | "ទ្រព្យលីវ"
  | "ទ្រព្យរួមប្តីប្រពន្ធ"
  | "ទ្រព្យខាងប្តី"
  | "ខាងប្រពន្ធ"
  | "ទ្រព្យខាងប្រពន្ធ"
  | "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)"
  | "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)"
  | "កម្មសិទ្ធិអវិភាគ (២នាក់)"
  | "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)"
  | "អនិតិជន (ក្រោម១៨ឆ្នាំ)"
  | "ក្រុមហ៊ុន/អង្គការ/សមាគមន៍/ផ្សេងៗ"
  | "រដ្ឋ"
  | "នីតិបុគ្គលសាធារណៈផ្សេងពីរដ្ឋ"
  | "ទ្រព្យវត្ត"
  | "សហគមន៍ជនជាតិដើមភាគតិច"
  | "ទ្រព្យរួម"
  | "ទ្រព្យផ្ទាល់ខ្លួន"
  | string;

export const INDIVIDUAL_PROPERTY_TYPES: PropertyType[] = [
  "លីវ",
  "ទ្រព្យរួមប្តីប្រពន្ធ",
  "ទ្រព្យខាងប្តី",
  "ទ្រព្យខាងប្រពន្ធ",
  "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)",
  "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)",
  "កម្មសិទ្ធិអវិភាគ (២នាក់)",
  "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)",
  "អនិតិជន (ក្រោម១៨ឆ្នាំ)",
];

export const PROPERTY_TYPES: PropertyType[] = [
  ...INDIVIDUAL_PROPERTY_TYPES,
  "ក្រុមហ៊ុន/អង្គការ/សមាគមន៍/ផ្សេងៗ",
  "ទ្រព្យលីវ",
  "រដ្ឋ",
  "នីតិបុគ្គលសាធារណៈផ្សេងពីរដ្ឋ",
  "ទ្រព្យវត្ត",
  "សហគមន៍ជនជាតិដើមភាគតិច",
  "ទ្រព្យរួម",
  "ទ្រព្យផ្ទាល់ខ្លួន",
];

export const LEGAL_ENTITY_CLASSIFICATION = "ក្រុមហ៊ុន/អង្គការ/សមាគមន៍/ផ្សេងៗ";

export const LEGAL_ENTITY_KINDS = [
  "នីតិបុគ្គល",
  "ក្រុមហ៊ុន",
  "អង្គការ",
  "សមាគមន៍",
  "រដ្ឋ",
  "ទ្រព្យវត្ត",
  "សហគមន៍ជនជាតិដើមភាគតិច",
  "ផ្សេងៗ",
] as const;

export function isSingleOnlyClassification(classification?: string): boolean {
  const c = (classification || "").trim();
  return (
    c === "លីវ" ||
    c === "ទ្រព្យលីវ" ||
    c === "អនិតិជន (ក្រោម១៨ឆ្នាំ)" ||
    c === "រដ្ឋ" ||
    c === "នីតិបុគ្គលសាធារណៈផ្សេងពីរដ្ឋ" ||
    c === "ទ្រព្យវត្ត" ||
    c === "សហគមន៍ជនជាតិដើមភាគតិច" ||
    c === "ទ្រព្យផ្ទាល់ខ្លួន"
  );
}

export function isCoupleLayoutClassification(classification?: string): boolean {
  return (
    !isSingleOnlyClassification(classification) &&
    (classification || "").trim() !== LEGAL_ENTITY_CLASSIFICATION
  );
}

export function hasPersonDetails(p?: PersonData | null): boolean {
  if (!p) return false;
  return Boolean(
    p.id_card_number?.trim() ||
    p.dob?.trim() ||
    p.current_address?.trim() ||
    p.father_name?.trim() ||
    p.mother_name?.trim() ||
    p.pob?.trim(),
  );
}

export function resolvePartyPrimaryAndSpouse(
  party?: SellerParty | BuyerParty | null,
): {
  primary: PersonData;
  spouse: PersonData | null;
  spouseName: string;
} {
  if (!party) {
    return { primary: emptyPersonData(), spouse: null, spouseName: "" };
  }

  const c = (party.property_classification || "").trim();
  const h = party.husband;
  const w = party.wife;
  const p = party.person;

  // Wife's separate property: primary is wife, spouse is husband
  if (c === "ទ្រព្យខាងប្រពន្ធ" || c === "ខាងប្រពន្ធ") {
    const primary = w.full_name ? w : p.full_name ? p : h;
    const spouse = w.full_name && h.full_name ? h : null;
    return {
      primary,
      spouse,
      spouseName: h.full_name || primary.spouse_name || "",
    };
  }

  // Divorced or widowed: honor explicit owner_role if set, else detect from details
  if (
    c === "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)" ||
    c === "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)"
  ) {
    if (party.owner_role === "WIFE") {
      const owner = w.full_name ? w : p.full_name ? p : w;
      return {
        primary: owner,
        spouse: null,
        spouseName: h.full_name || owner.spouse_name || "",
      };
    }
    if (party.owner_role === "HUSBAND") {
      const owner = h.full_name ? h : p.full_name ? p : h;
      return {
        primary: owner,
        spouse: null,
        spouseName: w.full_name || owner.spouse_name || "",
      };
    }

    const wHasDetails =
      hasPersonDetails(w) || (Boolean(w.full_name) && !h.full_name);
    const hHasDetails =
      hasPersonDetails(h) || (Boolean(h.full_name) && !w.full_name);

    if (wHasDetails && !hasPersonDetails(h)) {
      return {
        primary: w,
        spouse: null,
        spouseName: h.full_name || w.spouse_name || "",
      };
    }
    if (hHasDetails) {
      return {
        primary: h,
        spouse: null,
        spouseName: w.full_name || h.spouse_name || "",
      };
    }
    if (p.full_name) {
      return {
        primary: p,
        spouse: null,
        spouseName: p.spouse_name || "",
      };
    }
  }

  // Single-only classifications use party.person (fallback to husband/wife)
  if (isSingleOnlyClassification(c)) {
    const single = p.full_name ? p : h.full_name ? h : w;
    return {
      primary: single,
      spouse: null,
      spouseName: single.spouse_name || "",
    };
  }

  // Default / Couple / Co-ownership / Husband's property
  const primary = h.full_name ? h : w.full_name ? w : p;
  const spouse =
    primary === h && w.full_name ? w : primary === w && h.full_name ? h : null;
  return {
    primary,
    spouse,
    spouseName: spouse?.full_name || primary.spouse_name || "",
  };
}

export const PURPOSES = [
  { key: "whole", label: "ការផ្ទេរកម្មសិទ្ធិទាំងមូល" },
  { key: "part", label: "ការផ្ទេរកម្មសិទ្ធិមួយផ្នែក" },
  {
    key: "coWhole",
    label:
      "ការផ្ទេរចំណែកកម្មសិទ្ធិអវិភាគទាំងមូលរបស់ម្ចាស់កម្មសិទ្ធិអវិភាគឈ្មោះ",
  },
  {
    key: "coPart",
    label:
      "ការផ្ទេរចំណែកកម្មសិទ្ធិអវិភាគមួយផ្នែករបស់ម្ចាស់កម្មសិទ្ធិអវិភាគឈ្មោះ",
  },
] as const;

export const CAUSES = [
  { key: "sale", label: "ការលក់ទិញ" },
  { key: "gift", label: "ប្រទានកម្ម" },
  { key: "exchange", label: "ការដូរ" },
  { key: "succession", label: "សន្តតិកម្ម" },
  { key: "inheritanceSplit", label: "ការបែងចែកមត៌ក" },
  { key: "bequest", label: "អច្ច័យទាន" },
  { key: "judgment", label: "សាលក្រម/សាលដីកា" },
  { key: "coSplit", label: "ការបែងចែកកម្មសិទ្ធិអវិភាគ" },
  { key: "renounce", label: "ការលះបង់ចំណែកកម្មសិទ្ធិអវិភាគ" },
  { key: "other", label: "ផ្សេងៗ" },
] as const;

export type TransferPurpose = (typeof PURPOSES)[number]["key"];
export type TransferCause = (typeof CAUSES)[number]["key"];

export const LAND_USE_TYPES = [
  "សាងសង់",
  "លំនៅឋាន",
  "កសិកម្ម",
  "ពាណិជ្ជកម្ម",
  "ឧស្សាហកម្ម",
  "ចម្ការ",
];

export const USAGE_NATURES = ["ឯកជន", "រដ្ឋ", "សមូហភាព", "វត្តអារាម"];

export const POSSESSION_SOURCES = [
  "ទិញ",
  "ផ្ទេរសិទ្ធិ",
  "ទទួលមរតក",
  "ប្រទានកម្ម",
  "កាន់កាប់ស្របច្បាប់",
  "សម្បទាន",
];

/* ═════════════════════════ Interfaces ═════════════════════════ */

export interface ParcelAndProperty {
  parcel_number: string;
  location: string;
  streetNo?: string;
  village?: string;
  sangkat?: string;
  khan?: string;
  city?: string;
  property_characteristics: {
    property_type: PropertyType;
    size: string;
    land_use_type: string;
    usage_nature: string;
    source_of_acquisition: string;
    acquisition_year: string;
  };
  boundaries: {
    north: string;
    south: string;
    east: string;
    west: string;
  };
  registration_date: string;
}

export interface PersonData {
  full_name: string;
  id_card_number: string;
  dob: string;
  nationality: string;
  gender?: string;
  marital_status?: string;
  pob: string;
  father_name: string;
  mother_name: string;
  current_address: string;
  spouse_name?: string;
}

export interface CoOwnershipOwner extends PersonData {
  share: number | null;
  fractionNumerator?: number | null;
}

export type ShareInputMode = "percentage" | "fraction";

export function splitSharesEqually<T extends { share: number | null }>(
  owners: T[],
): T[] {
  if (!owners.length) return owners;
  const baseShare = Math.floor((100 / owners.length) * 100) / 100;
  return owners.map((owner, index) => ({
    ...owner,
    share:
      index === owners.length - 1
        ? Number((100 - baseShare * (owners.length - 1)).toFixed(2))
        : baseShare,
  }));
}

export function defaultCoOwnershipShares<T extends { share: number | null }>(
  owners: T[],
): T[] {
  if (owners.length !== 3) return splitSharesEqually(owners);
  return owners.map((owner, index) => ({
    ...owner,
    share: [30, 30, 40][index],
  }));
}

export function sharePercentFromFraction(
  numerator: number,
  denominator: number,
): number {
  if (
    !Number.isInteger(numerator) ||
    !Number.isInteger(denominator) ||
    denominator < 1 ||
    numerator < 0 ||
    numerator > denominator
  ) {
    return 0;
  }
  return Number(((numerator / denominator) * 100).toFixed(6));
}

export function fractionNumeratorFromShare(
  share: number | null,
  denominator: number,
): number | null {
  if (
    share === null ||
    !Number.isFinite(share) ||
    !Number.isInteger(denominator) ||
    denominator < 1
  ) {
    return null;
  }
  const numerator = Math.round((share / 100) * denominator);
  return Math.abs(sharePercentFromFraction(numerator, denominator) - share) <=
    0.001
    ? numerator
    : null;
}

export function fractionNumeratorsTotal<
  T extends { fractionNumerator?: number | null },
>(owners: T[]): number {
  return owners.reduce(
    (total, owner) =>
      total +
      (typeof owner.fractionNumerator === "number" &&
      Number.isInteger(owner.fractionNumerator)
        ? owner.fractionNumerator
        : 0),
    0,
  );
}

export function isFractionsValid<
  T extends { fractionNumerator?: number | null },
>(owners: T[]): boolean {
  const denominator = owners.length;
  return (
    denominator >= 2 &&
    denominator <= 10 &&
    owners.every(
      (owner) =>
        typeof owner.fractionNumerator === "number" &&
        Number.isInteger(owner.fractionNumerator) &&
        owner.fractionNumerator >= 0 &&
        owner.fractionNumerator <= denominator,
    ) &&
    fractionNumeratorsTotal(owners) === denominator
  );
}

export function formatFraction(numerator: number, denominator: number): string {
  if (
    !Number.isInteger(numerator) ||
    !Number.isInteger(denominator) ||
    denominator < 1
  ) {
    return "";
  }
  return `${toKhmerDigits(String(numerator))}/${toKhmerDigits(String(denominator))}`;
}

export function emptyCoOwnershipOwner(): CoOwnershipOwner {
  return { ...emptyPersonData(), share: null, fractionNumerator: null };
}

export function formatShare(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "";
  const formatted = Number(value.toFixed(3)).toString();
  return `${toKhmerDigits(formatted)}%`;
}

export function sharesTotal<T extends { share: number | null }>(
  owners: T[],
): number {
  return owners.reduce(
    (total, owner) =>
      total +
      (owner.share !== null && Number.isFinite(owner.share) ? owner.share : 0),
    0,
  );
}

export function isSharesValid<T extends { share: number | null }>(
  owners: T[],
): boolean {
  return (
    owners.length >= 2 &&
    owners.length <= 10 &&
    owners.every(
      (owner) =>
        owner.share !== null &&
        Number.isFinite(owner.share) &&
        owner.share >= 0,
    ) &&
    Math.abs(sharesTotal(owners) - 100) <= 0.001
  );
}

export interface LegalEntityData {
  entity_type?: string;
  entity_name: string;
  charter_number: string;
  head_office_address: string;
  representative_name: string;
  representative_role: string;
  representative_id: string;
  representative_dob: string;
  representative_nationality: string;
  representative_pob: string;
  representative_father: string;
  representative_mother: string;
  representative_address: string;
}

export interface PartyRoleOptions {
  owner_role?: "HUSBAND" | "WIFE";
  has_court_verdict?: boolean;
  has_representative?: boolean;
  representative_name?: string;
  representative_person?: PersonData;
  owners: CoOwnershipOwner[];
  representativeIndex: number | null;
  sharesTouched: boolean;
  shareInputMode?: ShareInputMode;
}

export interface SellerParty extends PartyRoleOptions {
  seller_type: "INDIVIDUAL" | "LEGAL_ENTITY";
  property_classification: PropertyType;
  marital_status: "MARRIED" | "SINGLE";
  husband: PersonData;
  wife: PersonData;
  person: PersonData;
  legal_entity: LegalEntityData;
}

export interface BuyerParty extends PartyRoleOptions {
  buyer_type: "INDIVIDUAL" | "LEGAL_ENTITY";
  property_classification: PropertyType;
  marital_status: "MARRIED" | "SINGLE";
  person: PersonData;
  husband: PersonData;
  wife: PersonData;
  legal_entity: LegalEntityData;
}

export interface WitnessData {
  full_name: string;
  id_card_number: string;
  dob_or_age: string;
  residence_address: string;
}

export interface TransferApplication {
  id?: string;
  title?: string;
  parcel_and_property: ParcelAndProperty;
  purpose: TransferPurpose;
  coOwnerName?: string;
  coOwnerNo?: string;
  cause: TransferCause;
  causeOther?: string;
  causeDate?: string;
  newCoOwnerShare?: string;
  date: string; // Application date
  attachments: string;
  sellers: SellerParty[];
  buyers: BuyerParty[];
  witnesses: [WitnessData, WitnessData];
  createdAt?: string;
  updatedAt?: string;
}

/* ═════════════════════════ Factories ═════════════════════════ */

export function emptyPersonData(): PersonData {
  return {
    full_name: "",
    id_card_number: "",
    dob: "",
    nationality: "ខ្មែរ",
    gender: "",
    marital_status: "",
    pob: "",
    father_name: "",
    mother_name: "",
    current_address: "",
    spouse_name: "",
  };
}

export function emptyLegalEntityData(): LegalEntityData {
  return {
    entity_type: "នីតិបុគ្គល",
    entity_name: "",
    charter_number: "",
    head_office_address: "",
    representative_name: "",
    representative_role: "",
    representative_id: "",
    representative_dob: "",
    representative_nationality: "ខ្មែរ",
    representative_pob: "",
    representative_father: "",
    representative_mother: "",
    representative_address: "",
  };
}

export function emptySellerParty(): SellerParty {
  return {
    seller_type: "INDIVIDUAL",
    property_classification: "ទ្រព្យរួមប្តីប្រពន្ធ",
    marital_status: "MARRIED",
    has_court_verdict: true,
    has_representative: false,
    representative_name: "",
    representative_person: emptyPersonData(),
    owners: [],
    representativeIndex: null,
    sharesTouched: false,
    shareInputMode: "percentage",
    husband: emptyPersonData(),
    wife: emptyPersonData(),
    person: emptyPersonData(),
    legal_entity: emptyLegalEntityData(),
  };
}

export function emptyBuyerParty(): BuyerParty {
  return {
    buyer_type: "INDIVIDUAL",
    property_classification: "ទ្រព្យរួមប្តីប្រពន្ធ",
    marital_status: "MARRIED",
    has_court_verdict: true,
    has_representative: false,
    representative_name: "",
    representative_person: emptyPersonData(),
    owners: [],
    representativeIndex: null,
    sharesTouched: false,
    shareInputMode: "percentage",
    person: emptyPersonData(),
    husband: emptyPersonData(),
    wife: emptyPersonData(),
    legal_entity: emptyLegalEntityData(),
  };
}

export function emptyWitnessData(): WitnessData {
  return {
    full_name: "",
    id_card_number: "",
    dob_or_age: "",
    residence_address: "",
  };
}

export function emptyTransferApplication(): TransferApplication {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${dd}.${mm}.${yyyy}`;

  return {
    parcel_and_property: {
      parcel_number: "",
      location: "",
      streetNo: "",
      village: "",
      sangkat: "",
      khan: "",
      city: "រាជធានីភ្នំពេញ",
      property_characteristics: {
        property_type: "ទ្រព្យរួមប្តីប្រពន្ធ",
        size: "",
        land_use_type: "សាងសង់",
        usage_nature: "ឯកជន",
        source_of_acquisition: "ទិញ",
        acquisition_year: String(yyyy),
      },
      boundaries: {
        north: "",
        south: "",
        east: "",
        west: "",
      },
      registration_date: `${yyyy}-${mm}-${dd}`,
    },
    purpose: "whole",
    coOwnerName: "",
    coOwnerNo: "",
    cause: "sale",
    causeOther: "",
    causeDate: todayStr,
    newCoOwnerShare: "",
    date: todayStr,
    attachments: "",
    sellers: [emptySellerParty()],
    buyers: [emptyBuyerParty()],
    witnesses: [emptyWitnessData(), emptyWitnessData()],
  };
}

export function createSampleTransferApplication(): TransferApplication {
  return {
    id: "sample-transfer-01",
    title: "ពាក្យសុំផ្ទេរកម្មសិទ្ធិ - ក្បាលដី 12050605-4575",
    parcel_and_property: {
      parcel_number: "12050605-4575",
      location:
        "ភូមិត្រពាំងថ្លឹង១ សង្កាត់ចោមចៅទី១ ខណ្ឌពោធិ៍សែនជ័យ រាជធានីភ្នំពេញ",
      streetNo: "២១៧",
      village: "ត្រពាំងថ្លឹង១",
      sangkat: "ចោមចៅទី១",
      khan: "ពោធិ៍សែនជ័យ",
      city: "រាជធានីភ្នំពេញ",
      property_characteristics: {
        property_type: "ទ្រព្យរួមប្តីប្រពន្ធ",
        size: "157 m²",
        land_use_type: "សាងសង់",
        usage_nature: "ឯកជន",
        source_of_acquisition: "ទិញ",
        acquisition_year: "2005",
      },
      boundaries: {
        north: "ដីឡូត៍លេខ ១២០៥០៦០៥-៤៥៧៤",
        south: "ដីឡូត៍លេខ ១២០៥០៦០៥-៤៥៧៦",
        east: "ផ្លូវលេខ ២១៧",
        west: "ដីឡូត៍លេខ ១២០៥០៦០៥-៤៥៦០",
      },
      registration_date: "06.11.2026",
    },
    purpose: "whole",
    coOwnerName: "",
    coOwnerNo: "",
    cause: "sale",
    causeOther: "",
    causeDate: "06.11.2026",
    newCoOwnerShare: "",
    date: "06.11.2026",
    attachments:
      "វិញ្ញាបនប័ត្រសម្គាល់ម្ចាស់អចលនវត្ថុ, អត្តសញ្ញាណប័ណ្ណ, សៀវភៅគ្រួសារ",
    sellers: [
      {
        seller_type: "INDIVIDUAL",
        property_classification: "ទ្រព្យរួមប្តីប្រពន្ធ",
        marital_status: "MARRIED",
        owners: [],
        representativeIndex: null,
        sharesTouched: false,
        shareInputMode: "percentage",
        has_representative: false,
        representative_name: "",
        representative_person: emptyPersonData(),
        husband: {
          full_name: "ឈូ ស៊ីសេង",
          id_card_number: "010352372(02)",
          dob: "22.02.1973",
          nationality: "ខ្មែរ",
          gender: "ប្រុស",
          marital_status: "មានប្តីប្រពន្ធ",
          pob: "ឃុំត្រពាំងក្រញូង ស្រុកត្រាំកក់ ខេត្តតាកែវ",
          father_name: "ឈូ ស៊ាន",
          mother_name: "សោម យ៉ាន",
          current_address:
            "ភូមិត្រពាំងថ្លឹង១ សង្កាត់ចោមចៅទី១ ខណ្ឌពោធិ៍សែនជ័យ រាជធានីភ្នំពេញ",
        },
        wife: {
          full_name: "ណាង គឹមហុង",
          id_card_number: "010488219(01)",
          dob: "18.05.1976",
          nationality: "ខ្មែរ",
          gender: "ស្រី",
          marital_status: "មានប្តីប្រពន្ធ",
          pob: "ឃុំត្រពាំងក្រញូង ស្រុកត្រាំកក់ ខេត្តតាកែវ",
          father_name: "ណាង សឿន",
          mother_name: "អ៊ុច សុផាត",
          current_address:
            "ភូមិត្រពាំងថ្លឹង១ សង្កាត់ចោមចៅទី១ ខណ្ឌពោធិ៍សែនជ័យ រាជធានីភ្នំពេញ",
        },
        person: emptyPersonData(),
        legal_entity: emptyLegalEntityData(),
      },
    ],
    buyers: [
      {
        buyer_type: "INDIVIDUAL",
        property_classification: "ទ្រព្យរួមប្តីប្រពន្ធ",
        marital_status: "MARRIED",
        owners: [],
        representativeIndex: null,
        sharesTouched: false,
        shareInputMode: "percentage",
        has_representative: false,
        representative_name: "",
        representative_person: emptyPersonData(),
        husband: {
          full_name: "លាង ពៅ",
          id_card_number: "010887766(01)",
          dob: "14.08.1985",
          nationality: "ខ្មែរ",
          gender: "ប្រុស",
          marital_status: "មានប្តីប្រពន្ធ",
          pob: "សង្កាត់ផ្សារដេប៉ូ ខណ្ឌទួលគោក រាជធានីភ្នំពេញ",
          father_name: "លាង ហេង",
          mother_name: "តន់ សារី",
          current_address:
            "ផ្ទះលេខ ៤៥ ផ្លូវលេខ ៣៧១ ភូមិត្នោតជ្រុំ សង្កាត់បឹងទំពន់ទី១ ខណ្ឌមានជ័យ រាជធានីភ្នំពេញ",
        },
        wife: {
          full_name: "មិត្ត ភាព",
          id_card_number: "010998877(02)",
          dob: "12.05.1988",
          nationality: "ខ្មែរ",
          gender: "ស្រី",
          marital_status: "មានប្តីប្រពន្ធ",
          pob: "សង្កាត់ផ្សារដេប៉ូ ខណ្ឌទួលគោក រាជធានីភ្នំពេញ",
          father_name: "មិត្ត គង់",
          mother_name: "ចាន់ ថន",
          current_address:
            "ផ្ទះលេខ ៤៥ ផ្លូវលេខ ៣៧១ ភូមិត្នោតជ្រុំ សង្កាត់បឹងទំពន់ទី១ ខណ្ឌមានជ័យ រាជធានីភ្នំពេញ",
        },
        person: emptyPersonData(),
        legal_entity: emptyLegalEntityData(),
      },
    ],
    witnesses: [
      {
        full_name: "ឡឺក សុជា",
        id_card_number: "090 203 564 (01)",
        dob_or_age: "23.10.2004",
        residence_address: "១ឃុំ ចក្រី ស្រុក រមាសហែក ខេត្ត ស្វាយរៀង",
      },
      {
        full_name: "ទន់ សុភាព",
        id_card_number: "090 455 823 (02)",
        dob_or_age: "23.10.1980",
        residence_address:
          "ភូមិព្រែកតាគង់ សង្កាត់ចាក់អង្រែលើ ខណ្ឌមានជ័យ រាជធានីភ្នំពេញ",
      },
    ],
  };
}

/* ═════════════════════════ Normalizer ═════════════════════════ */

export function normalizeTransferApplication(
  raw: unknown,
): TransferApplication {
  const base = emptyTransferApplication();
  if (!raw || typeof raw !== "object") return base;
  const o = raw as Record<string, unknown>;

  const rawP = (
    o.parcel_and_property && typeof o.parcel_and_property === "object"
      ? o.parcel_and_property
      : {}
  ) as Record<string, unknown>;
  const rawChar = (
    rawP.property_characteristics &&
    typeof rawP.property_characteristics === "object"
      ? rawP.property_characteristics
      : {}
  ) as Record<string, unknown>;
  const rawBound = (
    rawP.boundaries && typeof rawP.boundaries === "object"
      ? rawP.boundaries
      : {}
  ) as Record<string, unknown>;

  const parcel_and_property: ParcelAndProperty = {
    parcel_number: String(rawP.parcel_number || "").trim(),
    location: String(rawP.location || "").trim(),
    streetNo: String(rawP.streetNo || "").trim(),
    village: String(rawP.village || "").trim(),
    sangkat: String(rawP.sangkat || "").trim(),
    khan: String(rawP.khan || "").trim(),
    city: String(rawP.city || "រាជធានីភ្នំពេញ").trim(),
    property_characteristics: {
      property_type:
        (rawChar.property_type as PropertyType) || "ទ្រព្យរួមប្តីប្រពន្ធ",
      size: String(rawChar.size || "").trim(),
      land_use_type: String(rawChar.land_use_type || "សាងសង់").trim(),
      usage_nature: String(rawChar.usage_nature || "ឯកជន").trim(),
      source_of_acquisition: String(
        rawChar.source_of_acquisition || "ទិញ",
      ).trim(),
      acquisition_year: String(
        rawChar.acquisition_year || new Date().getFullYear(),
      ).trim(),
    },
    boundaries: {
      north: String(rawBound.north || "").trim(),
      south: String(rawBound.south || "").trim(),
      east: String(rawBound.east || "").trim(),
      west: String(rawBound.west || "").trim(),
    },
    registration_date: String(
      rawP.registration_date || base.parcel_and_property.registration_date,
    ).trim(),
  };

  const cleanPerson = (p: unknown): PersonData => {
    if (!p || typeof p !== "object") return emptyPersonData();
    const record = p as Record<string, unknown>;
    const value = (key: keyof PersonData) =>
      typeof record[key] === "string" ? (record[key] as string) : "";
    return {
      full_name: value("full_name")
        .replace(/^([ក-អ]|[A-Za-z0-9]+)\s*[\.\)\-]\s*/, "")
        .trim(),
      id_card_number: value("id_card_number"),
      dob: value("dob"),
      nationality: value("nationality") || "ខ្មែរ",
      gender: value("gender"),
      marital_status: value("marital_status"),
      pob: value("pob"),
      father_name: value("father_name"),
      mother_name: value("mother_name"),
      current_address: value("current_address"),
      spouse_name: value("spouse_name"),
    };
  };

  const parseShare = (value: unknown): number | null => {
    if (typeof value === "number") {
      return Number.isFinite(value) ? value : null;
    }
    if (typeof value !== "string" || !value.trim()) return null;
    const parsed = Number(toArabicNum(value).replace(/%/g, "").trim());
    return Number.isFinite(parsed) ? parsed : null;
  };
  const parseFractionNumerator = (value: unknown): number | null => {
    if (typeof value === "number") {
      return Number.isInteger(value) && value >= 0 ? value : null;
    }
    if (typeof value !== "string" || !value.trim()) return null;
    const parsed = Number(toArabicNum(value).trim());
    return Number.isInteger(parsed) && parsed >= 0 ? parsed : null;
  };

  const normalizeOwners = (
    rec: Record<string, unknown>,
    classification: string,
    husband: PersonData,
    wife: PersonData,
    person: PersonData,
  ): {
    owners: CoOwnershipOwner[];
    representativeIndex: number | null;
    sharesTouched: boolean;
    shareInputMode: ShareInputMode;
  } => {
    const rawOwners = Array.isArray(rec.owners) ? rec.owners.slice(0, 10) : [];
    const sharesTouched =
      typeof rec.sharesTouched === "boolean"
        ? rec.sharesTouched
        : rawOwners.some((rawOwner) => {
            if (!rawOwner || typeof rawOwner !== "object") return false;
            return (
              parseShare((rawOwner as Record<string, unknown>).share) !== null
            );
          });
    let owners: CoOwnershipOwner[] = rawOwners.map((rawOwner) => {
      const ownerRecord =
        typeof rawOwner === "object" && rawOwner !== null
          ? (rawOwner as Record<string, unknown>)
          : {};
      return {
        ...cleanPerson(ownerRecord),
        share: parseShare(ownerRecord.share),
        fractionNumerator: parseFractionNumerator(
          ownerRecord.fractionNumerator,
        ),
      };
    });

    const isCoOwnership = classification.startsWith("កម្មសិទ្ធិអវិភាគ");
    if (isCoOwnership && owners.length === 0) {
      const legacyOwners = [husband, wife].some((p) => p.full_name.trim())
        ? [husband, wife]
        : person.full_name.trim()
          ? [person, emptyPersonData()]
          : [emptyPersonData(), emptyPersonData()];
      owners = legacyOwners.map((owner) => ({
        ...owner,
        share: null,
        fractionNumerator: null,
      }));
    }

    if (isCoOwnership) {
      const minimum =
        classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)" ? 3 : 2;
      while (owners.length < minimum) owners.push(emptyCoOwnershipOwner());
      owners = owners.map((owner) => ({
        ...owner,
        fractionNumerator:
          owner.fractionNumerator !== null &&
          owner.fractionNumerator !== undefined &&
          owner.fractionNumerator <= owners.length
            ? owner.fractionNumerator
            : null,
      }));
      if (!sharesTouched && owners.every((owner) => owner.share === null)) {
        owners = defaultCoOwnershipShares(owners);
      }
    }
    const shareInputMode: ShareInputMode =
      rec.shareInputMode === "fraction" ? "fraction" : "percentage";
    if (isCoOwnership && shareInputMode === "fraction") {
      owners = owners.map((owner) => ({
        ...owner,
        share:
          typeof owner.fractionNumerator === "number"
            ? sharePercentFromFraction(owner.fractionNumerator, owners.length)
            : owner.share,
      }));
    }

    const requestedRepresentative =
      typeof rec.representativeIndex === "number" &&
      Number.isInteger(rec.representativeIndex)
        ? rec.representativeIndex
        : null;
    let representativeIndex =
      requestedRepresentative !== null &&
      requestedRepresentative >= 0 &&
      requestedRepresentative < owners.length
        ? requestedRepresentative
        : null;
    const rawRepresentativePerson =
      typeof rec.representative_person === "object" &&
      rec.representative_person !== null
        ? (rec.representative_person as Record<string, unknown>)
        : {};
    const repName = String(
      rec.representative_name || rawRepresentativePerson.full_name || "",
    ).trim();
    if (representativeIndex === null && repName) {
      const matchedIndex = owners.findIndex(
        (owner) => owner.full_name.trim() === repName,
      );
      if (matchedIndex >= 0) representativeIndex = matchedIndex;
    }
    return {
      owners,
      representativeIndex,
      sharesTouched,
      shareInputMode,
    };
  };

  const normalizeParty = <T extends SellerParty | BuyerParty>(
    rawParty: unknown,
    fallback: () => T,
  ): T => {
    const baseParty = fallback();
    const rec =
      typeof rawParty === "object" && rawParty !== null
        ? (rawParty as Record<string, unknown>)
        : {};
    const rawLe =
      typeof rec.legal_entity === "object" && rec.legal_entity !== null
        ? (rec.legal_entity as Partial<LegalEntityData>)
        : {};
    const husband = cleanPerson(rec.husband);
    const wife = cleanPerson(rec.wife);
    const person = cleanPerson(rec.person);
    const classification =
      typeof rec.property_classification === "string" &&
      rec.property_classification
        ? rec.property_classification
        : "ទ្រព្យរួមប្តីប្រពន្ធ";
    const owners = normalizeOwners(rec, classification, husband, wife, person);
    return {
      ...baseParty,
      ...(rec as Partial<T>),
      husband,
      wife,
      person,
      representative_person: cleanPerson(rec.representative_person),
      owners: owners.owners,
      representativeIndex: owners.representativeIndex,
      sharesTouched: owners.sharesTouched,
      shareInputMode: owners.shareInputMode,
      legal_entity: {
        ...emptyLegalEntityData(),
        ...rawLe,
      },
      property_classification: classification,
      ...(classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)"
        ? { has_representative: true }
        : {}),
    };
  };

  const sellers =
    Array.isArray(o.sellers) && o.sellers.length > 0
      ? o.sellers
          .slice(0, MAX_PARTIES)
          .map((s) => normalizeParty(s, emptySellerParty))
      : [emptySellerParty()];

  const buyers =
    Array.isArray(o.buyers) && o.buyers.length > 0
      ? o.buyers
          .slice(0, MAX_PARTIES)
          .map((b) => normalizeParty(b, emptyBuyerParty))
      : [emptyBuyerParty()];

  const rawW = Array.isArray(o.witnesses) ? o.witnesses : [];
  const witnesses: [WitnessData, WitnessData] = [
    (rawW[0] as WitnessData) || emptyWitnessData(),
    (rawW[1] as WitnessData) || emptyWitnessData(),
  ];

  return {
    id: typeof o.id === "string" ? o.id : undefined,
    title: typeof o.title === "string" ? o.title : undefined,
    parcel_and_property,
    purpose: (o.purpose as TransferPurpose) || "whole",
    coOwnerName: String(o.coOwnerName || "").trim(),
    coOwnerNo: String(o.coOwnerNo || "").trim(),
    cause: (o.cause as TransferCause) || "sale",
    causeOther: String(o.causeOther || "").trim(),
    causeDate: String(o.causeDate || base.causeDate).trim(),
    newCoOwnerShare: String(o.newCoOwnerShare || "").trim(),
    date: String(o.date || base.date).trim(),
    attachments: String(o.attachments || "").trim(),
    sellers,
    buyers,
    witnesses,
    createdAt: typeof o.createdAt === "string" ? o.createdAt : undefined,
    updatedAt: typeof o.updatedAt === "string" ? o.updatedAt : undefined,
  };
}
