export const PROPERTY_TYPE_CO_OWNER_TWO = "កម្មសិទ្ធិអវិភាគ (២នាក់)";
export const PROPERTY_TYPE_CO_OWNER_MANY =
  "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)";
export const PROPERTY_TYPE_HUSBAND_SIDE = "ទ្រព្យខាងប្តី";
export const PROPERTY_TYPE_WIFE_SIDE = "ទ្រព្យខាងប្រពន្ធ";

export type CoOwnershipDocumentId = "shares" | "rep" | "type";

export interface CoOwnershipDocument {
  id: CoOwnershipDocumentId;
  label: string;
  pages: number;
}

const SHARES_COMPACT_PAGE_LIMIT = 6;

export function isCoOwnerTwo(type: string): boolean {
  return type.trim() === PROPERTY_TYPE_CO_OWNER_TWO;
}

export function isCoOwnerMany(type: string): boolean {
  return type.trim() === PROPERTY_TYPE_CO_OWNER_MANY;
}

export function isHusbandOrWifeSide(type: string): boolean {
  const selectedType = type.trim();
  return (
    selectedType === PROPERTY_TYPE_HUSBAND_SIDE ||
    selectedType === PROPERTY_TYPE_WIFE_SIDE
  );
}

function getSharesPageCount(ownerCount: number): number {
  return ownerCount > SHARES_COMPACT_PAGE_LIMIT ? 2 : 1;
}

export function getDocuments(
  propertyType: string,
  ownerCount: number,
): CoOwnershipDocument[] {
  const isTwoOwnerCoOwnership = isCoOwnerTwo(propertyType);
  const isManyOwnerCoOwnership = isCoOwnerMany(propertyType);

  if (isTwoOwnerCoOwnership || isManyOwnerCoOwnership) {
    const documents: CoOwnershipDocument[] = [
      {
        id: "shares",
        label: "លក្ខខណ្ឌចំណែក",
        pages: getSharesPageCount(ownerCount),
      },
    ];
    if (isManyOwnerCoOwnership) {
      documents.push({ id: "rep", label: "អ្នកតំណាង", pages: 1 });
    }
    return documents;
  }

  if (isHusbandOrWifeSide(propertyType)) {
    return [{ id: "type", label: "បញ្ជាក់ប្រភេទទ្រព្យ", pages: 1 }];
  }

  return [];
}
