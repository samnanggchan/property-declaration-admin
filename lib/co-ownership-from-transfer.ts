import {
  CoOwner,
  CoOwnership,
  CoPerson,
  OWNER_ROWS,
  OWNER_SLOTS,
  emptyOwner,
  emptyPerson,
} from "./co-ownership-types";
import {
  BuyerParty,
  PersonData,
  TransferApplication,
  isFractionsValid,
  resolvePartyPrimaryAndSpouse,
} from "./transfer-application-types";
import {
  cleanName,
  parseAddressParts,
  stripAdminPrefix,
} from "./transfer-to-final-sale-deed";

/** "ផ្ទះលេខ១២E ផ្លូវ១៩៣ ភូមិ..." → { houseNo: "១២E", streetNo: "១៩៣" } */
function houseAndStreet(address?: string | null) {
  const a = address || "";
  const house = a.match(/ផ្ទះ(?:លេខ)?\s*:?\s*([^\s,]+)/);
  const street = a.match(/ផ្លូវ(?:លេខ)?\s*:?\s*([^\s,]+)/);
  return { houseNo: house ? house[1] : "", streetNo: street ? street[1] : "" };
}

function toPerson(p: PersonData): CoPerson {
  const addr = parseAddressParts(p.current_address);
  const hs = houseAndStreet(p.current_address);
  const gender = (p.gender || "").trim();
  return {
    ...emptyPerson(),
    name: cleanName(p.full_name),
    gender: gender === "ប្រុស" || gender === "ស្រី" ? gender : "",
    birthYear: p.dob || "",
    nationality: p.nationality || "ខ្មែរ",
    houseNo: hs.houseNo,
    streetNo: hs.streetNo,
    village: addr.village,
    sangkat: stripAdminPrefix(addr.commune),
    khan: stripAdminPrefix(addr.district),
    city: stripAdminPrefix(addr.province),
  };
}

/** joint classifications: husband and wife both become co-owners */
function bothSpousesOwn(c: string) {
  return (
    c === "ទ្រព្យរួមប្តីប្រពន្ធ" ||
    c === "ទ្រព្យរួមប្តី ប្រពន្ធ" ||
    c.startsWith("កម្មសិទ្ធិអវិភាគ")
  );
}

function partyOwners(party: BuyerParty): CoOwner[] {
  if (party.buyer_type === "LEGAL_ENTITY") return [];
  const classification = (party.property_classification || "").trim();
  if (classification.startsWith("កម្មសិទ្ធិអវិភាគ")) {
    const owners =
      classification === "កម្មសិទ្ធិអវិភាគ (២នាក់)"
        ? party.owners.slice(0, 2)
        : party.owners.slice(0, OWNER_SLOTS);
    const fractionsValid =
      party.shareInputMode !== "fraction" || isFractionsValid(owners);
    return owners.map((owner) => ({
      ...emptyOwner(),
      ...toPerson(owner),
      share: fractionsValid ? owner.share : null,
      fractionNumerator:
        fractionsValid && party.shareInputMode === "fraction"
          ? owner.fractionNumerator ?? null
          : null,
      fractionDenominator:
        fractionsValid && party.shareInputMode === "fraction"
          ? owners.length
          : null,
    }));
  }
  const { primary, spouse, spouseName } = resolvePartyPrimaryAndSpouse(party);
  if (!primary?.full_name?.trim()) return [];

  const owner: CoOwner = { ...emptyOwner(), ...toPerson(primary) };
  const c = (party.property_classification || "").trim();

  if (spouse?.full_name?.trim() && bothSpousesOwn(c)) {
    return [owner, { ...emptyOwner(), ...toPerson(spouse) }];
  }
  if (spouse?.full_name?.trim()) {
    owner.spouse = toPerson(spouse);
  } else if (spouseName.trim()) {
    owner.spouse = { ...emptyPerson(), name: cleanName(spouseName) };
  }
  return [owner];
}

/**
 * Owners and property details always come from the Transfer Application.
 * Only values the transfer does not have (shares, chosen people, cert data)
 * are kept from `current`.
 */
export function coOwnershipFromTransfer(
  app: TransferApplication,
  current: CoOwnership,
): CoOwnership {
  const buyers = app.buyers || [];
  const hasExplicitCoOwners = buyers.some((party) =>
    party.property_classification.startsWith("កម្មសិទ្ធិអវិភាគ"),
  );
  const owners = buyers.flatMap(partyOwners).slice(0, OWNER_SLOTS);
  const shareByName = new Map(
    current.owners.map((o) => [o.name.trim(), o.share] as const),
  );
  if (!hasExplicitCoOwners) {
    owners.forEach((owner) => {
      if (owner.share === null) {
        owner.share = shareByName.get(owner.name) ?? null;
      }
    });
  }
  if (!hasExplicitCoOwners) {
    while (owners.length < OWNER_ROWS) owners.push(emptyOwner());
  }

  const selectedBuyer = buyers.find((party) =>
    party.property_classification.startsWith("កម្មសិទ្ធិអវិភាគ"),
  );
  let representativeIndex = current.representativeIndex;
  if (
    selectedBuyer &&
    selectedBuyer?.representativeIndex !== null &&
    selectedBuyer?.representativeIndex !== undefined
  ) {
    const selectedBuyerPosition = buyers.indexOf(selectedBuyer);
    const ownerOffset = buyers
      .slice(0, selectedBuyerPosition)
      .reduce((count, party) => count + partyOwners(party).length, 0);
    const selectedIndex = ownerOffset + selectedBuyer.representativeIndex;
    if (
      selectedBuyer.representativeIndex < partyOwners(selectedBuyer).length &&
      selectedIndex < owners.length
    ) {
      representativeIndex = selectedIndex;
    }
  }

  const pp = app.parcel_and_property;
  const loc = parseAddressParts(pp?.location);
  const hs = houseAndStreet(pp?.location);
  const b = pp?.boundaries;
  return {
    ...current,
    undividedCoOwnership: hasExplicitCoOwners,
    owners,
    representativeIndex,
    representativeRequired:
      selectedBuyer?.property_classification ===
      "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)",
    village: pp?.village || loc.village,
    sangkat: stripAdminPrefix(pp?.sangkat || loc.commune),
    khan: stripAdminPrefix(pp?.khan || loc.district),
    city: pp?.city || current.city,
    titleDeedNo: pp?.parcel_number || "",
    titleDeedDate: pp?.registration_date || "",
    area: pp?.property_characteristics?.size || "",
    propertyHouseNo: hs.houseNo,
    propertyStreetNo: pp?.streetNo || hs.streetNo,
    boundaries: {
      north: b?.north || "",
      south: b?.south || "",
      east: b?.east || "",
      west: b?.west || "",
    },
    date: current.date || app.date || "",
  };
}
