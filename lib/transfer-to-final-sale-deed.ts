import {
  FinalSaleDeed,
  MarriageCertificate,
  emptyFinalSaleDeed,
} from "./final-sale-deed-types";
import {
  TransferApplication,
  SellerParty,
  BuyerParty,
  PersonData,
  emptyPersonData,
  isCoupleLayoutClassification,
  resolvePartyPrimaryAndSpouse,
} from "./transfer-application-types";
import { toKhmerDigits as kh } from "./inheritance-request-types";
import { calculateAgeFromDob, toArabicNum } from "./utils";
import { getUserScopedStorageKey } from "./user-scoped-storage";

export interface FinalSaleDeedExtras {
  drafterRefNo: string;
  paperNo: string;
  priceKhmer: string;
  priceNumber: string;
  stampFee: string;
  registrationFee: string;
  taxReceiptNo: string;
  taxReceiptDate: string;
  cadastralFee: string;
  cadastralFeeD1: string;
  cadastralFeeD2: string;
  surveyFee: string;
  surveyFeeD1: string;
  surveyFeeD2: string;
  totalFee: string;
  receivedDate: string;
  receiverName: string;
  marriageCert: MarriageCertificate;
  officialTitleAndName: string;
  certRegistrationNo: string;
  sellerCapacityText?: string;
  buyerCapacityText?: string;
  buyerStatusText?: string;
  encumbrance?: string;
}

function emptyFinalSaleDeedExtras(): FinalSaleDeedExtras {
  return {
    drafterRefNo: "",
    paperNo: "6",
    priceKhmer: "",
    priceNumber: "",
    stampFee: "",
    registrationFee: "",
    taxReceiptNo: "",
    taxReceiptDate: "",
    cadastralFee: "",
    cadastralFeeD1: "",
    cadastralFeeD2: "",
    surveyFee: "",
    surveyFeeD1: "",
    surveyFeeD2: "",
    totalFee: "",
    receivedDate: "",
    receiverName: "",
    marriageCert: {
      certNo: "",
      certDate: "",
      certCommune: "",
      certDistrict: "",
    },
    officialTitleAndName: "",
    certRegistrationNo: "",
    sellerCapacityText: "",
    buyerCapacityText: "",
    buyerStatusText: "",
    encumbrance: "",
  };
}

const EXTRAS_STORAGE_KEY = "transfer_final_sale_deed_extras_v1";

export function loadFinalSaleDeedExtras(): FinalSaleDeedExtras {
  const base = emptyFinalSaleDeedExtras();
  if (typeof window === "undefined") return base;
  const storageKey = getUserScopedStorageKey(EXTRAS_STORAGE_KEY);
  if (!storageKey) return base;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      marriageCert: {
        ...base.marriageCert,
        ...(parsed?.marriageCert || {}),
      },
    };
  } catch {
    return base;
  }
}

const KHMER_MONTHS: Record<number, string> = {
  1: "មករា",
  2: "កុម្ភៈ",
  3: "មីនា",
  4: "មេសា",
  5: "ឧសភា",
  6: "មិថុនា",
  7: "កក្កដា",
  8: "សីហា",
  9: "កញ្ញា",
  10: "តុលា",
  11: "វិច្ឆិកា",
  12: "ធ្នូ",
};

export function cleanName(name?: string | null): string {
  if (!name) return "";
  return name.replace(/^[ក-អ]\.\s*/, "").trim();
}

export function ageDigitsKh(dob?: string): string {
  if (!dob) return "";
  const age = calculateAgeFromDob(dob);
  const digits = age.replace(/[^\d០-៩]/g, "").trim();
  return digits ? kh(digits) : "";
}

export function birthYearKh(dob?: string): string {
  if (!dob) return "";
  const norm = toArabicNum(dob.trim());
  const match = norm.match(/(\d{4})/);
  return match ? kh(match[1]) : "";
}

function splitIdAndDate(idRaw?: string): { idNumber: string; idDate: string } {
  if (!idRaw) return { idNumber: "", idDate: "" };
  const parts = idRaw.split("/").map((p) => p.trim());
  return {
    idNumber: parts[0] ? kh(parts[0]) : "",
    idDate: parts[1] ? kh(parts[1]) : "",
  };
}

export function parseDatePartsKh(dateStr?: string) {
  if (!dateStr) return { day: "", month: "", year: "" };
  const parts = toArabicNum(dateStr.trim()).split(/[./\-\s]+/);
  if (parts.length < 3) return { day: "", month: "", year: kh(dateStr) };
  const isIso = parts[0].length === 4;
  const year = isIso ? parts[0] : parts[2];
  const monthNum = parseInt(parts[1], 10);
  const day = isIso ? parts[2] : parts[0];
  return {
    day: kh(day),
    month: KHMER_MONTHS[monthNum] || kh(parts[1]),
    year: kh(year),
  };
}

export function parseAddressParts(address?: string | null) {
  if (!address) {
    return { village: "", commune: "", district: "", province: "" };
  }
  const clean = address.trim();
  const villageMatch = clean.match(
    /ភូមិ\s*:?\s*(.*?)(?=\s*(?:ឃុំ|សង្កាត់|ស្រុក|ខណ្ឌ|ក្រុង|រាជធានី|ខេត្ត)|$|,)/i,
  );
  const sangkatMatch = clean.match(
    /((?:សង្កាត់|ឃុំ)\s*:?\s*.*?)(?=\s*(?:ស្រុក|ខណ្ឌ|ក្រុង|រាជធានី|ខេត្ត)|$|,)/i,
  );
  const khanMatch = clean.match(
    /((?:ខណ្ឌ|ស្រុក|ក្រុង)\s*:?\s*.*?)(?=\s*(?:រាជធានី|ខេត្ត)|$|,)/i,
  );
  const cityMatch = clean.match(/(?:រាជធានី|ខេត្ត)\s*:?\s*(.*?)(?=$|,)/i);

  return {
    village: villageMatch ? kh(villageMatch[1].trim()) : "",
    commune: sangkatMatch ? sangkatMatch[1].replace(/:\s*/, "").trim() : "",
    district: khanMatch ? khanMatch[1].replace(/:\s*/, "").trim() : "",
    province:
      cityMatch && cityMatch[1].trim()
        ? cityMatch[1].trim()
        : clean.includes("ភ្នំពេញ")
          ? "ភ្នំពេញ"
          : "",
  };
}

export function stripAdminPrefix(val: string): string {
  return val
    .replace(/^(?:សង្កាត់|ឃុំ|ខណ្ឌ|ស្រុក|ក្រុង|រាជធានី|ខេត្ត)\s*/, "")
    .trim();
}

export function extractPartyPeople(party?: SellerParty | BuyerParty): {
  primary: PersonData | null;
  secondary: PersonData | null;
  spouseName: string;
  isLegalEntity: boolean;
  isRepresentativeReplaced: boolean;
  entityName: string;
  entityRegNo: string;
  entityAddress: string;
} {
  if (!party) {
    return {
      primary: null,
      secondary: null,
      spouseName: "",
      isLegalEntity: false,
      isRepresentativeReplaced: false,
      entityName: "",
      entityRegNo: "",
      entityAddress: "",
    };
  }
  const isLegal =
    ("seller_type" in party && party.seller_type === "LEGAL_ENTITY") ||
    ("buyer_type" in party && party.buyer_type === "LEGAL_ENTITY");
  if (isLegal) {
    return {
      primary: null,
      secondary: null,
      spouseName: "",
      isLegalEntity: true,
      isRepresentativeReplaced: false,
      entityName: party.legal_entity.entity_name,
      entityRegNo: party.legal_entity.charter_number,
      entityAddress: party.legal_entity.head_office_address,
    };
  }

  const c = (party.property_classification || "").trim();
  const hasActiveRep =
    Boolean(party.has_representative) &&
    c !== "អនិតិជន (ក្រោម១៨ឆ្នាំ)" &&
    Boolean(
      party.representative_person?.full_name?.trim() ||
        party.representative_name?.trim(),
    );

  if (hasActiveRep) {
    const rep: PersonData = party.representative_person?.full_name?.trim()
      ? party.representative_person
      : {
          ...emptyPersonData(),
          full_name: party.representative_name || "",
        };
    return {
      primary: rep,
      secondary: null,
      spouseName: "",
      isLegalEntity: false,
      isRepresentativeReplaced: true,
      entityName: "",
      entityRegNo: "",
      entityAddress: "",
    };
  }

  const { primary, spouse, spouseName } = resolvePartyPrimaryAndSpouse(party);
  const includeSpouseAsCoSeller =
    c === "ទ្រព្យរួមប្តីប្រពន្ធ" ||
    c === "ទ្រព្យរួមប្តី ប្រពន្ធ" ||
    c.startsWith("កម្មសិទ្ធិអវិភាគ");

  return {
    primary,
    secondary: includeSpouseAsCoSeller ? spouse : null,
    spouseName,
    isLegalEntity: false,
    isRepresentativeReplaced: false,
    entityName: "",
    entityRegNo: "",
    entityAddress: "",
  };
}

function collectAllPartyNames(parties: (SellerParty | BuyerParty)[]): string[] {
  const firstInfo = extractPartyPeople(parties[0]);
  if (firstInfo.isRepresentativeReplaced) {
    const repName = cleanName(firstInfo.primary?.full_name);
    return repName ? [repName] : [];
  }

  const names: string[] = [];
  for (const party of parties) {
    const info = extractPartyPeople(party);
    if (info.isLegalEntity) {
      const entityName = info.entityName.trim();
      if (entityName) names.push(entityName);
      continue;
    }
    const p1 = cleanName(info.primary?.full_name);
    const p2 = cleanName(info.secondary?.full_name);
    if (p1) names.push(p1);
    if (p2) names.push(p2);
  }
  return names;
}

function joinKhmerNames(names: string[]): string {
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  return `${names[0]} និង ${names.slice(1).join(" និង ")}`;
}

export function resolvePartyRoleFormatting(
  parties: (SellerParty | BuyerParty)[],
  fallbackCapacity: string,
): {
  capacityText: string;
  verifiedNames: string;
  statusText: string;
  allNames: string[];
} {
  const allNames = collectAllPartyNames(parties);
  const joinedNames = joinKhmerNames(allNames);
  const p0 = parties[0];
  if (!p0) {
    return {
      capacityText: fallbackCapacity,
      verifiedNames: joinedNames,
      statusText: "",
      allNames,
    };
  }

  const info = extractPartyPeople(p0);
  const classification = (p0.property_classification || "").trim();
  const baseName = info.isLegalEntity
    ? info.entityName.trim()
    : cleanName(info.primary?.full_name);
  const spouse = cleanName(info.spouseName || info.primary?.spouse_name);
  const gender = (info.primary?.gender || "").trim();
  const isFemale =
    p0.owner_role === "WIFE" ||
    (p0.owner_role !== "HUSBAND" &&
      (gender === "ស្រី" || info.primary === p0.wife));

  // 1. Legal Entity (ក្រុមហ៊ុន/អង្គការ/សមាគមន៍/ផ្សេងៗ)
  if (
    info.isLegalEntity ||
    classification === "ក្រុមហ៊ុន/អង្គការ/សមាគមន៍/ផ្សេងៗ"
  ) {
    const entityKind =
      (p0.legal_entity?.entity_type || "នីតិបុគ្គល").trim() || "នីតិបុគ្គល";
    const repName = cleanName(p0.legal_entity?.representative_name);
    return {
      capacityText: `- បំពេញកិច្ចនូវទ្រព្យ${entityKind}`,
      verifiedNames: baseName
        ? repName
          ? `${baseName} តំណាងដោយ ${repName}`
          : baseName
        : "",
      statusText: repName ? `តំណាងដោយ ${repName}` : "",
      allNames,
    };
  }

  // 2. Single (លីវ / ទ្រព្យលីវ)
  if (classification === "លីវ" || classification === "ទ្រព្យលីវ") {
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យលីវ",
      verifiedNames: joinedNames ? `${joinedNames} (លីវ)` : "",
      statusText: "(លីវ)",
      allNames,
    };
  }

  // 3. Joint Marital Property (ទ្រព្យរួមប្តីប្រពន្ធ / ទ្រព្យរួមប្តី ប្រពន្ធ)
  if (
    classification === "ទ្រព្យរួមប្តីប្រពន្ធ" ||
    classification === "ទ្រព្យរួមប្តី ប្រពន្ធ"
  ) {
    const husbName = cleanName(p0.husband?.full_name);
    const wifeName = cleanName(p0.wife?.full_name);
    const coupleFormatted =
      parties.length === 1 && husbName && wifeName
        ? `${husbName} និងនាង ${wifeName}`
        : joinedNames;
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យរួមប្តីប្រពន្ធ",
      verifiedNames: coupleFormatted ? `${coupleFormatted} (ប្តីប្រពន្ធ)` : "",
      statusText: "",
      allNames,
    };
  }

  // 4. Husband's Property (ទ្រព្យខាងប្តី)
  if (classification === "ទ្រព្យខាងប្តី") {
    const rolePhrase = `ជាប្តីនាង${spouse ? ` ${spouse}` : ""}`;
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យខាងប្តី",
      verifiedNames: baseName ? `${baseName} ${rolePhrase}` : "",
      statusText: rolePhrase,
      allNames,
    };
  }

  // 5. Wife's Property (ខាងប្រពន្ធ / ទ្រព្យខាងប្រពន្ធ)
  if (classification === "ខាងប្រពន្ធ" || classification === "ទ្រព្យខាងប្រពន្ធ") {
    const rolePhrase = `ជាប្រពន្ធ${spouse ? ` ${spouse}` : ""}`;
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យខាងប្រពន្ធ",
      verifiedNames: baseName ? `${baseName} ${rolePhrase}` : "",
      statusText: rolePhrase,
      allNames,
    };
  }

  // 6. Divorced Widow/Widower (មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ))
  if (classification === "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)") {
    const hasVerdict = p0.has_court_verdict !== false;
    const statusNote = hasVerdict
      ? isFemale
        ? `(មេម៉ាយលែងលះពី${spouse ? ` ${spouse}` : ""})`
        : `(ពោះម៉ាយលែងលះពីនាង${spouse ? ` ${spouse}` : ""})`
      : isFemale
        ? `(មេម៉ាយចុះចោលពី${spouse ? ` ${spouse}` : ""})`
        : `(ពោះម៉ាយចុះចោលពីនាង${spouse ? ` ${spouse}` : ""})`;
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យផ្ទាល់ខ្លួន",
      verifiedNames: baseName ? `${baseName} ${statusNote}` : "",
      statusText: statusNote,
      allNames,
    };
  }

  // 7. Widowed by Death (មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់))
  if (classification === "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)") {
    const statusNote = isFemale
      ? `(មេម៉ាយពីមតកជន${spouse ? ` ${spouse}` : ""})`
      : `(ពោះម៉ាយពីមតកជននាង${spouse ? ` ${spouse}` : ""})`;
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យផ្ទាល់ខ្លួន",
      verifiedNames: baseName ? `${baseName} ${statusNote}` : "",
      statusText: statusNote,
      allNames,
    };
  }

  // 8. Joint Co-Ownership (កម្មសិទ្ធិអវិភាគ (២នាក់) / (៣នាក់ឬច្រើននាក់))
  if (
    classification === "កម្មសិទ្ធិអវិភាគ (២នាក់)" ||
    classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)"
  ) {
    if (info.isRepresentativeReplaced) {
      return {
        capacityText: "- បំពេញកិច្ចនូវទ្រព្យអវិភាគ",
        verifiedNames: baseName ? `${baseName} (ទ្រព្យអវិភាគ)` : "",
        statusText: "(ទ្រព្យអវិភាគ)",
        allNames,
      };
    }
    const repName = cleanName(
      p0.representative_person?.full_name || p0.representative_name,
    );
    const repSuffix =
      classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)" &&
      p0.has_representative &&
      repName
        ? ` តំណាងដោយ ${repName}`
        : "";
    return {
      capacityText: "- បំពេញកិច្ចនូវទ្រព្យអវិភាគ",
      verifiedNames: joinedNames
        ? `${joinedNames} (ទ្រព្យអវិភាគ)${repSuffix}`
        : "",
      statusText: `(ទ្រព្យអវិភាគ)${repSuffix}`,
      allNames,
    };
  }

  // 9. Minor under 18 (អនិតិជន (ក្រោម១៨ឆ្នាំ))
  if (classification === "អនិតិជន (ក្រោម១៨ឆ្នាំ)") {
    const repName = cleanName(
      p0.representative_person?.full_name || p0.representative_name,
    );
    const guardianNote = `តំណាងអាណាព្យាបាល${repName ? ` ${repName}` : ""}`;
    return {
      capacityText: "- អនិតិជនស្ថិតក្រោមអំណាចអាណាព្យាបាល",
      verifiedNames: baseName ? `${baseName} ${guardianNote}` : "",
      statusText: guardianNote,
      allNames,
    };
  }

  return {
    capacityText: classification
      ? `- បំពេញកិច្ចនូវ${classification}`
      : fallbackCapacity,
    verifiedNames: joinedNames,
    statusText: "",
    allNames,
  };
}

/**
 * Maps TransferApplication (ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ)
 * directly to FinalSaleDeed (លក់ផ្តាច់ 195mm × 297mm) without re-typing form info.
 */
export function mapTransferApplicationToFinalSaleDeed(
  app: TransferApplication,
  extras?: FinalSaleDeedExtras,
): FinalSaleDeed {
  const base = emptyFinalSaleDeed();
  const ex = extras || emptyFinalSaleDeedExtras();

  // ── 1. Sellers ──
  const s0 = extractPartyPeople(app.sellers[0]);
  const s1 = s0.isRepresentativeReplaced
    ? extractPartyPeople(undefined)
    : extractPartyPeople(app.sellers[1]);
  const secondSellerPerson = s0.isRepresentativeReplaced
    ? null
    : s0.secondary || s1.primary;
  const hasSecondSeller = Boolean(secondSellerPerson?.full_name);

  const sellerName1 = s0.isLegalEntity
    ? s0.entityName
    : cleanName(s0.primary?.full_name);
  const sellerAddr1 = parseAddressParts(
    s0.isLegalEntity ? s0.entityAddress : s0.primary?.current_address,
  );
  const seller1Id = s0.isLegalEntity
    ? { idNumber: kh(s0.entityRegNo), idDate: "" }
    : splitIdAndDate(s0.primary?.id_card_number);

  const seller2Name = cleanName(secondSellerPerson?.full_name);
  const seller2Age = ageDigitsKh(secondSellerPerson?.dob);
  const seller2Id = splitIdAndDate(secondSellerPerson?.id_card_number);

  const sellerExtraLine = hasSecondSeller
    ? `(២) ឈ្មោះ: ${seller2Name}${seller2Age ? ` អាយុ ${seller2Age} ឆ្នាំ` : ""}${
        secondSellerPerson?.nationality
          ? ` ជាតិ ${secondSellerPerson.nationality}`
          : ""
      }${
        secondSellerPerson?.current_address
          ? ` ទីលំនៅ ${secondSellerPerson.current_address}`
          : ""
      }`
    : "";

  const sellerRole = resolvePartyRoleFormatting(
    app.sellers,
    "- បំពេញកិច្ចនូវទ្រព្យរួមជាម្ចាស់សិទ្ធិអវិភាគ",
  );
  const sellerCapacityText = ex.sellerCapacityText || sellerRole.capacityText;
  const sellerVerifiedNames = sellerRole.verifiedNames;
  const sellerNamesList = sellerRole.allNames;

  // ── 2. Buyers ──
  const b0 = extractPartyPeople(app.buyers[0]);
  const buyerName1 = b0.isLegalEntity
    ? b0.entityName
    : cleanName(b0.primary?.full_name);
  const buyerAddr1 = parseAddressParts(
    b0.isLegalEntity ? b0.entityAddress : b0.primary?.current_address,
  );
  const buyerId = b0.isLegalEntity
    ? { idNumber: kh(b0.entityRegNo), idDate: "" }
    : splitIdAndDate(b0.primary?.id_card_number);

  const buyerRole = resolvePartyRoleFormatting(
    app.buyers,
    "- បំពេញកិច្ចនូវទ្រព្យផ្ទាល់ខ្លួន",
  );
  const buyerCapacityText = ex.buyerCapacityText || buyerRole.capacityText;
  const buyerMaritalNote =
    ex.buyerStatusText ||
    buyerRole.statusText ||
    (!b0.secondary?.full_name && b0.primary?.marital_status
      ? `(${b0.primary.marital_status})`
      : "");
  const buyerVerifiedNames = buyerRole.verifiedNames;

  // ── 3. Buyer Civil Status (Husband / Wife) ──
  const bParty0 = app.buyers[0];
  const buyerUsesCoupleCards =
    !b0.isLegalEntity &&
    !b0.isRepresentativeReplaced &&
    (bParty0?.marital_status === "MARRIED" ||
      isCoupleLayoutClassification(bParty0?.property_classification));
  const husbPerson = b0.isLegalEntity
    ? null
    : b0.isRepresentativeReplaced
      ? b0.primary?.gender === "ស្រី"
        ? null
        : b0.primary
      : buyerUsesCoupleCards
        ? bParty0.husband
        : b0.primary?.gender === "ស្រី" || b0.primary === bParty0?.wife
          ? null
          : b0.primary;
  const wifePerson = b0.isLegalEntity
    ? null
    : b0.isRepresentativeReplaced
      ? b0.primary?.gender === "ស្រី"
        ? b0.primary
        : null
      : buyerUsesCoupleCards
        ? bParty0.wife
        : b0.primary?.gender === "ស្រី" || b0.primary === bParty0?.wife
          ? b0.primary
          : null;

  const husbPob = parseAddressParts(husbPerson?.pob);
  const wifePob = parseAddressParts(wifePerson?.pob);

  // ── 4. Parcel & Dates ──
  const parcel = app.parcel_and_property;
  const dateParts = parseDatePartsKh(app.causeDate || app.date);
  const propertyCommune = parcel.sangkat
    ? parcel.sangkat.startsWith("សង្កាត់") || parcel.sangkat.startsWith("ឃុំ")
      ? parcel.sangkat
      : `សង្កាត់${parcel.sangkat}`
    : sellerAddr1.commune;
  const propertyDistrict =
    parcel.khan || stripAdminPrefix(sellerAddr1.district);

  // ── 5. Witnesses ──
  const w1 = app.witnesses[0];
  const w2 = app.witnesses[1];
  const w1Addr = parseAddressParts(w1?.residence_address);
  const w2Addr = parseAddressParts(w2?.residence_address);
  const w1Id = splitIdAndDate(w1?.id_card_number);
  const w2Id = splitIdAndDate(w2?.id_card_number);
  const w1Name = cleanName(w1?.full_name);
  const w2Name = cleanName(w2?.full_name);

  return {
    ...base,
    id: app.id || base.id,
    drafterRefNo: ex.drafterRefNo,
    paperNo: ex.paperNo || "6",

    seller: {
      name: hasSecondSeller && sellerName1 ? `(១) ${sellerName1}` : sellerName1,
      age: s0.isLegalEntity ? "" : ageDigitsKh(s0.primary?.dob),
      nationality: s0.primary?.nationality || "ខ្មែរ",
      village: sellerAddr1.village || parcel.village || "",
      commune:
        sellerAddr1.commune ||
        (parcel.sangkat ? `សង្កាត់${stripAdminPrefix(parcel.sangkat)}` : ""),
      district:
        sellerAddr1.district ||
        (parcel.khan ? `ខណ្ឌ${stripAdminPrefix(parcel.khan)}` : ""),
      province: sellerAddr1.province || stripAdminPrefix(parcel.city || ""),
    },
    sellerExtraLine,
    seller1IdNumber: seller1Id.idNumber,
    seller1IdDate: seller1Id.idDate,
    sellerCapacityText,
    seller2IdNumber: seller2Id.idNumber,
    seller2IdDate: seller2Id.idDate,

    buyer: {
      name: buyerName1,
      age: b0.isLegalEntity ? "" : ageDigitsKh(b0.primary?.dob),
      nationality: b0.primary?.nationality || "ខ្មែរ",
      village: buyerAddr1.village,
      commune: buyerAddr1.commune,
      district: buyerAddr1.district,
      province: buyerAddr1.province,
    },
    buyerIdNumber: buyerId.idNumber,
    buyerIdDate: buyerId.idDate,
    buyerCapacityText,
    buyerStatusText: buyerMaritalNote,

    husband: {
      birthYear: birthYearKh(husbPerson?.dob),
      birthCommune: stripAdminPrefix(husbPob.commune),
      fatherName: husbPerson?.father_name || "",
      motherName: husbPerson?.mother_name || "",
    },
    wife: {
      birthYear: birthYearKh(wifePerson?.dob),
      birthCommune: stripAdminPrefix(wifePob.commune),
      fatherName: wifePerson?.father_name || "",
      motherName: wifePerson?.mother_name || "",
    },
    marriageCert: ex.marriageCert,

    priceKhmer: ex.priceKhmer,
    priceNumber: ex.priceNumber,

    stampFee: ex.stampFee,
    registrationFee: ex.registrationFee,
    taxReceiptNo: ex.taxReceiptNo,
    taxReceiptDate: ex.taxReceiptDate,
    cadastralFee: ex.cadastralFee,
    cadastralFeeD1: ex.cadastralFeeD1,
    cadastralFeeD2: ex.cadastralFeeD2,
    surveyFee: ex.surveyFee,
    surveyFeeD1: ex.surveyFeeD1,
    surveyFeeD2: ex.surveyFeeD2,
    totalFee: ex.totalFee,

    receivedDate: ex.receivedDate,
    receiverName: ex.receiverName,

    propertyCommune,
    propertyDistrict,
    parcelRows: [
      {
        indexOrSheet: parcel.parcel_number
          ? `ប័ណ្ណលេខ ${kh(parcel.parcel_number)}`
          : "",
        area: parcel.property_characteristics.size
          ? kh(parcel.property_characteristics.size)
          : "",
        landType: parcel.property_characteristics.land_use_type || "",
        boundaryNorth: parcel.boundaries.north
          ? kh(parcel.boundaries.north)
          : "",
        boundarySouth: parcel.boundaries.south
          ? kh(parcel.boundaries.south)
          : "",
        boundaryEast: parcel.boundaries.east ? kh(parcel.boundaries.east) : "",
        boundaryWest: parcel.boundaries.west ? kh(parcel.boundaries.west) : "",
        encumbrance: ex.encumbrance || "",
      },
    ],

    contractDateDay: dateParts.day,
    contractDateMonth: dateParts.month,
    contractDateYear: dateParts.year,
    officialTitleAndName: ex.officialTitleAndName,
    sellerVerifiedNames,
    buyerVerifiedNames,

    witness1: {
      name: w1Name,
      age: ageDigitsKh(w1?.dob_or_age),
      commune: stripAdminPrefix(w1Addr.commune),
      district: stripAdminPrefix(w1Addr.district),
      province: stripAdminPrefix(w1Addr.province),
    },
    witness1IdNumber: w1Id.idNumber,
    witness1IdDate: w1Id.idDate,

    witness2: {
      name: w2Name,
      age: ageDigitsKh(w2?.dob_or_age),
      commune: stripAdminPrefix(w2Addr.commune),
      district: stripAdminPrefix(w2Addr.district),
      province: stripAdminPrefix(w2Addr.province),
    },
    witness2IdNumber: w2Id.idNumber,
    witness2IdDate: w2Id.idDate,

    certRegistrationNo: ex.certRegistrationNo,

    sellerSignatureNames: sellerNamesList.join("   "),
    buyerSignatureNames: buyerRole.allNames.join("   "),
    witnessSignatureNames: [w1Name, w2Name].filter(Boolean).join("   "),
  };
}
