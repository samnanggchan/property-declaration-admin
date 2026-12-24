import { toArabicNum } from "./utils";

/**
 * លក្ខខណ្ឌនៃចំណែកទ្រព្យអវិភាគ
 * Several people buy one property together and write down each person's share.
 */

export const OWNER_MIN = 2;
/** blank owner rows shown on page 1 when there is no data */
export const OWNER_ROWS = 3;
export const OWNER_SLOTS = 10;
export const DRAFT_KEY = "co_ownership_draft_v1";

export const PROPERTY_KINDS = ["ដី-ផ្ទះ", "ដី", "ផ្ទះ"] as const;

export const PROPERTY_TYPES = [
  "ទ្រព្យរួមប្ដីប្រពន្ធ",
  "ទ្រព្យខាងប្រពន្ធ",
  "ទ្រព្យខាងប្ដី",
  "ទ្រព្យលីវ",
  "រដ្ឋ",
  "នីតិបុគ្គលសាធារណៈផ្សេងពីរដ្ឋ",
  "ទ្រព្យវត្ត",
  "សហគមន៍ជនជាតិដើមភាគតិច",
  "ក្រុមហ៊ុន",
  "ទ្រព្យសមាគម",
  "ព្រះរាជទ្រព្យ",
  "កម្មសិទ្ធិអវិភាគ",
  "សហកម្មសិទ្ធិ",
] as const;

export type PropertyType = (typeof PROPERTY_TYPES)[number];
export type PersonSlot = "ប្ដី" | "ប្រពន្ធ" | "ម្ចាស់";

export const PERSON_RULES = {
  "ទ្រព្យរួមប្ដីប្រពន្ធ": { slots: ["ប្ដី", "ប្រពន្ធ"], owner: null },
  "ទ្រព្យខាងប្ដី": { slots: ["ប្ដី", "ប្រពន្ធ"], owner: "ប្ដី" },
  "ទ្រព្យខាងប្រពន្ធ": { slots: ["ប្ដី", "ប្រពន្ធ"], owner: "ប្រពន្ធ" },
  "ទ្រព្យលីវ": { slots: ["ម្ចាស់"], owner: "ម្ចាស់" },
  រដ្ឋ: { slots: [], owner: null },
  "នីតិបុគ្គលសាធារណៈផ្សេងពីរដ្ឋ": { slots: [], owner: null },
  "ទ្រព្យវត្ត": { slots: [], owner: null },
  "សហគមន៍ជនជាតិដើមភាគតិច": { slots: [], owner: null },
  ក្រុមហ៊ុន: { slots: [], owner: null },
  "ទ្រព្យសមាគម": { slots: [], owner: null },
  "ព្រះរាជទ្រព្យ": { slots: [], owner: null },
  "កម្មសិទ្ធិអវិភាគ": { slots: [], owner: null },
  "សហកម្មសិទ្ធិ": { slots: [], owner: null },
} as const satisfies Record<
  PropertyType,
  { slots: readonly PersonSlot[]; owner: PersonSlot | null }
>;

export interface CoPerson {
  name: string;
  gender: "" | "ប្រុស" | "ស្រី";
  /** a year ("1980") or a full date ("22.02.1980") */
  birthYear: string;
  nationality: string;
  houseNo: string;
  streetNo: string;
  village: string;
  sangkat: string;
  khan: string;
  city: string;
}

export interface CoOwner extends CoPerson {
  share: number | null;
  fractionNumerator?: number | null;
  fractionDenominator?: number | null;
  /** husband/wife who is not a co-owner – used by លិខិតបញ្ជាក់ប្រភេទទ្រព្យ */
  spouse: CoPerson | null;
}

export interface Boundaries {
  north: string;
  south: string;
  east: string;
  west: string;
}

export interface CoOwnership {
  id?: string;
  undividedCoOwnership: boolean;
  owners: CoOwner[];

  propertyType: PropertyType | "";
  propertyKind: string; // ដី-ផ្ទះ
  propertyCount: string; // ០១ កន្លែង
  village: string;
  sangkat: string;
  khan: string;
  city: string;
  titleDeedNo: string; // វិញ្ញាបនបត្រសម្គាល់ម្ចាស់អចលនវត្ថុលេខ
  titleDeedDate: string; // ចុះថ្ងៃទី
  area: string; // ទំហំដី
  propertyHouseNo: string;
  propertyStreetNo: string;
  boundaries: Boundaries;

  /** index in owners; -1 = the last owner */
  representativeIndex: number;
  representativeRequired: boolean;
  /** owner on លិខិតបញ្ជាក់ប្រភេទទ្រព្យ; -1 = first owner who has a spouse */
  propertyTypeOwnerIndex: number;

  date: string; // dd.mm.yyyy
  certNo: string; // លេខ (bottom certification)
  officialName: string; // name under "ហត្ថលេខា និងត្រាមន្ត្រីដែលបញ្ជាក់"
}

export const emptyPerson = (): CoPerson => ({
  name: "",
  gender: "",
  birthYear: "",
  nationality: "ខ្មែរ",
  houseNo: "",
  streetNo: "",
  village: "",
  sangkat: "",
  khan: "",
  city: "",
});

export const emptyOwner = (): CoOwner => ({
  ...emptyPerson(),
  share: null,
  fractionNumerator: null,
  fractionDenominator: null,
  spouse: null,
});

export const emptyCoOwnership = (): CoOwnership => ({
  undividedCoOwnership: true,
  owners: Array.from({ length: OWNER_ROWS }, emptyOwner),
  propertyType: "",
  propertyKind: "ដី-ផ្ទះ",
  propertyCount: "1",
  village: "",
  sangkat: "",
  khan: "",
  city: "រាជធានីភ្នំពេញ",
  titleDeedNo: "",
  titleDeedDate: "",
  area: "",
  propertyHouseNo: "",
  propertyStreetNo: "",
  boundaries: { north: "", south: "", east: "", west: "" },
  representativeIndex: -1,
  representativeRequired: false,
  propertyTypeOwnerIndex: -1,
  date: "",
  certNo: "",
  officialName: "",
});

const str = (v: unknown) => (typeof v === "string" ? v : "");
const obj = (v: unknown) =>
  (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
const int = (v: unknown, d: number) =>
  typeof v === "number" && Number.isInteger(v) ? v : d;

function normalizePerson(raw: unknown): CoPerson {
  const r = obj(raw);
  const out = emptyPerson() as unknown as Record<string, string>;
  Object.keys(out).forEach((k) => {
    if (typeof r[k] === "string") out[k] = r[k] as string;
  });
  const p = out as unknown as CoPerson;
  if (p.gender !== "ប្រុស" && p.gender !== "ស្រី") p.gender = "";
  return p;
}

function normalizeOwner(raw: unknown): CoOwner {
  const r = obj(raw);
  const rawShare = r.share;
  let share: number | null = null;
  if (typeof rawShare === "number" && Number.isFinite(rawShare)) {
    share = rawShare;
  } else if (typeof rawShare === "string" && rawShare.trim()) {
    const normalized = toArabicNum(rawShare).trim().replace(/%/g, "");
    const fraction = normalized.match(
      /^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/,
    );
    const parsed = fraction
      ? (Number(fraction[1]) / Number(fraction[2])) * 100
      : Number(normalized);
    share = Number.isFinite(parsed) ? parsed : null;
  }
  return {
    ...normalizePerson(r),
    share,
    fractionNumerator:
      typeof r.fractionNumerator === "number" &&
      Number.isInteger(r.fractionNumerator) &&
      r.fractionNumerator >= 0
        ? r.fractionNumerator
        : null,
    fractionDenominator:
      typeof r.fractionDenominator === "number" &&
      Number.isInteger(r.fractionDenominator) &&
      r.fractionDenominator > 0
        ? r.fractionDenominator
        : null,
    spouse:
      r.spouse && typeof r.spouse === "object"
        ? normalizePerson(r.spouse)
        : null,
  };
}

/** Safe to call with anything read from localStorage / an API. */
export function normalizeCoOwnership(raw: unknown): CoOwnership {
  const base = emptyCoOwnership();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;

  const list = Array.isArray(r.owners) ? r.owners.slice(0, OWNER_SLOTS) : [];
  const owners = list.map(normalizeOwner);
  while (owners.length < OWNER_MIN) owners.push(emptyOwner());

  return {
    id: typeof r.id === "string" ? r.id : undefined,
    undividedCoOwnership: r.undividedCoOwnership !== false,
    owners,
    propertyType: PROPERTY_TYPES.find((type) => type === r.propertyType) || "",
    propertyKind: str(r.propertyKind) || base.propertyKind,
    propertyCount: str(r.propertyCount) || base.propertyCount,
    village: str(r.village),
    sangkat: str(r.sangkat),
    khan: str(r.khan),
    city: str(r.city) || base.city,
    titleDeedNo: str(r.titleDeedNo),
    titleDeedDate: str(r.titleDeedDate),
    area: str(r.area),
    propertyHouseNo: str(r.propertyHouseNo),
    propertyStreetNo: str(r.propertyStreetNo),
    boundaries: {
      north: str(obj(r.boundaries).north),
      south: str(obj(r.boundaries).south),
      east: str(obj(r.boundaries).east),
      west: str(obj(r.boundaries).west),
    },
    representativeIndex: int(r.representativeIndex, -1),
    representativeRequired: r.representativeRequired === true,
    propertyTypeOwnerIndex: int(r.propertyTypeOwnerIndex, -1),
    date: str(r.date),
    certNo: str(r.certNo),
    officialName: str(r.officialName),
  };
}

/** owners that have a name (blank rows are only for the empty form) */
export function filledOwners(c: CoOwnership): CoOwner[] {
  return c.owners.filter((o) => o.name.trim());
}

/** representative: chosen index, else the last filled owner */
export function representativeOf(c: CoOwnership): CoOwner | null {
  const list = c.owners;
  if (!list.some((owner) => owner.name.trim())) return null;
  const i = c.representativeIndex;
  if (i >= 0 && i < list.length && list[i].name.trim()) return list[i];
  return list.filter((owner) => owner.name.trim()).slice(-1)[0] || null;
}

const PERSON_SLOT_GENDERS: Partial<Record<PersonSlot, CoPerson["gender"]>> = {
  "ប្ដី": "ប្រុស",
  "ប្រពន្ធ": "ស្រី",
};

function withSlotGender(slot: PersonSlot, person: CoPerson): CoPerson {
  return { ...person, gender: PERSON_SLOT_GENDERS[slot] ?? person.gender };
}

export function emptyPersonForSlot(slot: PersonSlot): CoPerson {
  return withSlotGender(slot, emptyPerson());
}

export function personForSlot(c: CoOwnership, slot: PersonSlot): CoPerson {
  const rule = c.propertyType ? PERSON_RULES[c.propertyType] : undefined;
  if (!rule?.slots.some((currentSlot) => currentSlot === slot)) {
    return emptyPersonForSlot(slot);
  }

  const primarySlot = rule.owner ?? rule.slots[0];
  const owner = c.owners[0];
  if (!primarySlot || !owner) return emptyPersonForSlot(slot);

  const person =
    slot === primarySlot ? owner : owner.spouse ?? emptyPersonForSlot(slot);
  return withSlotGender(slot, person);
}

/** Owner record for លិខិតបញ្ជាក់ប្រភេទទ្រព្យ, respecting the selected person rule. */
export function propertyTypeOwnerOf(c: CoOwnership): CoOwner | null {
  const list = c.owners;
  if (!list.length) return null;

  const rule = c.propertyType ? PERSON_RULES[c.propertyType] : undefined;
  if (rule?.slots.length) {
    const owner = list[0];
    const primarySlot = rule.owner ?? rule.slots[0];
    if (!owner || !primarySlot) return null;

    const spouseSlot = rule.slots.find((slot) => slot !== primarySlot);
    return {
      ...owner,
      ...withSlotGender(primarySlot, owner),
      spouse: spouseSlot
        ? withSlotGender(spouseSlot, owner.spouse ?? emptyPerson())
        : null,
    };
  }

  const i = c.propertyTypeOwnerIndex;
  if (i >= 0 && i < list.length && list[i].name.trim()) return list[i];
  const named = list.filter((owner) => owner.name.trim());
  return named.find((owner) => owner.spouse?.name) || named[0] || null;
}

/** "22.02.1980" → "1980"; "1980" → "1980" */
export function yearOf(value: string): string {
  const m = (value || "").match(/(?:19|20)\d{2}/);
  return m ? m[0] : (value || "").trim();
}

/** Fake data so you can see the layout filled in. */
export function sampleCoOwnership(): CoOwnership {
  const c = emptyCoOwnership();
  const addr = {
    houseNo: "១២E",
    streetNo: "១៩៣",
    village: "ចំរើនផល",
    sangkat: "បឹងទំពុនទី១",
    khan: "មានជ័យ",
    city: "ភ្នំពេញ",
  };
  c.owners = [
    {
      ...emptyOwner(),
      ...addr,
      name: "សុខ សុភា",
      gender: "ប្រុស",
      birthYear: "1985",
      share: 50,
    },
    {
      ...emptyOwner(),
      ...addr,
      name: "ជា សុភី",
      gender: "ស្រី",
      birthYear: "1988",
      share: 30,
    },
    {
      ...emptyOwner(),
      ...addr,
      name: "លី វុទ្ធី",
      gender: "ប្រុស",
      birthYear: "1990",
      share: 20,
    },
  ];
  c.village = "ចំរើនផល";
  c.sangkat = "បឹងទំពុនទី១";
  c.khan = "មានជ័យ";
  c.titleDeedNo = "12060201-1608";
  c.area = "58 ម²";
  c.date = "08.10.2026";
  c.certNo = "០១២/២៦";
  return c;
}
