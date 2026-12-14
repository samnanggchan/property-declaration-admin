"use client";

import * as React from "react";
import {
  FileTextIcon,
  SparklesIcon,
  FolderOpenIcon,
  RotateCcwIcon,
  PrinterIcon,
  SaveIcon,
  PlusIcon,
  Trash2Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckIcon,
  CheckCircle2Icon,
  SearchIcon,
  CopyIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  UserCheckIcon,
  ShoppingBagIcon,
  MapPinIcon,
  UsersIcon,
  XIcon,
  Building2Icon,
  UserIcon,
  CompassIcon,
  LayersIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { printCleanDocument } from "@/lib/print-service";
import { calculateAgeFromDob, cn } from "@/lib/utils";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";

import {
  MAX_PARTIES,
  WITNESS_SLOTS,
  PURPOSES,
  CAUSES,
  INDIVIDUAL_PROPERTY_TYPES,
  LEGAL_ENTITY_CLASSIFICATION,
  LEGAL_ENTITY_KINDS,
  LAND_USE_TYPES,
  USAGE_NATURES,
  POSSESSION_SOURCES,
  PropertyType,
  TransferPurpose,
  TransferCause,
  PersonData,
  LegalEntityData,
  SellerParty,
  BuyerParty,
  WitnessData,
  TransferApplication,
  CoOwnershipOwner,
  ShareInputMode,
  emptyPersonData,
  emptyCoOwnershipOwner,
  emptyLegalEntityData,
  emptySellerParty,
  emptyBuyerParty,
  emptyWitnessData,
  emptyTransferApplication,
  createSampleTransferApplication,
  normalizeTransferApplication,
  isCoupleLayoutClassification,
  isSingleOnlyClassification,
  formatShare,
  sharesTotal,
  isSharesValid,
  isFractionsValid,
  fractionNumeratorFromShare,
  fractionNumeratorsTotal,
  formatFraction,
  sharePercentFromFraction,
  splitSharesEqually,
  defaultCoOwnershipShares,
} from "@/lib/transfer-application-types";
import {
  findPersonByIdCard,
  listSidePeopleCandidates,
  normalizeIdCardForMatch,
} from "@/lib/person-id-lookup";

import { transferApplicationsApi } from "@/lib/api";
import { resolvePartyRoleFormatting } from "@/lib/transfer-to-final-sale-deed";
import { TransferApplicationPrint } from "./transfer-application-print";
import { getUserScopedStorageKey } from "@/lib/user-scoped-storage";

const STORAGE_KEY = "transfer_application_draft_v1";

function saveDraft(data: TransferApplication) {
  if (typeof window === "undefined") return;
  const storageKey = getUserScopedStorageKey(STORAGE_KEY);
  if (!storageKey) return;
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch (e) {
    console.warn("Could not save draft:", e);
  }
}

function loadDraft(): TransferApplication {
  if (typeof window === "undefined") return emptyTransferApplication();
  const storageKey = getUserScopedStorageKey(STORAGE_KEY);
  if (!storageKey) return emptyTransferApplication();
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return emptyTransferApplication();
    return normalizeTransferApplication(JSON.parse(raw));
  } catch (e) {
    console.warn("Could not load draft:", e);
    return emptyTransferApplication();
  }
}

/* ═════════════════════════ Reusable Field Component ═════════════════════════ */

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  className,
  type = "text",
}: {
  label: string;
  value?: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  type?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label className="text-xs font-medium text-foreground/80 select-none">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      <Input
        type={type}
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 rounded-xl border border-border/70 bg-background px-3 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 shadow-none"
      />
    </div>
  );
}

/* ═════════════════════════ Searchable Property Type Combobox ═════════════════════════ */

interface PropertyTypeComboboxProps {
  value?: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
}

function PropertyTypeCombobox({
  value,
  onChange,
  label = "ជ្រើសរើសប្រភេទទ្រព្យ",
  placeholder = "ជ្រើសរើស ឬស្វែងរកប្រភេទទ្រព្យ...",
}: PropertyTypeComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = React.useMemo(() => {
    if (!search.trim()) return INDIVIDUAL_PROPERTY_TYPES;
    return INDIVIDUAL_PROPERTY_TYPES.filter((item) =>
      item.toLowerCase().includes(search.toLowerCase().trim()),
    );
  }, [search]);

  return (
    <div ref={containerRef} className="space-y-1.5 relative select-none">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium text-foreground flex items-center">
          <span className="text-destructive font-bold mr-1">*</span>
          {label}
        </Label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setSearch("");
            }}
            className="text-xs text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
          >
            សម្អាត
          </button>
        )}
      </div>

      <div className="relative">
        <Input
          type="text"
          value={open ? search : value || ""}
          onFocus={() => {
            setOpen(true);
            setSearch("");
          }}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!open) setOpen(true);
          }}
          placeholder={placeholder}
          className="h-9.5 pr-8 rounded-xl border border-border/80 bg-background text-xs shadow-none outline-none focus-visible:ring-2 focus-visible:ring-ring/20 cursor-text"
        />
        <div
          onClick={() => setOpen((prev) => !prev)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground cursor-pointer hover:text-foreground"
        >
          <SearchIcon className="size-4" />
        </div>
      </div>

      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-border/80 bg-popover p-1 shadow-lg text-xs space-y-0.5">
          {filtered.length === 0 ? (
            <div className="py-2.5 px-3 text-muted-foreground text-center">
              មិនមានទិន្នន័យ
            </div>
          ) : (
            filtered.map((item) => {
              const isSelected = value === item;
              return (
                <div
                  key={item}
                  onClick={() => {
                    onChange(item);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={cn(
                    "flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors text-xs",
                    isSelected
                      ? "bg-blue-600 text-white font-medium"
                      : "hover:bg-muted/60 text-foreground",
                  )}
                >
                  <span>{item}</span>
                  {isSelected && <CheckIcon className="size-4 text-white" />}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════ Classification Helpers & Sub-Options ═════════════════════════ */

function getSpouseLabelForClassification(
  classification?: string,
): string | undefined {
  switch (classification) {
    case "ទ្រព្យខាងប្តី":
      return "ឈ្មោះប្រពន្ធ (ជាប្តីនាង...)";
    case "ខាងប្រពន្ធ":
    case "ទ្រព្យខាងប្រពន្ធ":
      return "ឈ្មោះប្តី (ជាប្រពន្ធ...)";
    case "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)":
      return "ឈ្មោះអតីតប្តី/ប្រពន្ធ (លែងលះពី...)";
    case "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)":
      return "ឈ្មោះប្តី/ប្រពន្ធ (មតកជន...)";
    default:
      return undefined;
  }
}

function getCoupleCardBadges(
  classification?: string,
  ownerRole?: "HUSBAND" | "WIFE",
): { husbandBadge: string; wifeBadge: string } {
  const c = (classification || "").trim();
  if (c === "ទ្រព្យខាងប្តី") {
    return { husbandBadge: "ប្ដី (ម្ចាស់ទ្រព្យ)", wifeBadge: "ប្រពន្ធ" };
  }
  if (c === "ទ្រព្យខាងប្រពន្ធ" || c === "ខាងប្រពន្ធ") {
    return { husbandBadge: "ប្ដី", wifeBadge: "ប្រពន្ធ (ម្ចាស់ទ្រព្យ)" };
  }
  if (c === "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)") {
    return ownerRole === "WIFE"
      ? { husbandBadge: "អតីតប្ដី", wifeBadge: "មេម៉ាយ (ម្ចាស់ទ្រព្យ)" }
      : { husbandBadge: "ពោះម៉ាយ (ម្ចាស់ទ្រព្យ)", wifeBadge: "អតីតប្រពន្ធ" };
  }
  if (c === "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)") {
    return ownerRole === "WIFE"
      ? { husbandBadge: "ប្ដី (មតកជន)", wifeBadge: "មេម៉ាយ (ម្ចាស់ទ្រព្យ)" }
      : {
          husbandBadge: "ពោះម៉ាយ (ម្ចាស់ទ្រព្យ)",
          wifeBadge: "ប្រពន្ធ (មតកជន)",
        };
  }
  return { husbandBadge: "ប្ដី", wifeBadge: "ប្រពន្ធ" };
}

function isCoOwnershipClassification(classification?: string): boolean {
  return Boolean(classification?.startsWith("កម្មសិទ្ធិអវិភាគ"));
}

function getCoOwnershipOwners<T extends SellerParty | BuyerParty>(
  party: T,
  classification: string,
): CoOwnershipOwner[] {
  const owners = party.owners.length
    ? party.owners.map((owner) => ({ ...owner }))
    : [party.husband, party.wife].some((person) => person.full_name.trim())
      ? [party.husband, party.wife].map((person) => ({
          ...person,
          share: null,
          fractionNumerator: null,
        }))
      : party.person.full_name.trim()
        ? [
            { ...party.person, share: null, fractionNumerator: null },
            emptyCoOwnershipOwner(),
          ]
        : [emptyCoOwnershipOwner(), emptyCoOwnershipOwner()];
  const minimum =
    classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)" ? 3 : 2;
  while (owners.length < minimum) owners.push(emptyCoOwnershipOwner());
  if (!party.sharesTouched) {
    const splitCount =
      classification === "កម្មសិទ្ធិអវិភាគ (២នាក់)" ? 2 : owners.length;
    return defaultCoOwnershipShares(owners.slice(0, splitCount)).concat(
      owners.slice(splitCount),
    );
  }
  return owners;
}

function getCoOwnershipValidationError(
  data: TransferApplication,
): string | null {
  const parties = [
    ...data.sellers.map((party) => ({
      party,
      label: "អ្នកលក់",
    })),
    ...data.buyers.map((party) => ({
      party,
      label: "អ្នកទិញ",
    })),
  ];
  for (const { party, label } of parties) {
    if (!isCoOwnershipClassification(party.property_classification)) continue;
    const isThreeOrMore =
      party.property_classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)";
    const owners = isThreeOrMore ? party.owners : party.owners.slice(0, 2);
    const sharesAreValid =
      party.shareInputMode === "fraction"
        ? isFractionsValid(owners)
        : isSharesValid(owners);
    if (!sharesAreValid) {
      return `${label}: ចំណែកម្ចាស់កម្មសិទ្ធិអវិភាគត្រូវសរុបឱ្យបាន ១០០% មុនពេលរក្សាទុក ឬបោះពុម្ព។`;
    }
    if (
      isThreeOrMore &&
      (party.representativeIndex === null ||
        party.representativeIndex < 0 ||
        party.representativeIndex >= owners.length)
    ) {
      return `${label}: សូមជ្រើសរើសអ្នកតំណាងពីបញ្ជីម្ចាស់រួម។`;
    }
  }
  return null;
}

function buildClassificationChangePatch<T extends SellerParty | BuyerParty>(
  party: T,
  val: string,
): Partial<T> {
  const isDivorcedOrWidowed =
    val === "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)" ||
    val === "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)";
  const nextMarital =
    isCoupleLayoutClassification(val) && !isDivorcedOrWidowed
      ? "MARRIED"
      : "SINGLE";

  const nextOwnerRole: "HUSBAND" | "WIFE" | undefined =
    val === "ទ្រព្យខាងប្រពន្ធ" || val === "ខាងប្រពន្ធ"
      ? "WIFE"
      : val === "ទ្រព្យខាងប្តី"
        ? "HUSBAND"
        : isDivorcedOrWidowed
          ? party.owner_role ||
            (party.wife.full_name && !party.husband.full_name
              ? "WIFE"
              : "HUSBAND")
          : party.owner_role;

  const basePerson = party.person.full_name ? party.person : party.husband;
  const isCoOwnership = isCoOwnershipClassification(val);
  const isCoOwnership3Plus = val === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)";
  const nextGender =
    !isCoOwnership && val === "ទ្រព្យខាងប្តី" && !basePerson.gender
      ? "ប្រុស"
      : !isCoOwnership &&
          (val === "ខាងប្រពន្ធ" || val === "ទ្រព្យខាងប្រពន្ធ") &&
          !basePerson.gender
        ? "ស្រី"
        : basePerson.gender;

  return {
    property_classification: val,
    marital_status: isCoOwnership ? party.marital_status : nextMarital,
    owner_role: nextOwnerRole,
    ...(isCoOwnership
      ? {
          owners: getCoOwnershipOwners(party, val),
          has_representative: isCoOwnership3Plus
            ? true
            : party.has_representative,
        }
      : {}),
    ...(nextGender !== basePerson.gender
      ? {
          person: { ...basePerson, gender: nextGender },
          husband: { ...basePerson, gender: nextGender },
        }
      : {}),
  } as Partial<T>;
}

interface PartyClassificationOptionsProps {
  classification?: string;
  ownerRole?: "HUSBAND" | "WIFE";
  hasCourtVerdict?: boolean;
  hasRepresentative?: boolean;
  representativeName?: string;
  representativePerson?: PersonData;
  owners: CoOwnershipOwner[];
  representativeIndex: number | null;
  coOwnerCandidates: PersonData[];
  rolePreview?: { capacityText: string; verifiedNames: string };
  appData: TransferApplication;
  onChange: (patch: {
    owner_role?: "HUSBAND" | "WIFE";
    has_court_verdict?: boolean;
    has_representative?: boolean;
    representative_name?: string;
    representative_person?: PersonData;
    owners?: CoOwnershipOwner[];
    representativeIndex?: number | null;
    sharesTouched?: boolean;
  }) => void;
}

function PartyClassificationOptions({
  classification,
  ownerRole,
  hasCourtVerdict,
  hasRepresentative,
  representativeName,
  representativePerson,
  owners,
  representativeIndex,
  coOwnerCandidates,
  rolePreview,
  appData,
  onChange,
}: PartyClassificationOptionsProps) {
  const isDivorced = classification === "មេម៉ាយ/ ពោះម៉ាយ (ដោយលែងលះ)";
  const isWidowed = classification === "មេម៉ាយ/ ពោះម៉ាយ (ដោយស្លាប់)";
  const isCoOwn3Plus = classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)";
  const isMinor = classification === "អនិតិជន (ក្រោម១៨ឆ្នាំ)";
  const [repIdQuery, setRepIdQuery] = React.useState(
    representativePerson?.id_card_number || "",
  );
  const [searchingId, setSearchingId] = React.useState(false);

  React.useEffect(() => {
    const currentId = representativePerson?.id_card_number || "";
    if (currentId && currentId !== repIdQuery) {
      setRepIdQuery(currentId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [representativePerson?.id_card_number]);

  const applyRepresentativePerson = React.useCallback(
    (matched: PersonData) => {
      if (isCoOwn3Plus) {
        const matchedId = normalizeIdCardForMatch(matched.id_card_number);
        const ownerIndex = owners.findIndex((owner) => {
          const ownerId = normalizeIdCardForMatch(owner.id_card_number);
          if (matchedId.full && ownerId.full) {
            return ownerId.full === matchedId.full;
          }
          return owner.full_name.trim() === matched.full_name.trim();
        });
        if (ownerIndex < 0) {
          toast.error("អ្នកតំណាងត្រូវតែជាម្ចាស់ម្នាក់ក្នុងចំណោមម្ចាស់ទាំងនេះ");
          return;
        }
        const owner = owners[ownerIndex];
        onChange({
          representativeIndex: ownerIndex,
          representative_name: owner.full_name,
          representative_person: owner,
          has_representative: true,
        });
        setRepIdQuery(owner.id_card_number || "");
        return;
      }
      onChange({
        representative_name: matched.full_name,
        representative_person: matched,
      });
      setRepIdQuery(matched.id_card_number || "");
      toast.success(
        `បានចាប់ព័ត៌មានអ្នកតំណាង: ${matched.full_name || matched.id_card_number}`,
      );
    },
    [isCoOwn3Plus, onChange, owners],
  );

  React.useEffect(() => {
    if (!hasRepresentative && !isMinor) return;
    const norm = normalizeIdCardForMatch(repIdQuery);
    if (!norm.full && norm.coreDigits.length < 6) return;

    const currentRepNorm = normalizeIdCardForMatch(
      representativePerson?.id_card_number,
    );
    if (
      representativePerson?.full_name &&
      currentRepNorm.full &&
      currentRepNorm.full === norm.full
    ) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearchingId(true);
      const found = await findPersonByIdCard(repIdQuery, appData);
      if (!cancelled) {
        setSearchingId(false);
        if (found) {
          applyRepresentativePerson(found);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    repIdQuery,
    hasRepresentative,
    isMinor,
    appData,
    representativePerson?.full_name,
    representativePerson?.id_card_number,
    applyRepresentativePerson,
  ]);

  const hasInteractiveControls =
    isDivorced || isWidowed || isCoOwn3Plus || isMinor;
  if (!hasInteractiveControls && !rolePreview) return null;

  const repPerson =
    (isCoOwn3Plus && representativeIndex !== null
      ? owners[representativeIndex]
      : representativePerson) || emptyPersonData();
  const representativeCandidates = isCoOwn3Plus
    ? owners.filter((owner) => owner.full_name.trim())
    : coOwnerCandidates;
  const isWifeOwner = ownerRole === "WIFE";

  return (
    <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 dark:bg-amber-950/20 dark:border-amber-900/50 p-3 space-y-2.5">
      {(isDivorced || isWidowed) && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-foreground/80">
              តួនាទីម្ចាស់ទ្រព្យ ៖
            </span>
            <div className="inline-flex rounded-lg border border-border/70 bg-background p-0.5">
              <button
                type="button"
                onClick={() => onChange({ owner_role: "HUSBAND" })}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                  !isWifeOwner
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                ពោះម៉ាយ (ប្ដី)
              </button>
              <button
                type="button"
                onClick={() => onChange({ owner_role: "WIFE" })}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                  isWifeOwner
                    ? "bg-pink-600 text-white shadow-2xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                មេម៉ាយ (ប្រពន្ធ)
              </button>
            </div>
          </div>

          {isDivorced && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-medium text-foreground/80">លក្ខខណ្ឌ ៖</span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasCourtVerdict !== false}
                  onChange={() => onChange({ has_court_verdict: true })}
                  className="size-4 rounded border-border accent-amber-600 cursor-pointer"
                />
                <span className="font-medium">មានសាលក្រម</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasCourtVerdict === false}
                  onChange={() => onChange({ has_court_verdict: false })}
                  className="size-4 rounded border-border accent-amber-600 cursor-pointer"
                />
                <span className="font-medium">គ្មានសាលក្រម</span>
              </label>
            </div>
          )}
        </div>
      )}

      {(isCoOwn3Plus || isMinor) && (
        <div className="space-y-3">
          {isCoOwn3Plus ? (
            <p className="text-xs font-medium text-foreground/80">
              អ្នកតំណាង (ត្រូវជ្រើសពីម្ចាស់រួម)
            </p>
          ) : (
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(hasRepresentative)}
                onChange={(e) =>
                  onChange({ has_representative: e.target.checked })
                }
                className="size-4 rounded border-border accent-blue-600 cursor-pointer"
              />
              <span className="font-medium">អ្នកតំណាង (តំណាងអាណាព្យាបាល)</span>
            </label>
          )}

          {(isCoOwn3Plus || hasRepresentative || isMinor) && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-foreground/80">
                    វាយលេខអត្តសញ្ញាណប័ណ្ណ (ចាប់ព័ត៌មានអ្នកតំណាង)
                  </Label>
                  <div className="flex gap-1.5">
                    <Input
                      type="text"
                      value={repIdQuery}
                      onChange={(e) => setRepIdQuery(e.target.value)}
                      placeholder="010352372(02)"
                      className="h-9 rounded-xl text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={searchingId || !repIdQuery.trim()}
                      onClick={async () => {
                        setSearchingId(true);
                        const found = await findPersonByIdCard(
                          repIdQuery,
                          appData,
                        );
                        setSearchingId(false);
                        if (found) {
                          applyRepresentativePerson(found);
                        } else {
                          toast.error(
                            "រកមិនឃើញព័ត៌មានតាមលេខអត្តសញ្ញាណប័ណ្ណនេះទេ",
                          );
                        }
                      }}
                      className="h-9 rounded-xl text-xs shrink-0 cursor-pointer"
                    >
                      <SearchIcon className="size-3.5 mr-1" />
                      {searchingId ? "កំពុងស្វែងរក..." : "ចាប់ព័ត៌មាន"}
                    </Button>
                  </div>
                </div>

                {isCoOwn3Plus ? (
                  <div className="space-y-1">
                    <Label className="text-xs font-medium text-foreground/80">
                      ឈ្មោះអ្នកតំណាង
                    </Label>
                    <Input
                      value={repPerson.full_name}
                      readOnly
                      placeholder="ជ្រើសម្ចាស់ម្នាក់ជាអ្នកតំណាង"
                      className="h-9 rounded-xl text-xs"
                    />
                    {representativeIndex === null && (
                      <p className="text-[11px] text-destructive">
                        សូមជ្រើសរើសអ្នកតំណាងពីបញ្ជីម្ចាស់រួម។
                      </p>
                    )}
                  </div>
                ) : (
                  <Field
                    label="ឈ្មោះតំណាងអាណាព្យាបាល"
                    value={representativeName || repPerson.full_name || ""}
                    onChange={(v) =>
                      onChange({
                        representative_name: v,
                        representative_person: {
                          ...repPerson,
                          full_name: v,
                        },
                      })
                    }
                    placeholder="បញ្ចូលឈ្មោះអាណាព្យាបាល..."
                  />
                )}
              </div>

              {representativeCandidates.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="text-muted-foreground font-medium">
                    ជ្រើសរើសពីបញ្ជី៖
                  </span>
                  {representativeCandidates.map((cand, cIdx) => (
                    <button
                      key={`${cand.full_name}-${cand.id_card_number}-${cIdx}`}
                      type="button"
                      onClick={() => applyRepresentativePerson(cand)}
                      className="rounded-lg border border-blue-200 bg-white px-2 py-0.5 text-blue-700 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      {cand.full_name}
                      {cand.id_card_number ? ` (${cand.id_card_number})` : ""}
                    </button>
                  ))}
                </div>
              )}

              <PersonCard
                title={
                  isCoOwn3Plus
                    ? "ព័ត៌មានម្ចាស់ដែលជាអ្នកតំណាង"
                    : "ព័ត៌មានតំណាងអាណាព្យាបាល"
                }
                badgeText="អ្នកតំណាង"
                badgeColor="bg-blue-600 text-white"
                person={repPerson}
                onChange={(updated) => {
                  if (isCoOwn3Plus && representativeIndex !== null) {
                    onChange({
                      owners: owners.map((owner, index) =>
                        index === representativeIndex
                          ? { ...owner, ...updated }
                          : owner,
                      ),
                      representative_name: updated.full_name,
                      representative_person: updated,
                      has_representative: true,
                    });
                    return;
                  }
                  onChange({
                    representative_name: updated.full_name,
                    representative_person: updated,
                  });
                }}
                showGenderSelect
                appData={appData}
              />
            </div>
          )}
        </div>
      )}

      {rolePreview && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-background/80 border border-border/60 px-2.5 py-1.5 text-[11px]">
          <span>
            <span className="text-muted-foreground">បំពេញកិច្ចនូវ៖ </span>
            <span className="font-semibold text-foreground">
              {rolePreview.capacityText}
            </span>
          </span>
          {rolePreview.verifiedNames && (
            <span>
              <span className="text-muted-foreground">បានឃើញឈ្មោះ៖ </span>
              <span className="font-semibold text-blue-700 dark:text-blue-400">
                {rolePreview.verifiedNames}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}

/* ═════════════════════════ Person Card Component ═════════════════════════ */

interface PersonCardProps {
  title: string;
  badgeText?: string;
  badgeColor?: string;
  person: PersonData;
  onChange: (updated: PersonData) => void;
  onCopyAddress?: () => void;
  copyAddressLabel?: string;
  showGenderSelect?: boolean;
  spouseLabel?: string;
  showNationalityWithGender?: boolean;
  khmerOnlyLabels?: boolean;
  appData?: TransferApplication;
}

function PersonCard({
  title,
  badgeText,
  badgeColor = "bg-primary text-primary-foreground",
  person,
  onChange,
  onCopyAddress,
  copyAddressLabel = "ចម្លងអាសយដ្ឋាន",
  showGenderSelect = false,
  spouseLabel,
  showNationalityWithGender = false,
  khmerOnlyLabels = false,
  appData,
}: PersonCardProps) {
  const ageStr = person.dob ? calculateAgeFromDob(person.dob) : "";
  const [matchedSuggestion, setMatchedSuggestion] =
    React.useState<PersonData | null>(null);

  const patch = (p: Partial<PersonData>) => {
    onChange({ ...person, ...p });
  };

  React.useEffect(() => {
    if (!appData) return;
    const norm = normalizeIdCardForMatch(person.id_card_number);
    if (!norm.full && norm.coreDigits.length < 6) {
      setMatchedSuggestion(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      const found = await findPersonByIdCard(person.id_card_number, appData);
      if (cancelled || !found) {
        if (!cancelled) setMatchedSuggestion(null);
        return;
      }
      // If card has no name/address yet, auto-capture all fields right away
      if (!person.full_name.trim() && !person.current_address.trim()) {
        onChange({
          ...found,
          id_card_number: person.id_card_number || found.id_card_number,
        });
        setMatchedSuggestion(null);
        toast.success(`បានចាប់ព័ត៌មានតាមលេខអត្ត: ${found.full_name}`);
        return;
      }
      if (found.full_name.trim() !== person.full_name.trim()) {
        setMatchedSuggestion(found);
      } else {
        setMatchedSuggestion(null);
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [person.id_card_number]);

  return (
    <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between border-b pb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{title}</span>
          {badgeText && (
            <Badge
              variant="secondary"
              className={cn("text-[10px] px-1.5 py-0 h-4.5", badgeColor)}
            >
              {badgeText}
            </Badge>
          )}
          {ageStr && (
            <span className="text-[11px] text-muted-foreground font-medium">
              ({ageStr})
            </span>
          )}
        </div>

        {onCopyAddress && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCopyAddress}
            className="h-6 text-[11px] text-primary hover:bg-primary/10 gap-1 cursor-pointer px-2"
          >
            <CopyIcon className="size-3" />
            <span>{copyAddressLabel}</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field
          label={khmerOnlyLabels ? "ឈ្មោះពេញ" : "ឈ្មោះពេញ (Full Name)"}
          value={person.full_name}
          onChange={(v) => patch({ full_name: v })}
          placeholder="ឧ. សុខ ចាន់ថន"
          required
        />

        <div className="space-y-1">
          <Field
            label={
              khmerOnlyLabels
                ? "លេខអត្តសញ្ញាណប័ណ្ណ"
                : "លេខអត្តសញ្ញាណប័ណ្ណ (ID Number)"
            }
            value={person.id_card_number}
            onChange={(v) => patch({ id_card_number: v })}
            placeholder="010352372(02)"
          />
          {matchedSuggestion && (
            <button
              type="button"
              onClick={() => {
                onChange({
                  ...matchedSuggestion,
                  id_card_number:
                    person.id_card_number || matchedSuggestion.id_card_number,
                });
                setMatchedSuggestion(null);
                toast.success(`បានចាប់ព័ត៌មាន: ${matchedSuggestion.full_name}`);
              }}
              className="text-[11px] font-medium text-blue-600 hover:underline cursor-pointer"
            >
              រកឃើញ៖ {matchedSuggestion.full_name} — ចុចដើម្បីចាប់ព័ត៌មានទាំងអស់
            </button>
          )}
        </div>

        <Field
          label={
            ageStr
              ? `ថ្ងៃខែឆ្នាំកំណើត (${ageStr})`
              : khmerOnlyLabels
                ? "ថ្ងៃខែឆ្នាំកំណើត"
                : "ថ្ងៃខែឆ្នាំកំណើត (dd.mm.yyyy)"
          }
          value={person.dob}
          onChange={(v) => patch({ dob: v })}
          placeholder="12.05.1988"
        />

        {showGenderSelect ? (
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-foreground/80">
              {khmerOnlyLabels ? "ភេទ" : "ភេទ (Gender)"}
            </Label>
            <select
              value={person.gender || ""}
              onChange={(e) => patch({ gender: e.target.value })}
              className="h-9 w-full rounded-xl border border-border/70 bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/20 cursor-pointer"
            >
              <option value="">— ជ្រើសរើស —</option>
              <option value="ប្រុស">
                {khmerOnlyLabels ? "ប្រុស" : "ប្រុស (Male)"}
              </option>
              <option value="ស្រី">
                {khmerOnlyLabels ? "ស្រី" : "ស្រី (Female)"}
              </option>
            </select>
          </div>
        ) : (
          <Field
            label={khmerOnlyLabels ? "សញ្ជាតិ" : "សញ្ជាតិ (Nationality)"}
            value={person.nationality}
            onChange={(v) => patch({ nationality: v })}
            placeholder="ខ្មែរ"
          />
        )}

        {showGenderSelect && showNationalityWithGender && (
          <Field
            label={khmerOnlyLabels ? "សញ្ជាតិ" : "សញ្ជាតិ (Nationality)"}
            value={person.nationality}
            onChange={(v) => patch({ nationality: v })}
            placeholder="ខ្មែរ"
          />
        )}

        <Field
          label={
            khmerOnlyLabels ? "ទីកន្លែងកំណើត" : "ទីកន្លែងកំណើត (Place of Birth)"
          }
          value={person.pob}
          onChange={(v) => patch({ pob: v })}
          placeholder="ឃុំ... ស្រុក... ខេត្ត..."
          className="sm:col-span-2"
        />

        <Field
          label={khmerOnlyLabels ? "ឈ្មោះឪពុក" : "ឈ្មោះឪពុក (Father's Name)"}
          value={person.father_name}
          onChange={(v) => patch({ father_name: v })}
          placeholder="ឈ្មោះឪពុក"
        />

        <Field
          label={khmerOnlyLabels ? "ឈ្មោះម្តាយ" : "ឈ្មោះម្តាយ (Mother's Name)"}
          value={person.mother_name}
          onChange={(v) => patch({ mother_name: v })}
          placeholder="ឈ្មោះម្តាយ"
        />

        <Field
          label={
            khmerOnlyLabels
              ? "អាសយដ្ឋានបច្ចុប្បន្ន"
              : "អាសយដ្ឋានបច្ចុប្បន្ន (Current Address)"
          }
          value={person.current_address}
          onChange={(v) => patch({ current_address: v })}
          placeholder="ផ្ទះលេខ... ផ្លូវ... ភូមិ... សង្កាត់... ខណ្ឌ... រាជធានីភ្នំពេញ"
          className="sm:col-span-2"
          required
        />

        {spouseLabel && (
          <Field
            label={spouseLabel}
            value={person.spouse_name || ""}
            onChange={(v) => patch({ spouse_name: v })}
            placeholder="បញ្ចូលឈ្មោះ..."
            className="sm:col-span-2"
          />
        )}
      </div>
    </div>
  );
}

function CoOwnershipOwnersEditor({
  owners,
  classification,
  sharesTouched,
  shareInputMode,
  representativeIndex,
  onChange,
  appData,
}: {
  owners: CoOwnershipOwner[];
  classification: string;
  sharesTouched: boolean;
  shareInputMode: ShareInputMode;
  representativeIndex: number | null;
  onChange: (
    owners: CoOwnershipOwner[],
    sharesTouched: boolean,
    representativeIndex?: number | null,
    shareInputMode?: ShareInputMode,
  ) => void;
  appData: TransferApplication;
}) {
  const isThreeOrMore = classification === "កម្មសិទ្ធិអវិភាគ (៣នាក់ឬច្រើននាក់)";
  const visibleOwners = isThreeOrMore ? owners : owners.slice(0, 2);
  const denominator = visibleOwners.length;
  const isFractionMode = shareInputMode === "fraction";
  const [openOwners, setOpenOwners] = React.useState<number[]>([0]);
  const [focusedOwnerIndex, setFocusedOwnerIndex] = React.useState<
    number | null
  >(null);
  const total = isFractionMode
    ? (fractionNumeratorsTotal(visibleOwners) / denominator) * 100
    : sharesTotal(visibleOwners);
  const valid = isFractionMode
    ? isFractionsValid(visibleOwners)
    : isSharesValid(visibleOwners);

  const updateOwner = (index: number, patch: Partial<CoOwnershipOwner>) => {
    onChange(
      owners.map((owner, ownerIndex) =>
        ownerIndex === index ? { ...owner, ...patch } : owner,
      ),
      sharesTouched,
    );
  };

  const equalizeShares = () => {
    if (isFractionMode) {
      const equalShares: CoOwnershipOwner[] = visibleOwners.map((owner) => ({
        ...owner,
        fractionNumerator: 1,
        share: sharePercentFromFraction(1, denominator),
      }));
      onChange(
        equalShares.concat(owners.slice(visibleOwners.length)),
        true,
      );
      return;
    }
    onChange(
      splitSharesEqually(visibleOwners).concat(
        owners.slice(visibleOwners.length),
      ),
      true,
    );
  };

  const addOwner = () => {
    if (owners.length >= 10) return;
    const next = [...owners, emptyCoOwnershipOwner()];
    const updatedOwners = isFractionMode
      ? next.map((owner) => ({ ...owner, fractionNumerator: null }))
      : sharesTouched
        ? next
        : defaultCoOwnershipShares(next);
    onChange(
      updatedOwners,
      sharesTouched,
    );
    setOpenOwners((current) => [...current, next.length - 1]);
    if (isFractionMode) {
      toast.info("ចំនួនម្ចាស់បានផ្លាស់ប្តូរ សូមកំណត់ប្រភាគឡើងវិញតាមភាគបែងថ្មី។");
    }
  };

  const removeOwner = (index: number) => {
    if (owners.length <= 3) return;
    const next = owners.filter((_, ownerIndex) => ownerIndex !== index);
    const updatedOwners = isFractionMode
      ? next.map((owner) => ({ ...owner, fractionNumerator: null }))
      : sharesTouched
        ? next
        : defaultCoOwnershipShares(next);
    const nextRepresentativeIndex =
      representativeIndex === index
        ? null
        : representativeIndex !== null && representativeIndex > index
          ? representativeIndex - 1
          : representativeIndex;
    onChange(
      updatedOwners,
      sharesTouched,
      nextRepresentativeIndex,
    );
    setOpenOwners((current) =>
      current
        .filter((ownerIndex) => ownerIndex !== index)
        .map((ownerIndex) =>
          ownerIndex > index ? ownerIndex - 1 : ownerIndex,
        ),
    );
    setFocusedOwnerIndex((current) =>
      current === null || current < index
        ? current
        : current === index
          ? null
          : current - 1,
    );
    if (isFractionMode) {
      toast.info("ចំនួនម្ចាស់បានផ្លាស់ប្តូរ សូមកំណត់ប្រភាគឡើងវិញតាមភាគបែងថ្មី។");
    }
  };

  const assignRemaining = () => {
    if (
      focusedOwnerIndex === null ||
      focusedOwnerIndex >= visibleOwners.length
    ) {
      toast.error("សូមជ្រើសចំណែកម្ចាស់ម្នាក់ដែលត្រូវដាក់ចំណែកនៅសល់");
      return;
    }
    if (isFractionMode) {
      const othersTotal = fractionNumeratorsTotal(
        visibleOwners.filter((_, index) => index !== focusedOwnerIndex),
      );
      const remaining = denominator - othersTotal;
      if (remaining < 0) {
        toast.error("ប្រភាគរបស់ម្ចាស់ផ្សេងៗលើសចំណែកសរុបហើយ។");
        return;
      }
      onChange(
        owners.map((owner, index) =>
          index === focusedOwnerIndex
            ? {
                ...owner,
                fractionNumerator: remaining,
                share: sharePercentFromFraction(remaining, denominator),
              }
            : owner,
        ),
        true,
      );
      return;
    }
    const othersTotal = visibleOwners.reduce(
      (sum, owner, index) =>
        index === focusedOwnerIndex ? sum : sum + (owner.share ?? 0),
      0,
    );
    const remaining = Number((100 - othersTotal).toFixed(3));
    if (remaining < 0) {
      toast.error("ចំណែកម្ចាស់ផ្សេងៗលើស ១០០% ហើយ");
      return;
    }
    onChange(
      owners.map((owner, index) =>
        index === focusedOwnerIndex ? { ...owner, share: remaining } : owner,
      ),
      true,
    );
  };

  const fractionTotal = fractionNumeratorsTotal(visibleOwners);
  const totalStatus = isFractionMode
    ? valid
      ? {
          className: "border-emerald-200 bg-emerald-50 text-emerald-800",
          message: `សរុប ${formatFraction(denominator, denominator)} — ១០០% ✓`,
        }
      : fractionTotal < denominator
        ? {
            className: "border-amber-200 bg-amber-50 text-amber-800",
            message: `សរុប ${formatFraction(fractionTotal, denominator)} — នៅខ្វះ ${formatFraction(denominator - fractionTotal, denominator)} (${formatShare(((denominator - fractionTotal) / denominator) * 100)})`,
          }
        : {
            className: "border-red-200 bg-red-50 text-red-800",
            message: `សរុប ${formatFraction(fractionTotal, denominator)} — លើស ${formatFraction(fractionTotal - denominator, denominator)} (${formatShare(((fractionTotal - denominator) / denominator) * 100)})`,
          }
    : valid
      ? {
        className: "border-emerald-200 bg-emerald-50 text-emerald-800",
        message: "សរុប ១០០% ✓",
      }
      : total < 100 - 0.001
        ? {
            className: "border-amber-200 bg-amber-50 text-amber-800",
            message: `សរុប ${formatShare(total) || "០%"} — នៅខ្វះ ${formatShare(100 - total)}`,
          }
        : total > 100 + 0.001
          ? {
              className: "border-red-200 bg-red-50 text-red-800",
              message: `សរុប ${formatShare(total)} — លើស ${formatShare(total - 100)}`,
            }
          : {
              className: "border-red-200 bg-red-50 text-red-800",
              message: "សូមបំពេញចំណែកទាំងអស់ឱ្យបានត្រឹមត្រូវ។",
            };

  return (
    <section className="space-y-3 rounded-xl border border-blue-200/80 bg-blue-50/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold text-foreground">
          ម្ចាស់រួមទិញ ({kh(visibleOwners.length)} នាក់)
        </h4>
        {isThreeOrMore && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addOwner}
            disabled={owners.length >= 10}
            className="h-7 gap-1 text-[11px]"
          >
            <PlusIcon className="size-3" />+ បន្ថែមម្ចាស់
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-foreground/80">
          របៀបកំណត់ចំណែក
        </span>
        <div className="inline-flex rounded-lg border bg-background p-0.5">
          <Button
            type="button"
            variant={isFractionMode ? "ghost" : "secondary"}
            size="sm"
            onClick={() => onChange(owners, sharesTouched, undefined, "percentage")}
            className="h-7 text-[11px]"
            aria-pressed={!isFractionMode}
          >
            ភាគរយ (%)
          </Button>
          <Button
            type="button"
            variant={isFractionMode ? "secondary" : "ghost"}
            size="sm"
            onClick={() =>
              onChange(
                owners.map((owner) => ({
                  ...owner,
                  fractionNumerator: fractionNumeratorFromShare(
                    owner.share,
                    denominator,
                  ),
                })),
                sharesTouched,
                undefined,
                "fraction",
              )
            }
            className="h-7 text-[11px]"
            aria-pressed={isFractionMode}
          >
            ប្រភាគ (n/n)
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {visibleOwners.map((owner, index) => {
          const isOpen = openOwners.includes(index);
          const title = `ម្ចាស់ទី${kh(index + 1)}`;
          return (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-border/70 bg-background"
            >
              <div className="flex items-center justify-between gap-2 bg-muted/30 p-2">
                <button
                  type="button"
                  onClick={() =>
                    setOpenOwners((current) =>
                      current.includes(index)
                        ? current.filter((value) => value !== index)
                        : [...current, index],
                    )
                  }
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span className="text-xs font-semibold">{title}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {owner.full_name || "មិនទាន់បញ្ចូលឈ្មោះ"}
                  </span>
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    {isFractionMode
                      ? typeof owner.fractionNumerator === "number"
                        ? `${formatFraction(owner.fractionNumerator, denominator)} (${formatShare(owner.share)})`
                        : "មិនទាន់កំណត់ប្រភាគ"
                      : owner.share === null
                        ? "មិនទាន់កំណត់"
                        : formatShare(owner.share)}
                  </Badge>
                  {isOpen ? (
                    <ChevronUpIcon className="size-3.5 text-muted-foreground" />
                  ) : (
                    <ChevronDownIcon className="size-3.5 text-muted-foreground" />
                  )}
                </button>
                {isThreeOrMore && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeOwner(index)}
                    disabled={owners.length <= 3}
                    className="h-7 w-7 p-0 text-destructive"
                    title="លុបម្ចាស់នេះ"
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                )}
              </div>
              {isOpen && (
                <div className="space-y-3 border-t p-3">
                  <PersonCard
                    title={title}
                    badgeText={title}
                    badgeColor="bg-blue-600 text-white"
                    person={owner}
                    onChange={(updated) => updateOwner(index, updated)}
                    onCopyAddress={
                      index > 0
                        ? () => {
                            const firstAddress =
                              owners[0]?.current_address || "";
                            if (!firstAddress) {
                              toast.error(
                                "សូមបញ្ចូលអាសយដ្ឋានម្ចាស់ទី១ជាមុនសិន",
                              );
                              return;
                            }
                            updateOwner(index, {
                              current_address: firstAddress,
                            });
                            toast.success("បានចម្លងអាសយដ្ឋានពីម្ចាស់ទី១");
                          }
                        : undefined
                    }
                    copyAddressLabel="ចម្លងអាសយដ្ឋានពីម្ចាស់ទី១"
                    showGenderSelect
                    showNationalityWithGender
                    khmerOnlyLabels
                    appData={appData}
                  />
                  {isFractionMode ? (
                    <label className="block max-w-[240px] space-y-1">
                      <span className="text-xs font-medium text-foreground/80">
                        ចំណែកប្រភាគ (ភាគបែង {kh(denominator)})
                      </span>
                      <select
                        value={owner.fractionNumerator ?? ""}
                        onFocus={() => setFocusedOwnerIndex(index)}
                        onChange={(event) => {
                          const raw = event.target.value;
                          const fractionNumerator =
                            raw === "" ? null : Number(raw);
                          onChange(
                            owners.map((current, ownerIndex) =>
                              ownerIndex === index
                                ? {
                                    ...current,
                                    fractionNumerator,
                                    share:
                                      fractionNumerator === null
                                        ? null
                                        : sharePercentFromFraction(
                                            fractionNumerator,
                                            denominator,
                                          ),
                                  }
                                : current,
                            ),
                            true,
                          );
                        }}
                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                      >
                        <option value="">ជ្រើសរើសប្រភាគ</option>
                        {Array.from(
                          {
                            length: Math.max(
                              0,
                              denominator -
                                fractionNumeratorsTotal(
                                  visibleOwners.filter(
                                    (_, ownerIndex) => ownerIndex !== index,
                                  ),
                                ) +
                                1,
                            ),
                          },
                          (_, value) => value,
                        ).map((numerator) => (
                          <option key={numerator} value={numerator}>
                            {formatFraction(numerator, denominator)} (
                            {formatShare(
                              sharePercentFromFraction(
                                numerator,
                                denominator,
                              ),
                            )}
                            )
                          </option>
                        ))}
                      </select>
                      <span className="block text-[11px] text-muted-foreground">
                        សមមូល៖{" "}
                        {typeof owner.fractionNumerator === "number"
                          ? formatShare(
                              sharePercentFromFraction(
                                owner.fractionNumerator,
                                denominator,
                              ),
                            )
                          : "មិនទាន់កំណត់"}
                      </span>
                    </label>
                  ) : (
                    <label className="block max-w-[220px] space-y-1">
                      <span className="text-xs font-medium text-foreground/80">
                        ចំណែក (%)
                      </span>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        step="0.01"
                        value={owner.share ?? ""}
                        onFocus={() => setFocusedOwnerIndex(index)}
                        onChange={(event) => {
                          const raw = event.target.value;
                          const share = raw === "" ? null : Number(raw);
                          onChange(
                            owners.map((current, ownerIndex) =>
                              ownerIndex === index
                                ? {
                                    ...current,
                                    share,
                                    fractionNumerator: null,
                                  }
                                : current,
                            ),
                            true,
                          );
                        }}
                        placeholder="ឧ. ៣០"
                        className="h-8 text-xs"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          role="status"
          className={cn(
            "rounded-lg border px-3 py-1.5 text-xs font-semibold",
            totalStatus.className,
          )}
        >
          {totalStatus.message}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={equalizeShares}
          className="h-7 text-[11px]"
        >
          ចែកស្មើគ្នា
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={assignRemaining}
          className="h-7 text-[11px]"
        >
          ដាក់ចំណែកដែលនៅសល់
        </Button>
      </div>
      {!valid && (
        <p className="text-[11px] text-destructive">
          ចំណែករបស់ម្ចាស់ទាំងអស់ត្រូវសរុបឱ្យបាន ១០០% មុនពេលរក្សាទុក ឬបោះពុម្ព។
        </p>
      )}
    </section>
  );
}

/* ═════════════════════════ Legal Entity Card Component ═════════════════════════ */

interface LegalEntityCardProps {
  entity: LegalEntityData;
  onChange: (updated: LegalEntityData) => void;
}

function LegalEntityCard({ entity, onChange }: LegalEntityCardProps) {
  const patch = (p: Partial<LegalEntityData>) => {
    onChange({ ...entity, ...p });
  };

  return (
    <div className="space-y-4">
      {/* Company Details */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3">
        <div className="flex items-center gap-2 border-b pb-2">
          <Building2Icon className="size-4 text-purple-600" />
          <span className="text-xs font-semibold text-foreground">
            នីតិបុគ្គល (Legal Entity / Company)
          </span>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            {entity.entity_type || "នីតិបុគ្គល"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/70 dark:border-purple-900/40 px-2.5 py-1.5 text-[11px]">
          <span>
            <span className="text-muted-foreground">បំពេញកិច្ចនូវ៖ </span>
            <span className="font-semibold text-foreground">
              - បំពេញកិច្ចនូវទ្រព្យ{entity.entity_type?.trim() || "នីតិបុគ្គល"}
            </span>
          </span>
          {entity.entity_name?.trim() && (
            <span>
              <span className="text-muted-foreground">បានឃើញឈ្មោះ៖ </span>
              <span className="font-semibold text-purple-700 dark:text-purple-300">
                {entity.entity_name.trim()}
                {entity.representative_name?.trim()
                  ? ` តំណាងដោយ ${entity.representative_name.trim()}`
                  : ""}
              </span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5 sm:col-span-2">
            <Label className="text-xs font-medium text-foreground/80">
              ប្រភេទនីតិបុគ្គល (បំពេញកិច្ចនូវទ្រព្យ...)
            </Label>
            <div className="flex flex-wrap items-center gap-1.5">
              {LEGAL_ENTITY_KINDS.map((kind) => {
                const active = (entity.entity_type || "នីតិបុគ្គល") === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => patch({ entity_type: kind })}
                    className={cn(
                      "px-2.5 py-1 rounded-lg border text-xs transition-colors cursor-pointer",
                      active
                        ? "bg-purple-600 text-white border-purple-600 font-medium"
                        : "bg-background text-foreground/80 border-border hover:bg-muted",
                    )}
                  >
                    {kind}
                  </button>
                );
              })}
              <Input
                type="text"
                value={entity.entity_type ?? "នីតិបុគ្គល"}
                onChange={(e) => patch({ entity_type: e.target.value })}
                placeholder="ឬវាយបញ្ចូលប្រភេទផ្សេងៗ..."
                className="h-7 flex-1 min-w-[160px] rounded-lg text-xs"
              />
            </div>
          </div>

          <Field
            label="លក្ខន្តិកៈ (Charter)"
            value={entity.charter_number}
            onChange={(v) => patch({ charter_number: v })}
            placeholder="លក្ខន្តិកៈក្រុមហ៊ុន លេខ..."
          />
          <Field
            label="អង្គភាព (Entity Name)"
            value={entity.entity_name}
            onChange={(v) => patch({ entity_name: v })}
            placeholder="ឈ្មោះក្រុមហ៊ុន ឬអង្គភាព"
            required
          />
          <Field
            label="អាសយដ្ឋាន (ទីស្នាក់ការ) (Head Office Address)"
            value={entity.head_office_address}
            onChange={(v) => patch({ head_office_address: v })}
            placeholder="ទីស្នាក់ការក្រុមហ៊ុន..."
            className="sm:col-span-2"
            required
          />
        </div>
      </div>

      {/* Representative Details */}
      <div className="rounded-xl border border-border/70 bg-card p-4 space-y-3">
        <div className="flex items-center gap-2 border-b pb-2">
          <UserIcon className="size-4 text-purple-600" />
          <span className="text-xs font-semibold text-foreground">
            ព័ត៌មានអ្នកតំណាង ឬអ្នកគ្រប់គ្រង (Company Representative)
          </span>
          <Badge variant="outline" className="text-[10px] px-1.5 py-0">
            អ្នកតំណាង
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field
            label="ឈ្មោះពេញ (Representative Name)"
            value={entity.representative_name}
            onChange={(v) => patch({ representative_name: v })}
            placeholder="ឧ. ឈូ ស៊ីសេង"
            required
          />

          <Field
            label="មុខងារ / តួនាទី (Position / Role)"
            value={entity.representative_role}
            onChange={(v) => patch({ representative_role: v })}
            placeholder="ឧ. នាយកប្រតិបត្តិ, នាយករង..."
          />

          <Field
            label="អត្តសញ្ញាណប័ណ្ណលេខ"
            value={entity.representative_id}
            onChange={(v) => patch({ representative_id: v })}
            placeholder="010352372(02)"
          />

          <Field
            label="ថ្ងៃខែឆ្នាំកំណើត (dd.mm.yyyy)"
            value={entity.representative_dob}
            onChange={(v) => patch({ representative_dob: v })}
            placeholder="12.05.1988"
          />

          <Field
            label="សញ្ជាតិ"
            value={entity.representative_nationality}
            onChange={(v) => patch({ representative_nationality: v })}
            placeholder="ខ្មែរ"
          />

          <Field
            label="ទីកន្លែងកំណើត"
            value={entity.representative_pob}
            onChange={(v) => patch({ representative_pob: v })}
            placeholder="ឃុំ... ស្រុក... ខេត្ត..."
          />

          <Field
            label="ឈ្មោះឪពុក"
            value={entity.representative_father}
            onChange={(v) => patch({ representative_father: v })}
            placeholder="ឈ្មោះឪពុក"
          />

          <Field
            label="ឈ្មោះម្តាយ"
            value={entity.representative_mother}
            onChange={(v) => patch({ representative_mother: v })}
            placeholder="ឈ្មោះម្តាយ"
          />

          <Field
            label="អាសយដ្ឋានបច្ចុប្បន្នរបស់អ្នកតំណាង"
            value={entity.representative_address}
            onChange={(v) => patch({ representative_address: v })}
            placeholder="ទីលំនៅបច្ចុប្បន្ន..."
            className="sm:col-span-2"
          />
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════ Main Form Component ═════════════════════════ */

export function TransferApplicationForm() {
  const [data, setData] = React.useState<TransferApplication>(
    emptyTransferApplication,
  );
  const [hydrated, setHydrated] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  // Stepper state: 1, 2, 3, 4
  const [activeStep, setActiveStep] = React.useState<1 | 2 | 3 | 4>(1);

  // Print view filter tabs: all | 1 | 2 | annexSellers | annexBuyers
  const [printPage, setPrintPage] = React.useState<
    "all" | 1 | 2 | "annexSellers" | "annexBuyers"
  >("all");

  // Screen split view mode on desktop
  const [viewMode, setViewMode] = React.useState<"split" | "form" | "preview">(
    "split",
  );

  // Accordion state for sellers & buyers
  const [openSellerMap, setOpenSellerMap] = React.useState<
    Record<number, boolean>
  >({ 0: true });
  const [openBuyerMap, setOpenBuyerMap] = React.useState<
    Record<number, boolean>
  >({ 0: true });

  // Saved records Dialog
  const [isDbListOpen, setIsDbListOpen] = React.useState(false);
  const [dbList, setDbList] = React.useState<TransferApplication[]>([]);
  const [searchFilter, setSearchFilter] = React.useState("");

  /* ────────────────── Hydration & Autosave ────────────────── */

  React.useEffect(() => {
    try {
      const draft = loadDraft();
      setData(draft);
    } catch (e) {
      console.warn("Failed to load draft:", e);
    } finally {
      setHydrated(true);
    }
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    saveDraft(data);
  }, [data, hydrated]);

  /* ────────────────── Step 1 Helpers ────────────────── */

  const updateParcelAndProperty = (
    patch: Partial<TransferApplication["parcel_and_property"]>,
  ) => {
    setData((prev) => {
      const current = prev.parcel_and_property;
      const updated = { ...current, ...patch };

      if (
        patch.streetNo !== undefined ||
        patch.village !== undefined ||
        patch.sangkat !== undefined ||
        patch.khan !== undefined ||
        patch.city !== undefined
      ) {
        const parts = [
          updated.streetNo ? `ផ្លូវលេខ ${updated.streetNo}` : "",
          updated.village
            ? updated.village.startsWith("ភូមិ")
              ? updated.village
              : `ភូមិ${updated.village}`
            : "",
          updated.sangkat
            ? updated.sangkat.startsWith("សង្កាត់") ||
              updated.sangkat.startsWith("ឃុំ")
              ? updated.sangkat
              : `សង្កាត់${updated.sangkat}`
            : "",
          updated.khan
            ? updated.khan.startsWith("ខណ្ឌ") ||
              updated.khan.startsWith("ស្រុក") ||
              updated.khan.startsWith("ក្រុង")
              ? updated.khan
              : `ខណ្ឌ${updated.khan}`
            : "",
          updated.city || "រាជធានីភ្នំពេញ",
        ]
          .filter(Boolean)
          .join(" ");
        updated.location = parts;
      }

      return { ...prev, parcel_and_property: updated };
    });
  };

  const updateCharacteristics = (
    patch: Partial<
      TransferApplication["parcel_and_property"]["property_characteristics"]
    >,
  ) => {
    setData((prev) => ({
      ...prev,
      parcel_and_property: {
        ...prev.parcel_and_property,
        property_characteristics: {
          ...prev.parcel_and_property.property_characteristics,
          ...patch,
        },
      },
    }));
  };

  const updateBoundaries = (
    patch: Partial<TransferApplication["parcel_and_property"]["boundaries"]>,
  ) => {
    setData((prev) => ({
      ...prev,
      parcel_and_property: {
        ...prev.parcel_and_property,
        boundaries: {
          ...prev.parcel_and_property.boundaries,
          ...patch,
        },
      },
    }));
  };

  /* ────────────────── Step 2 Helpers (Sellers) ────────────────── */

  const addSeller = () => {
    if (data.sellers.length >= MAX_PARTIES) {
      toast.error(`អាចបន្ថែមបានអតិបរមាត្រឹម ${MAX_PARTIES} នាក់`);
      return;
    }
    const newSeller = emptySellerParty();
    if (data.sellers[0]?.husband.current_address) {
      newSeller.husband.current_address =
        data.sellers[0].husband.current_address;
      newSeller.wife.current_address = data.sellers[0].husband.current_address;
      newSeller.person.current_address =
        data.sellers[0].husband.current_address;
    }
    const nextIdx = data.sellers.length;
    setData((prev) => ({ ...prev, sellers: [...prev.sellers, newSeller] }));
    setOpenSellerMap((prev) => ({ ...prev, [nextIdx]: true }));
    toast.success(`បានបន្ថែមអ្នកលក់ទី ${kh(nextIdx + 1)}`);
  };

  const removeSeller = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.sellers.length <= 1) {
      toast.error("ត្រូវមានអ្នកលក់យ៉ាងហោចណាស់ ១ នាក់");
      return;
    }
    setData((prev) => ({
      ...prev,
      sellers: prev.sellers.filter((_, i) => i !== idx),
    }));
    toast.info("បានដកចេញ");
  };

  const patchSeller = (idx: number, patch: Partial<SellerParty>) => {
    setData((prev) => ({
      ...prev,
      sellers: prev.sellers.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    }));
  };

  /* ────────────────── Step 3 Helpers (Buyers) ────────────────── */

  const addBuyer = () => {
    if (data.buyers.length >= MAX_PARTIES) {
      toast.error(`អាចបន្ថែមបានអតិបរមាត្រឹម ${MAX_PARTIES} នាក់`);
      return;
    }
    const newBuyer = emptyBuyerParty();
    if (data.buyers[0]?.person.current_address) {
      newBuyer.person.current_address = data.buyers[0].person.current_address;
      newBuyer.husband.current_address = data.buyers[0].person.current_address;
      newBuyer.wife.current_address = data.buyers[0].person.current_address;
    }
    const nextIdx = data.buyers.length;
    setData((prev) => ({ ...prev, buyers: [...prev.buyers, newBuyer] }));
    setOpenBuyerMap((prev) => ({ ...prev, [nextIdx]: true }));
    toast.success(`បានបន្ថែមអ្នកទិញទី ${kh(nextIdx + 1)}`);
  };

  const removeBuyer = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (data.buyers.length <= 1) {
      toast.error("ត្រូវមានអ្នកទិញយ៉ាងហោចណាស់ ១ នាក់");
      return;
    }
    setData((prev) => ({
      ...prev,
      buyers: prev.buyers.filter((_, i) => i !== idx),
    }));
    toast.info("បានដកចេញ");
  };

  const patchBuyer = (idx: number, patch: Partial<BuyerParty>) => {
    setData((prev) => ({
      ...prev,
      buyers: prev.buyers.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));
  };

  /* ────────────────── Step 4 Helpers (Witnesses) ────────────────── */

  const patchWitness = (idx: 0 | 1, patch: Partial<WitnessData>) => {
    setData((prev) => {
      const next: [WitnessData, WitnessData] = [...prev.witnesses];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, witnesses: next };
    });
  };

  const copyWitnessAddress = () => {
    const w1Addr = data.witnesses[0]?.residence_address;
    if (!w1Addr) {
      toast.error("សូមបញ្ចូលអាសយដ្ឋានសាក្សីទី ១ ជាមុនសិន");
      return;
    }
    patchWitness(1, { residence_address: w1Addr });
    toast.success("បានចម្លងអាសយដ្ឋានសាក្សីទី ១ ទៅសាក្សីទី ២");
  };

  /* ────────────────── Actions ────────────────── */

  const handleSave = async () => {
    const coOwnershipError = getCoOwnershipValidationError(data);
    if (coOwnershipError) {
      toast.error(coOwnershipError);
      return;
    }
    setSaving(true);
    try {
      const title =
        data.title?.trim() ||
        (data.parcel_and_property.parcel_number
          ? `ពាក្យសុំផ្ទេរ-ក្បាលដី ${data.parcel_and_property.parcel_number}`
          : `ពាក្យសុំផ្ទេរ-${new Date().toLocaleDateString("km-KH")}`);

      let res: TransferApplication;
      if (data.id) {
        res = await transferApplicationsApi.update(data.id, {
          ...data,
          title,
        });
        toast.success("បានធ្វើបច្ចុប្បន្នភាពពាក្យសុំជោគជ័យ");
      } else {
        res = await transferApplicationsApi.create({
          ...data,
          title,
        });
        const normalized = normalizeTransferApplication(res);
        setData(normalized);
        toast.success("បានរក្សាទុកពាក្យសុំថ្មីជោគជ័យ");
        saveDraft(normalized);
        return;
      }
      const normalized = normalizeTransferApplication(res);
      setData(normalized);
      saveDraft(normalized);
    } catch (err) {
      console.error(err);
      toast.error("បរាជ័យក្នុងការរក្សាទុក");
    } finally {
      setSaving(false);
    }
  };

  const handleNew = () => {
    if (
      confirm(
        "តើអ្នកពិតជាចង់បង្កើតពាក្យសុំថ្មីមែនទេ? ទិន្នន័យចាស់នឹងត្រូវជម្រះ។",
      )
    ) {
      const fresh = emptyTransferApplication();
      setData(fresh);
      saveDraft(fresh);
      setActiveStep(1);
      toast.info("បានបង្កើតទម្រង់ថ្មី");
    }
  };

  const handleSample = () => {
    const sample = createSampleTransferApplication();
    setData(sample);
    saveDraft(sample);
    toast.success("បានផ្ទុកទិន្នន័យគំរូសាកល្បង");
  };

  const handleOpenList = async () => {
    try {
      const res = await transferApplicationsApi.list();
      setDbList(res.data || []);
      setIsDbListOpen(true);
    } catch {
      toast.error("មិនអាចទាញយកបញ្ជីដែលបានរក្សាទុក");
    }
  };

  const handleLoadRecord = (item: TransferApplication) => {
    const normalized = normalizeTransferApplication(item);
    setData(normalized);
    saveDraft(normalized);
    setIsDbListOpen(false);
    toast.success(`បានបើក "${item.title || "ពាក្យសុំ"}"`);
  };

  const handleDeleteRecord = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("តើអ្នកពិតជាចង់លុបពាក្យសុំនេះមែនទេ?")) return;
    try {
      await transferApplicationsApi.remove(id);
      setDbList((prev) => prev.filter((r) => r.id !== id));
      if (data.id === id) {
        setData((prev) => ({ ...prev, id: undefined }));
      }
      toast.success("បានលុបរួចរាល់");
    } catch {
      toast.error("បរាជ័យក្នុងការលុប");
    }
  };

  const handlePrint = () => {
    const coOwnershipError = getCoOwnershipValidationError(data);
    if (coOwnershipError) {
      toast.error(coOwnershipError);
      return;
    }
    printCleanDocument(
      "printable-document",
      "ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ",
    );
  };

  /* ────────────────── Step Validation ────────────────── */

  const isStep1Done = Boolean(data.parcel_and_property.parcel_number);
  const isStep2Done = Boolean(
    data.sellers[0]?.husband.full_name ||
    data.sellers[0]?.person.full_name ||
    data.sellers[0]?.legal_entity.entity_name,
  );
  const isStep3Done = Boolean(
    data.buyers[0]?.person.full_name ||
    data.buyers[0]?.husband.full_name ||
    data.buyers[0]?.legal_entity.entity_name,
  );
  const isStep4Done = Boolean(data.witnesses[0]?.full_name);

  const filteredRecords = dbList.filter((item) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    const title = (item.title || "").toLowerCase();
    const deed = (item.parcel_and_property.parcel_number || "").toLowerCase();
    const loc = (item.parcel_and_property.location || "").toLowerCase();
    return title.includes(q) || deed.includes(q) || loc.includes(q);
  });

  return (
    <div className="space-y-4">
      {/* ═════════════════════ Top Toolbar ═════════════════════ */}
      <div className="no-print sticky top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-border/70 bg-background/95 p-3 backdrop-blur-md shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <FileTextIcon className="size-5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span>
                ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ (Transfer Application)
              </span>
              {data.parcel_and_property.parcel_number && (
                <Badge variant="outline" className="text-[11px] font-mono">
                  {data.parcel_and_property.parcel_number}
                </Badge>
              )}
            </h1>
            <p className="text-[11px] text-muted-foreground">
              លំហូរការងារ ៤ ជំហាន ៖ ក្បាលដី & ទ្រព្យ, អ្នកលក់ (១-១០), អ្នកទិញ
              (១-១០) និងសាក្សី
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSample}
            className="h-8 gap-1 text-xs cursor-pointer text-muted-foreground hover:text-foreground"
            title="ផ្ទុកទិន្នន័យគំរូសាកល្បង"
          >
            <SparklesIcon className="size-3.5 text-amber-500" />
            <span className="hidden sm:inline">ទិន្នន័យគំរូ</span>
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleNew}
            className="h-8 gap-1 text-xs cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <RotateCcwIcon className="size-3.5" />
            <span className="hidden sm:inline">ថ្មី</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenList}
            className="h-8 gap-1.5 text-xs rounded-xl cursor-pointer"
          >
            <FolderOpenIcon className="size-3.5 text-blue-600" />
            <span>បញ្ជីរក្សាទុក</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleSave}
            disabled={saving}
            className="h-8 gap-1.5 text-xs rounded-xl cursor-pointer bg-primary text-primary-foreground shadow-2xs hover:bg-primary/90"
          >
            <SaveIcon className="size-3.5" />
            <span>{data.id ? "កែប្រែ" : "រក្សាទុក"}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            variant="default"
            onClick={handlePrint}
            className="h-8 gap-1.5 text-xs rounded-xl cursor-pointer bg-neutral-900 text-white hover:bg-neutral-800 dark:bg-neutral-100 dark:text-neutral-900"
          >
            <PrinterIcon className="size-3.5" />
            <span>បោះពុម្ព</span>
          </Button>
        </div>
      </div>

      {/* ═════════════════════ View Controls & Tabs ═════════════════════ */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b pb-3">
        {/* Page Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 bg-muted/40 p-1 rounded-xl border border-border/60">
          <button
            type="button"
            onClick={() => setPrintPage("all")}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              printPage === "all"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            ទំព័រទាំងអស់
          </button>
          <button
            type="button"
            onClick={() => setPrintPage(1)}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              printPage === 1
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            ទំព័រទី ១
          </button>
          <button
            type="button"
            onClick={() => setPrintPage(2)}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              printPage === 2
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            ទំព័រទី ២
          </button>
          <button
            type="button"
            onClick={() => setPrintPage("annexBuyers")}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1",
              printPage === "annexBuyers"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span>ឧបសម្ព័ន្ធអ្នកទិញ</span>
            {data.buyers.length > 1 && (
              <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                {kh(data.buyers.length)}
              </Badge>
            )}
          </button>
          <button
            type="button"
            onClick={() => setPrintPage("annexSellers")}
            className={cn(
              "px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center gap-1",
              printPage === "annexSellers"
                ? "bg-background text-foreground shadow-2xs font-semibold"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <span>ឧបសម្ព័ន្ធអ្នកលក់</span>
            {data.sellers.length > 1 && (
              <Badge variant="secondary" className="text-[10px] px-1 py-0 h-4">
                {kh(data.sellers.length)}
              </Badge>
            )}
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="hidden lg:flex items-center gap-1 text-xs text-muted-foreground">
          <span className="mr-1">ទិដ្ឋភាព ៖</span>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "split" ? "secondary" : "ghost"}
            onClick={() => setViewMode("split")}
            className="h-7 px-2.5 text-xs rounded-lg cursor-pointer"
          >
            ទន្ទឹមគ្នា (Split)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "form" ? "secondary" : "ghost"}
            onClick={() => setViewMode("form")}
            className="h-7 px-2.5 text-xs rounded-lg cursor-pointer"
          >
            ទម្រង់បញ្ចូល (Form)
          </Button>
          <Button
            type="button"
            size="sm"
            variant={viewMode === "preview" ? "secondary" : "ghost"}
            onClick={() => setViewMode("preview")}
            className="h-7 px-2.5 text-xs rounded-lg cursor-pointer"
          >
            មើលគំរូ A4 (Preview)
          </Button>
        </div>
      </div>

      {/* ═════════════════════ Main Grid ═════════════════════ */}
      <div
        className={cn(
          "grid gap-6 items-start",
          viewMode === "split"
            ? "grid-cols-1 lg:grid-cols-12"
            : viewMode === "form"
              ? "grid-cols-1 max-w-4xl mx-auto"
              : "grid-cols-1",
        )}
      >
        {/* ───────────── Left: Stepper Input Form ───────────── */}
        {viewMode !== "preview" && (
          <div
            className={cn(
              "no-print space-y-4",
              viewMode === "split" ? "lg:col-span-5 xl:col-span-5" : "w-full",
            )}
          >
            {/* Clickable Stepper (I, II, III, IV) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  step: 1 as const,
                  label: "I",
                  title: "ក្បាលដី & ទ្រព្យ",
                  isDone: isStep1Done,
                  icon: MapPinIcon,
                },
                {
                  step: 2 as const,
                  label: "II",
                  title: `អ្នកលក់ (${kh(data.sellers.length)})`,
                  isDone: isStep2Done,
                  icon: ShoppingBagIcon,
                },
                {
                  step: 3 as const,
                  label: "III",
                  title: `អ្នកទិញ (${kh(data.buyers.length)})`,
                  isDone: isStep3Done,
                  icon: UserCheckIcon,
                },
                {
                  step: 4 as const,
                  label: "IV",
                  title: "សាក្សី & ពិនិត្យ",
                  isDone: isStep4Done,
                  icon: UsersIcon,
                },
              ].map((s) => {
                const isActive = activeStep === s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    onClick={() => setActiveStep(s.step)}
                    className={cn(
                      "flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all cursor-pointer",
                      isActive
                        ? "border-primary bg-primary/5 text-foreground shadow-xs font-semibold ring-1 ring-primary/20"
                        : "border-border/70 bg-card hover:bg-muted/40 text-muted-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold",
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : s.isDone
                            ? "bg-emerald-600 text-white"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {s.isDone && !isActive ? (
                        <CheckIcon className="size-3.5" />
                      ) : (
                        s.label
                      )}
                    </span>
                    <div className="truncate">
                      <span className="block text-xs truncate">{s.title}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Stepper Content */}
            <div className="space-y-4">
              {/* ──── STEP I: PARCEL & PROPERTY ──── */}
              {activeStep === 1 && (
                <Card className="rounded-2xl border-border/80 shadow-2xs">
                  <CardHeader className="pb-3 border-b">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2">
                      <MapPinIcon className="size-4 text-primary" />
                      ជំហានទី ១ ៖ ព័ត៌មានក្បាលដី និងលក្ខណៈសម្បត្តិទ្រព្យ
                    </CardTitle>
                    <CardDescription className="text-xs">
                      បញ្ចូលលេខក្បាលដី ទីតាំង ប្រភេទទ្រព្យ ក្រឡាផ្ទៃ
                      និងព្រំប្រទល់ ៤ ទិស
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="p-4 space-y-4">
                    {/* Parcel Details */}
                    <div className="space-y-3">
                      <span className="text-xs font-semibold text-foreground block uppercase tracking-wider">
                        ព័ត៌មានក្បាលដី (Parcel Details)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="លេខក្បាលដី (Parcel Number)"
                          value={data.parcel_and_property.parcel_number}
                          onChange={(v) =>
                            updateParcelAndProperty({ parcel_number: v })
                          }
                          placeholder="ឧ. 12050605-4575"
                          required
                        />
                        <Field
                          label="កាលបរិច្ឆេទចុះបញ្ជី (dd.mm.yyyy)"
                          value={data.parcel_and_property.registration_date}
                          onChange={(v) =>
                            updateParcelAndProperty({ registration_date: v })
                          }
                          placeholder="06.11.2026"
                        />
                        <Field
                          label="ផ្លូវលេខ"
                          value={data.parcel_and_property.streetNo}
                          onChange={(v) =>
                            updateParcelAndProperty({ streetNo: v })
                          }
                          placeholder="២១៧"
                        />
                        <Field
                          label="ភូមិ"
                          value={data.parcel_and_property.village}
                          onChange={(v) =>
                            updateParcelAndProperty({ village: v })
                          }
                          placeholder="ត្រពាំងថ្លឹង១"
                        />
                        <Field
                          label="សង្កាត់/ឃុំ"
                          value={data.parcel_and_property.sangkat}
                          onChange={(v) =>
                            updateParcelAndProperty({ sangkat: v })
                          }
                          placeholder="ចោមចៅទី១"
                        />
                        <Field
                          label="ខណ្ឌ/ស្រុក"
                          value={data.parcel_and_property.khan}
                          onChange={(v) => updateParcelAndProperty({ khan: v })}
                          placeholder="ពោធិ៍សែនជ័យ"
                        />
                        <Field
                          label="រាជធានី/ខេត្ត"
                          value={data.parcel_and_property.city}
                          onChange={(v) => updateParcelAndProperty({ city: v })}
                          placeholder="រាជធានីភ្នំពេញ"
                        />
                        <Field
                          label="កាលបរិច្ឆេទពាក្យសុំ (dd.mm.yyyy)"
                          value={data.date}
                          onChange={(v) => setData((p) => ({ ...p, date: v }))}
                          placeholder="06.11.2026"
                        />
                        <Field
                          label="ទីតាំងក្បាលដីពេញលេញ (Location Auto-Composed)"
                          value={data.parcel_and_property.location}
                          onChange={(v) =>
                            updateParcelAndProperty({ location: v })
                          }
                          placeholder="ទីតាំងក្បាលដី..."
                          className="sm:col-span-2"
                        />
                      </div>
                    </div>

                    {/* Property Characteristics */}
                    <div className="space-y-3 pt-3 border-t">
                      <span className="text-xs font-semibold text-foreground block uppercase tracking-wider">
                        ព័ត៌មានទ្រព្យ (Property Characteristics)
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                        <Field
                          label="ក្រឡាផ្ទៃ / ទំហំ (Size)"
                          value={
                            data.parcel_and_property.property_characteristics
                              .size
                          }
                          onChange={(v) => updateCharacteristics({ size: v })}
                          placeholder="ឧ. 157 m²"
                          required
                        />

                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-foreground/80">
                            រូបភាពប្រើប្រាស់ដី (Land Use)
                          </Label>
                          <select
                            value={
                              data.parcel_and_property.property_characteristics
                                .land_use_type
                            }
                            onChange={(e) =>
                              updateCharacteristics({
                                land_use_type: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-xl border border-border/70 bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/20 cursor-pointer"
                          >
                            {LAND_USE_TYPES.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-foreground/80">
                            លក្ខណៈនៃការប្រើប្រាស់ (Usage Nature)
                          </Label>
                          <select
                            value={
                              data.parcel_and_property.property_characteristics
                                .usage_nature
                            }
                            onChange={(e) =>
                              updateCharacteristics({
                                usage_nature: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-xl border border-border/70 bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/20 cursor-pointer"
                          >
                            {USAGE_NATURES.map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <Label className="text-xs font-medium text-foreground/80">
                            ប្រភពនៃការកាន់កាប់ (Source)
                          </Label>
                          <select
                            value={
                              data.parcel_and_property.property_characteristics
                                .source_of_acquisition
                            }
                            onChange={(e) =>
                              updateCharacteristics({
                                source_of_acquisition: e.target.value,
                              })
                            }
                            className="h-9 w-full rounded-xl border border-border/70 bg-background px-3 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/20 cursor-pointer"
                          >
                            {POSSESSION_SOURCES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>

                        <Field
                          label="ឆ្នាំកាន់កាប់ (Acquisition Year)"
                          value={
                            data.parcel_and_property.property_characteristics
                              .acquisition_year
                          }
                          onChange={(v) =>
                            updateCharacteristics({ acquisition_year: v })
                          }
                          placeholder="2005"
                        />
                      </div>
                    </div>

                    {/* Boundaries */}
                    <div className="space-y-3 pt-3 border-t">
                      <span className="text-xs font-semibold text-foreground block uppercase tracking-wider flex items-center gap-1.5">
                        <CompassIcon className="size-3.5 text-primary" />
                        ព័ត៌មានព្រំប្រទល់ ៤ ទិស (Boundaries)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="ខាងជើង (North)"
                          value={data.parcel_and_property.boundaries.north}
                          onChange={(v) => updateBoundaries({ north: v })}
                          placeholder="ឧ. ដីឡូត៍លេខ..."
                        />
                        <Field
                          label="ខាងត្បូង (South)"
                          value={data.parcel_and_property.boundaries.south}
                          onChange={(v) => updateBoundaries({ south: v })}
                          placeholder="ឧ. ដីឡូត៍លេខ..."
                        />
                        <Field
                          label="ខាងកើត (East)"
                          value={data.parcel_and_property.boundaries.east}
                          onChange={(v) => updateBoundaries({ east: v })}
                          placeholder="ឧ. ផ្លូវលេខ..."
                        />
                        <Field
                          label="ខាងលិច (West)"
                          value={data.parcel_and_property.boundaries.west}
                          onChange={(v) => updateBoundaries({ west: v })}
                          placeholder="ឧ. ដីឡូត៍លេខ..."
                        />
                      </div>
                    </div>

                    {/* Transfer Purpose & Causes */}
                    <div className="space-y-3 pt-3 border-t">
                      <Label className="text-xs font-semibold text-foreground">
                        ក- គោលបំណងនៃការផ្ទេរ (Purpose)
                      </Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {PURPOSES.map((pur) => {
                          const isSelected = data.purpose === pur.key;
                          return (
                            <button
                              key={pur.key}
                              type="button"
                              onClick={() =>
                                setData((p) => ({ ...p, purpose: pur.key }))
                              }
                              className={cn(
                                "flex items-center gap-2 p-2.5 rounded-xl border text-xs text-left transition-all cursor-pointer",
                                isSelected
                                  ? "border-primary bg-primary/10 text-primary font-semibold shadow-2xs"
                                  : "border-border/70 hover:bg-muted/40 text-foreground/80",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex size-4 shrink-0 items-center justify-center rounded-full border text-[10px]",
                                  isSelected
                                    ? "border-primary bg-primary text-white"
                                    : "border-muted-foreground/40",
                                )}
                              >
                                {isSelected && "✓"}
                              </span>
                              <span className="leading-tight">{pur.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Co-owner fields if coWhole or coPart */}
                      {(data.purpose === "coWhole" ||
                        data.purpose === "coPart") && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-muted/40 border border-border/70 mt-2">
                          <Field
                            label="ឈ្មោះម្ចាស់កម្មសិទ្ធិអវិភាគ"
                            value={data.coOwnerName}
                            onChange={(v) =>
                              setData((p) => ({ ...p, coOwnerName: v }))
                            }
                            placeholder="ឈ្មោះម្ចាស់កម្មសិទ្ធិអវិភាគ"
                          />
                          <Field
                            label="នៃលេខ (ចំណែក)"
                            value={data.coOwnerNo}
                            onChange={(v) =>
                              setData((p) => ({ ...p, coOwnerNo: v }))
                            }
                            placeholder="ឧ. ០១"
                          />
                        </div>
                      )}
                    </div>

                    {/* Cause */}
                    <div className="space-y-2 pt-2 border-t">
                      <Label className="text-xs font-semibold text-foreground">
                        ខ- មូលហេតុផ្ទេរ (Cause of Transfer)
                      </Label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {CAUSES.map((cau) => {
                          const isSelected = data.cause === cau.key;
                          return (
                            <button
                              key={cau.key}
                              type="button"
                              onClick={() =>
                                setData((p) => ({ ...p, cause: cau.key }))
                              }
                              className={cn(
                                "flex items-center gap-1.5 p-2 rounded-xl border text-xs text-left transition-all cursor-pointer",
                                isSelected
                                  ? "border-primary bg-primary/10 text-primary font-semibold shadow-2xs"
                                  : "border-border/70 hover:bg-muted/40 text-foreground/80",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex size-3.5 shrink-0 items-center justify-center rounded-full border text-[9px]",
                                  isSelected
                                    ? "border-primary bg-primary text-white"
                                    : "border-muted-foreground/40",
                                )}
                              >
                                {isSelected && "✓"}
                              </span>
                              <span className="truncate">{cau.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {data.cause === "other" && (
                          <Field
                            label="បញ្ជាក់មូលហេតុផ្សេងៗ"
                            value={data.causeOther}
                            onChange={(v) =>
                              setData((p) => ({ ...p, causeOther: v }))
                            }
                            placeholder="បញ្ជាក់មូលហេតុ..."
                          />
                        )}
                        <Field
                          label="កាលបរិច្ឆេទនៃមូលហេតុ (dd.mm.yyyy)"
                          value={data.causeDate}
                          onChange={(v) =>
                            setData((p) => ({ ...p, causeDate: v }))
                          }
                          placeholder="06.11.2026"
                        />
                        <Field
                          label="ចំណែកកម្មសិទ្ធិអវិភាគថ្មី (ឃ)"
                          value={data.newCoOwnerShare}
                          onChange={(v) =>
                            setData((p) => ({ ...p, newCoOwnerShare: v }))
                          }
                          placeholder="ឧ. ១/២ ឬ ២០%"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* ──── STEP II: SELLERS PARTY ──── */}
              {activeStep === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                      <ShoppingBagIcon className="size-4 text-amber-600" />
                      <h3 className="text-sm font-semibold text-foreground">
                        ជំហានទី ២ ៖ ភាគីអ្នកលក់ (Seller Party)
                      </h3>
                      <Badge
                        variant="secondary"
                        className="text-xs px-2 py-0.5 rounded-full"
                      >
                        {kh(data.sellers.length)}/{kh(MAX_PARTIES)} នាក់
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addSeller}
                      disabled={data.sellers.length >= MAX_PARTIES}
                      className="h-8 rounded-xl text-xs gap-1 border-dashed border-amber-300 text-amber-800 hover:bg-amber-50 cursor-pointer"
                    >
                      <PlusIcon className="size-3.5" />
                      <span>បន្ថែមអ្នកលក់</span>
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {data.sellers.map((seller, idx) => {
                      const isOpen = Boolean(openSellerMap[idx]);
                      const displayName =
                        seller.seller_type === "LEGAL_ENTITY"
                          ? seller.legal_entity.entity_name ||
                            `ក្រុមហ៊ុនអ្នកលក់ទី ${idx + 1}`
                          : seller.has_representative &&
                              (seller.representative_person?.full_name ||
                                seller.representative_name)
                            ? `តំណាង៖ ${seller.representative_person?.full_name || seller.representative_name}`
                            : isCoOwnershipClassification(
                                  seller.property_classification,
                                )
                              ? seller.owners
                                  .slice(
                                    0,
                                    seller.property_classification ===
                                      "កម្មសិទ្ធិអវិភាគ (២នាក់)"
                                      ? 2
                                      : undefined,
                                  )
                                  .map((owner) => owner.full_name)
                                  .filter(Boolean)
                                  .join(" និង ") ||
                                `កម្មសិទ្ធិអវិភាគ ទី ${idx + 1}`
                              : isCoupleLayoutClassification(
                                    seller.property_classification,
                                  )
                                ? seller.husband.full_name ||
                                  seller.wife.full_name
                                  ? [
                                      seller.husband.full_name,
                                      seller.wife.full_name,
                                    ]
                                      .filter(Boolean)
                                      .join(" & ")
                                  : `អ្នកលក់ (${seller.property_classification || "ប្តីប្រពន្ធ"}) ទី ${idx + 1}`
                                : seller.person.full_name ||
                                  seller.husband.full_name ||
                                  `អ្នកលក់ទី ${idx + 1}`;

                      return (
                        <div
                          key={idx}
                          className="rounded-2xl border border-border/80 bg-card shadow-2xs overflow-hidden transition-all"
                        >
                          <div
                            onClick={() =>
                              setOpenSellerMap((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="flex items-center justify-between p-3.5 cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors select-none"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white shadow-2xs">
                                {idx + 1}
                              </span>
                              <span className="text-xs font-semibold text-foreground">
                                {displayName}
                              </span>
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0"
                              >
                                {seller.seller_type === "LEGAL_ENTITY"
                                  ? "នីតិបុគ្គល"
                                  : "រូបវន្តបុគ្គល"}
                              </Badge>
                              {seller.seller_type === "INDIVIDUAL" && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] px-1.5 py-0"
                                >
                                  {seller.property_classification}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {data.sellers.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => removeSeller(idx, e)}
                                  className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10 cursor-pointer"
                                  title="ដកចេញ"
                                >
                                  <Trash2Icon className="size-3.5" />
                                </Button>
                              )}
                              {isOpen ? (
                                <ChevronUpIcon className="size-4 text-muted-foreground" />
                              ) : (
                                <ChevronDownIcon className="size-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>

                          {isOpen && (
                            <div className="p-4 space-y-4 border-t border-border/60">
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 p-2 rounded-xl">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      patchSeller(idx, {
                                        seller_type: "INDIVIDUAL",
                                        ...(seller.property_classification ===
                                        LEGAL_ENTITY_CLASSIFICATION
                                          ? {
                                              property_classification:
                                                "ទ្រព្យរួមប្តីប្រពន្ធ",
                                              marital_status: "MARRIED",
                                            }
                                          : {}),
                                      })
                                    }
                                    className={cn(
                                      "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                                      seller.seller_type === "INDIVIDUAL"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground",
                                    )}
                                  >
                                    រូបវន្តបុគ្គល (Individual)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      patchSeller(idx, {
                                        seller_type: "LEGAL_ENTITY",
                                        property_classification:
                                          LEGAL_ENTITY_CLASSIFICATION,
                                        marital_status: "SINGLE",
                                      })
                                    }
                                    className={cn(
                                      "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                                      seller.seller_type === "LEGAL_ENTITY"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground",
                                    )}
                                  >
                                    នីតិបុគ្គល/ក្រុមហ៊ុន (Legal Entity)
                                  </button>
                                </div>
                              </div>

                              {seller.seller_type === "INDIVIDUAL" ? (
                                <div className="space-y-3">
                                  <PropertyTypeCombobox
                                    value={seller.property_classification}
                                    onChange={(val) => {
                                      if (val === LEGAL_ENTITY_CLASSIFICATION) {
                                        patchSeller(idx, {
                                          seller_type: "LEGAL_ENTITY",
                                          property_classification: val,
                                          marital_status: "SINGLE",
                                        });
                                        return;
                                      }
                                      patchSeller(
                                        idx,
                                        buildClassificationChangePatch(
                                          seller,
                                          val,
                                        ),
                                      );
                                    }}
                                    label="ជ្រើសរើសប្រភេទទ្រព្យ"
                                    placeholder="ជ្រើសរើស ឬស្វែងរកប្រភេទទ្រព្យ..."
                                  />

                                  <PartyClassificationOptions
                                    classification={
                                      seller.property_classification
                                    }
                                    ownerRole={seller.owner_role}
                                    hasCourtVerdict={seller.has_court_verdict}
                                    hasRepresentative={
                                      seller.has_representative
                                    }
                                    representativeName={
                                      seller.representative_name
                                    }
                                    representativePerson={
                                      seller.representative_person
                                    }
                                    owners={seller.owners}
                                    representativeIndex={
                                      seller.representativeIndex
                                    }
                                    coOwnerCandidates={listSidePeopleCandidates(
                                      data,
                                      "sellers",
                                    )}
                                    rolePreview={
                                      idx === 0
                                        ? resolvePartyRoleFormatting(
                                            data.sellers,
                                            "- បំពេញកិច្ចនូវទ្រព្យរួមជាម្ចាស់សិទ្ធិអវិភាគ",
                                          )
                                        : undefined
                                    }
                                    appData={data}
                                    onChange={(p) => patchSeller(idx, p)}
                                  />

                                  {isCoOwnershipClassification(
                                    seller.property_classification,
                                  ) ? (
                                    <CoOwnershipOwnersEditor
                                      owners={seller.owners}
                                      classification={
                                        seller.property_classification
                                      }
                                      sharesTouched={seller.sharesTouched}
                                      shareInputMode={
                                        seller.shareInputMode || "percentage"
                                      }
                                      representativeIndex={
                                        seller.representativeIndex
                                      }
                                      onChange={(
                                        owners,
                                        sharesTouched,
                                        representativeIndex,
                                        shareInputMode,
                                      ) =>
                                        patchSeller(idx, {
                                          owners,
                                          sharesTouched,
                                          ...(shareInputMode
                                            ? { shareInputMode }
                                            : {}),
                                          ...(representativeIndex !== undefined
                                            ? {
                                                representativeIndex,
                                                representative_name:
                                                  representativeIndex === null
                                                    ? ""
                                                    : owners[
                                                        representativeIndex
                                                      ]?.full_name || "",
                                                representative_person:
                                                  representativeIndex === null
                                                    ? emptyPersonData()
                                                    : owners[
                                                        representativeIndex
                                                      ] || emptyPersonData(),
                                              }
                                            : {}),
                                        })
                                      }
                                      appData={data}
                                    />
                                  ) : isCoupleLayoutClassification(
                                      seller.property_classification,
                                    ) ? (
                                    (() => {
                                      const badges = getCoupleCardBadges(
                                        seller.property_classification,
                                        seller.owner_role,
                                      );
                                      return (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                          <PersonCard
                                            title="ប្ដី (Husband)"
                                            badgeText={badges.husbandBadge}
                                            badgeColor="bg-blue-600 text-white"
                                            person={seller.husband}
                                            onChange={(p) =>
                                              patchSeller(idx, { husband: p })
                                            }
                                            appData={data}
                                          />
                                          <PersonCard
                                            title="ប្រពន្ធ (Wife)"
                                            badgeText={badges.wifeBadge}
                                            badgeColor="bg-pink-600 text-white"
                                            person={seller.wife}
                                            onChange={(p) =>
                                              patchSeller(idx, { wife: p })
                                            }
                                            appData={data}
                                            onCopyAddress={() => {
                                              if (
                                                seller.husband.current_address
                                              ) {
                                                patchSeller(idx, {
                                                  wife: {
                                                    ...seller.wife,
                                                    current_address:
                                                      seller.husband
                                                        .current_address,
                                                  },
                                                });
                                                toast.success(
                                                  "បានចម្លងអាសយដ្ឋានពីប្ដី",
                                                );
                                              } else {
                                                toast.error(
                                                  "សូមបញ្ចូលអាសយដ្ឋានប្ដីជាមុនសិន",
                                                );
                                              }
                                            }}
                                            copyAddressLabel="ចម្លងអាសយដ្ឋានពីប្ដី"
                                          />
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <div className="pt-1">
                                      <PersonCard
                                        title={`ព័ត៌មានអ្នកលក់ (${seller.property_classification})`}
                                        badgeText="ម្ចាស់កម្មសិទ្ធិទោល"
                                        badgeColor="bg-amber-600 text-white"
                                        person={
                                          isSingleOnlyClassification(
                                            seller.property_classification,
                                          ) && seller.person.full_name
                                            ? seller.person
                                            : seller.husband.full_name
                                              ? seller.husband
                                              : seller.person
                                        }
                                        onChange={(p) =>
                                          patchSeller(idx, {
                                            person: p,
                                            husband: p,
                                          })
                                        }
                                        showGenderSelect
                                        spouseLabel={getSpouseLabelForClassification(
                                          seller.property_classification,
                                        )}
                                        appData={data}
                                      />
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <LegalEntityCard
                                  entity={seller.legal_entity}
                                  onChange={(e) =>
                                    patchSeller(idx, { legal_entity: e })
                                  }
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ──── STEP III: BUYERS PARTY ──── */}
              {activeStep === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                      <UserCheckIcon className="size-4 text-blue-600" />
                      <h3 className="text-sm font-semibold text-foreground">
                        ជំហានទី ៣ ៖ ភាគីអ្នកទិញ (Buyer Party)
                      </h3>
                      <Badge
                        variant="secondary"
                        className="text-xs px-2 py-0.5 rounded-full"
                      >
                        {kh(data.buyers.length)}/{kh(MAX_PARTIES)} នាក់
                      </Badge>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={addBuyer}
                      disabled={data.buyers.length >= MAX_PARTIES}
                      className="h-8 rounded-xl text-xs gap-1 border-dashed border-blue-300 text-blue-800 hover:bg-blue-50 cursor-pointer"
                    >
                      <PlusIcon className="size-3.5" />
                      <span>បន្ថែមអ្នកទិញ</span>
                    </Button>
                  </div>

                  <div className="space-y-3">
                    {data.buyers.map((buyer, idx) => {
                      const isOpen = Boolean(openBuyerMap[idx]);
                      const displayName =
                        buyer.buyer_type === "LEGAL_ENTITY"
                          ? buyer.legal_entity.entity_name ||
                            `ក្រុមហ៊ុនអ្នកទិញទី ${idx + 1}`
                          : buyer.has_representative &&
                              (buyer.representative_person?.full_name ||
                                buyer.representative_name)
                            ? `តំណាង៖ ${buyer.representative_person?.full_name || buyer.representative_name}`
                            : isCoOwnershipClassification(
                                  buyer.property_classification,
                                )
                              ? buyer.owners
                                  .slice(
                                    0,
                                    buyer.property_classification ===
                                      "កម្មសិទ្ធិអវិភាគ (២នាក់)"
                                      ? 2
                                      : undefined,
                                  )
                                  .map((owner) => owner.full_name)
                                  .filter(Boolean)
                                  .join(" និង ") ||
                                `កម្មសិទ្ធិអវិភាគ ទី ${idx + 1}`
                              : isCoupleLayoutClassification(
                                    buyer.property_classification,
                                  )
                                ? buyer.husband.full_name ||
                                  buyer.wife.full_name
                                  ? [
                                      buyer.husband.full_name,
                                      buyer.wife.full_name,
                                    ]
                                      .filter(Boolean)
                                      .join(" & ")
                                  : `អ្នកទិញ (${buyer.property_classification || "ប្តីប្រពន្ធ"}) ទី ${idx + 1}`
                                : buyer.person.full_name ||
                                  buyer.husband.full_name ||
                                  `អ្នកទិញ (${buyer.property_classification || "ទោល"}) ទី ${idx + 1}`;

                      return (
                        <div
                          key={idx}
                          className="rounded-2xl border border-border/80 bg-card shadow-2xs overflow-hidden transition-all"
                        >
                          <div
                            onClick={() =>
                              setOpenBuyerMap((prev) => ({
                                ...prev,
                                [idx]: !prev[idx],
                              }))
                            }
                            className="flex items-center justify-between p-3.5 cursor-pointer bg-muted/30 hover:bg-muted/50 transition-colors select-none"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="flex size-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-2xs">
                                {idx + 1}
                              </span>
                              <span className="text-xs font-semibold text-foreground">
                                {displayName}
                              </span>
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0"
                              >
                                {buyer.buyer_type === "LEGAL_ENTITY"
                                  ? "នីតិបុគ្គល"
                                  : "រូបវន្តបុគ្គល"}
                              </Badge>
                              {buyer.buyer_type === "INDIVIDUAL" && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] px-1.5 py-0"
                                >
                                  {buyer.property_classification ||
                                    "ទ្រព្យរួមប្តីប្រពន្ធ"}
                                </Badge>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {data.buyers.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => removeBuyer(idx, e)}
                                  className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10 cursor-pointer"
                                  title="ដកចេញ"
                                >
                                  <Trash2Icon className="size-3.5" />
                                </Button>
                              )}
                              {isOpen ? (
                                <ChevronUpIcon className="size-4 text-muted-foreground" />
                              ) : (
                                <ChevronDownIcon className="size-4 text-muted-foreground" />
                              )}
                            </div>
                          </div>

                          {isOpen && (
                            <div className="p-4 space-y-4 border-t border-border/60">
                              <div className="flex flex-wrap items-center justify-between gap-2 bg-muted/40 p-2 rounded-xl">
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      patchBuyer(idx, {
                                        buyer_type: "INDIVIDUAL",
                                        ...(buyer.property_classification ===
                                        LEGAL_ENTITY_CLASSIFICATION
                                          ? {
                                              property_classification:
                                                "ទ្រព្យរួមប្តីប្រពន្ធ",
                                              marital_status: "MARRIED",
                                            }
                                          : {}),
                                      })
                                    }
                                    className={cn(
                                      "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                                      buyer.buyer_type === "INDIVIDUAL"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground",
                                    )}
                                  >
                                    រូបវន្តបុគ្គល (Individual)
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      patchBuyer(idx, {
                                        buyer_type: "LEGAL_ENTITY",
                                        property_classification:
                                          LEGAL_ENTITY_CLASSIFICATION,
                                        marital_status: "SINGLE",
                                      })
                                    }
                                    className={cn(
                                      "px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer",
                                      buyer.buyer_type === "LEGAL_ENTITY"
                                        ? "bg-background text-foreground shadow-2xs font-semibold"
                                        : "text-muted-foreground hover:text-foreground",
                                    )}
                                  >
                                    នីតិបុគ្គល/ក្រុមហ៊ុន (Legal Entity)
                                  </button>
                                </div>
                              </div>

                              {buyer.buyer_type === "INDIVIDUAL" ? (
                                <div className="space-y-3">
                                  <PropertyTypeCombobox
                                    value={buyer.property_classification}
                                    onChange={(val) => {
                                      if (val === LEGAL_ENTITY_CLASSIFICATION) {
                                        patchBuyer(idx, {
                                          buyer_type: "LEGAL_ENTITY",
                                          property_classification: val,
                                          marital_status: "SINGLE",
                                        });
                                        return;
                                      }
                                      patchBuyer(
                                        idx,
                                        buildClassificationChangePatch(
                                          buyer,
                                          val,
                                        ),
                                      );
                                    }}
                                    label="ជ្រើសរើសប្រភេទទ្រព្យ"
                                    placeholder="ជ្រើសរើស ឬស្វែងរកប្រភេទទ្រព្យ..."
                                  />

                                  <PartyClassificationOptions
                                    classification={
                                      buyer.property_classification
                                    }
                                    ownerRole={buyer.owner_role}
                                    hasCourtVerdict={buyer.has_court_verdict}
                                    hasRepresentative={buyer.has_representative}
                                    representativeName={
                                      buyer.representative_name
                                    }
                                    representativePerson={
                                      buyer.representative_person
                                    }
                                    owners={buyer.owners}
                                    representativeIndex={
                                      buyer.representativeIndex
                                    }
                                    coOwnerCandidates={listSidePeopleCandidates(
                                      data,
                                      "buyers",
                                    )}
                                    rolePreview={
                                      idx === 0
                                        ? resolvePartyRoleFormatting(
                                            data.buyers,
                                            "- បំពេញកិច្ចនូវទ្រព្យផ្ទាល់ខ្លួន",
                                          )
                                        : undefined
                                    }
                                    appData={data}
                                    onChange={(p) => patchBuyer(idx, p)}
                                  />

                                  {isCoOwnershipClassification(
                                    buyer.property_classification,
                                  ) ? (
                                    <CoOwnershipOwnersEditor
                                      owners={buyer.owners}
                                      classification={
                                        buyer.property_classification
                                      }
                                      sharesTouched={buyer.sharesTouched}
                                      shareInputMode={
                                        buyer.shareInputMode || "percentage"
                                      }
                                      representativeIndex={
                                        buyer.representativeIndex
                                      }
                                      onChange={(
                                        owners,
                                        sharesTouched,
                                        representativeIndex,
                                        shareInputMode,
                                      ) =>
                                        patchBuyer(idx, {
                                          owners,
                                          sharesTouched,
                                          ...(shareInputMode
                                            ? { shareInputMode }
                                            : {}),
                                          ...(representativeIndex !== undefined
                                            ? {
                                                representativeIndex,
                                                representative_name:
                                                  representativeIndex === null
                                                    ? ""
                                                    : owners[
                                                        representativeIndex
                                                      ]?.full_name || "",
                                                representative_person:
                                                  representativeIndex === null
                                                    ? emptyPersonData()
                                                    : owners[
                                                        representativeIndex
                                                      ] || emptyPersonData(),
                                              }
                                            : {}),
                                        })
                                      }
                                      appData={data}
                                    />
                                  ) : isCoupleLayoutClassification(
                                      buyer.property_classification,
                                    ) ? (
                                    (() => {
                                      const badges = getCoupleCardBadges(
                                        buyer.property_classification,
                                        buyer.owner_role,
                                      );
                                      return (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                                          <PersonCard
                                            title="ប្ដី (Husband)"
                                            badgeText={badges.husbandBadge}
                                            badgeColor="bg-blue-600 text-white"
                                            person={buyer.husband}
                                            onChange={(p) =>
                                              patchBuyer(idx, { husband: p })
                                            }
                                            appData={data}
                                          />
                                          <PersonCard
                                            title="ប្រពន្ធ (Wife)"
                                            badgeText={badges.wifeBadge}
                                            badgeColor="bg-pink-600 text-white"
                                            person={buyer.wife}
                                            onChange={(p) =>
                                              patchBuyer(idx, { wife: p })
                                            }
                                            appData={data}
                                            onCopyAddress={() => {
                                              if (
                                                buyer.husband.current_address
                                              ) {
                                                patchBuyer(idx, {
                                                  wife: {
                                                    ...buyer.wife,
                                                    current_address:
                                                      buyer.husband
                                                        .current_address,
                                                  },
                                                });
                                                toast.success(
                                                  "បានចម្លងអាសយដ្ឋានពីប្ដី",
                                                );
                                              } else {
                                                toast.error(
                                                  "សូមបញ្ចូលអាសយដ្ឋានប្ដីជាមុនសិន",
                                                );
                                              }
                                            }}
                                            copyAddressLabel="ចម្លងអាសយដ្ឋានពីប្ដី"
                                          />
                                        </div>
                                      );
                                    })()
                                  ) : (
                                    <div className="pt-1">
                                      <PersonCard
                                        title={`ព័ត៌មានអ្នកទិញ (${buyer.property_classification})`}
                                        badgeText="ម្ចាស់កម្មសិទ្ធិទោល"
                                        badgeColor="bg-blue-600 text-white"
                                        person={
                                          isSingleOnlyClassification(
                                            buyer.property_classification,
                                          ) && buyer.person.full_name
                                            ? buyer.person
                                            : buyer.husband.full_name
                                              ? buyer.husband
                                              : buyer.person
                                        }
                                        onChange={(p) =>
                                          patchBuyer(idx, {
                                            person: p,
                                            husband: p,
                                          })
                                        }
                                        showGenderSelect
                                        spouseLabel={getSpouseLabelForClassification(
                                          buyer.property_classification,
                                        )}
                                        appData={data}
                                      />
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <LegalEntityCard
                                  entity={buyer.legal_entity}
                                  onChange={(e) =>
                                    patchBuyer(idx, { legal_entity: e })
                                  }
                                />
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ──── STEP IV: WITNESSES & SUMMARY ──── */}
              {activeStep === 4 && (
                <div className="space-y-4">
                  <Card className="rounded-2xl border-border/80 shadow-2xs">
                    <CardHeader className="pb-3 border-b">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <UsersIcon className="size-4 text-purple-600" />
                            ជំហានទី ៤ ៖ សាក្សីចំនួន ២ នាក់ (Witnesses)
                          </CardTitle>
                          <CardDescription className="text-xs">
                            បានអានសេចក្តីនៃលិខិតនេះឱ្យគូភាគីស្តាប់ចំពោះមុខ
                          </CardDescription>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={copyWitnessAddress}
                          className="h-7 text-xs text-primary hover:bg-primary/10 gap-1 cursor-pointer"
                        >
                          <CopyIcon className="size-3" />
                          <span>ចម្លងអាសយដ្ឋានសាក្សីទី១ ទៅសាក្សីទី២</span>
                        </Button>
                      </div>
                    </CardHeader>

                    <CardContent className="p-4 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Witness 1 */}
                        <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3">
                          <div className="flex items-center gap-2 border-b pb-1.5">
                            <span className="flex size-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                              ១
                            </span>
                            <span className="text-xs font-semibold text-foreground">
                              សាក្សីទី ១ (Witness 1)
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] ml-auto"
                            >
                              សាក្សី
                            </Badge>
                          </div>

                          <Field
                            label="ឈ្មោះពេញ (Full Name) *"
                            value={data.witnesses[0]?.full_name}
                            onChange={(v) => patchWitness(0, { full_name: v })}
                            placeholder="ឧ. ឡឺក សុជា"
                            required
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <Field
                              label="លេខអត្តសញ្ញាណប័ណ្ណ"
                              value={data.witnesses[0]?.id_card_number}
                              onChange={(v) =>
                                patchWitness(0, { id_card_number: v })
                              }
                              placeholder="090 203 564 (01)"
                            />
                            <Field
                              label="ថ្ងៃខែឆ្នាំកំណើត / អាយុ"
                              value={data.witnesses[0]?.dob_or_age}
                              onChange={(v) =>
                                patchWitness(0, { dob_or_age: v })
                              }
                              placeholder="12.05.1988"
                            />
                          </div>

                          <Field
                            label="ទីលំនៅ / អាសយដ្ឋានបច្ចុប្បន្ន"
                            value={data.witnesses[0]?.residence_address}
                            onChange={(v) =>
                              patchWitness(0, { residence_address: v })
                            }
                            placeholder="១ឃុំ ចក្រី ស្រុក រមាសហែក ខេត្ត ស្វាយរៀង"
                          />
                        </div>

                        {/* Witness 2 */}
                        <div className="rounded-xl border border-border/70 bg-card p-3.5 space-y-3">
                          <div className="flex items-center gap-2 border-b pb-1.5">
                            <span className="flex size-5 items-center justify-center rounded-full bg-purple-600 text-[10px] font-bold text-white">
                              ២
                            </span>
                            <span className="text-xs font-semibold text-foreground">
                              សាក្សីទី ២ (Witness 2)
                            </span>
                            <Badge
                              variant="outline"
                              className="text-[10px] ml-auto"
                            >
                              សាក្សី
                            </Badge>
                          </div>

                          <Field
                            label="ឈ្មោះពេញ (Full Name) *"
                            value={data.witnesses[1]?.full_name}
                            onChange={(v) => patchWitness(1, { full_name: v })}
                            placeholder="ឧ. ទន់ សុភាព"
                            required
                          />

                          <div className="grid grid-cols-2 gap-2">
                            <Field
                              label="លេខអត្តសញ្ញាណប័ណ្ណ"
                              value={data.witnesses[1]?.id_card_number}
                              onChange={(v) =>
                                patchWitness(1, { id_card_number: v })
                              }
                              placeholder="090 455 823 (02)"
                            />
                            <Field
                              label="ថ្ងៃខែឆ្នាំកំណើត / អាយុ"
                              value={data.witnesses[1]?.dob_or_age}
                              onChange={(v) =>
                                patchWitness(1, { dob_or_age: v })
                              }
                              placeholder="12.05.1988"
                            />
                          </div>

                          <Field
                            label="ទីលំនៅ / អាសយដ្ឋានបច្ចុប្បន្ន"
                            value={data.witnesses[1]?.residence_address}
                            onChange={(v) =>
                              patchWitness(1, { residence_address: v })
                            }
                            placeholder="ភូមិព្រែកតាគង់ សង្កាត់ចាក់អង្រែលើ ខណ្ឌមានជ័យ រាជធានីភ្នំពេញ"
                          />
                        </div>
                      </div>

                      {/* Attachments */}
                      <div className="pt-2 border-t space-y-1.5">
                        <Label className="text-xs font-semibold text-foreground">
                          ឯកសារភ្ជាប់ (Attachments)
                        </Label>
                        <Input
                          value={data.attachments}
                          onChange={(e) =>
                            setData((p) => ({
                              ...p,
                              attachments: e.target.value,
                            }))
                          }
                          placeholder="ឧ. វិញ្ញាបនប័ត្រសម្គាល់ម្ចាស់អចលនវត្ថុ, អត្តសញ្ញាណប័ណ្ណ, សៀវភៅគ្រួសារ..."
                          className="h-9 rounded-xl text-xs"
                        />
                      </div>
                    </CardContent>
                  </Card>

                  {/* Summary Review Card */}
                  <Card className="rounded-2xl border-border/80 bg-muted/20 shadow-2xs">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs font-semibold text-foreground flex items-center gap-2">
                        <LayersIcon className="size-4 text-emerald-600" />
                        សង្ខេបព័ត៌មានពាក្យសុំផ្ទេរកម្មសិទ្ធិ
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-2 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-card p-3 rounded-xl border">
                        <div>
                          <span className="text-muted-foreground block text-[11px]">
                            លេខក្បាលដី ៖
                          </span>
                          <span className="font-semibold text-foreground font-mono">
                            {data.parcel_and_property.parcel_number || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">
                            ប្រភេទទ្រព្យ ៖
                          </span>
                          <span className="font-semibold text-foreground">
                            {
                              data.parcel_and_property.property_characteristics
                                .property_type
                            }
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">
                            ក្រឡាផ្ទៃ ៖
                          </span>
                          <span className="font-semibold text-foreground">
                            {data.parcel_and_property.property_characteristics
                              .size || "—"}
                          </span>
                        </div>
                        <div>
                          <span className="text-muted-foreground block text-[11px]">
                            ភាគី ៖
                          </span>
                          <span className="font-semibold text-foreground">
                            អ្នកលក់ {kh(data.sellers.length)} នាក់ | អ្នកទិញ{" "}
                            {kh(data.buyers.length)} នាក់
                          </span>
                        </div>
                      </div>

                      {data.parcel_and_property.location && (
                        <p className="text-[11px] text-muted-foreground">
                          ទីតាំង ៖{" "}
                          <span className="text-foreground">
                            {data.parcel_and_property.location}
                          </span>
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Stepper Navigation Footer */}
            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setActiveStep((prev) =>
                    prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : prev,
                  )
                }
                disabled={activeStep === 1}
                className="h-9 rounded-xl text-xs gap-1 cursor-pointer"
              >
                <ChevronLeftIcon className="size-3.5" />
                <span>ថយក្រោយ</span>
              </Button>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  ជំហាន {kh(activeStep)}/៤
                </span>
                {activeStep < 4 ? (
                  <Button
                    type="button"
                    variant="default"
                    size="sm"
                    onClick={() =>
                      setActiveStep((prev) =>
                        prev < 4 ? ((prev + 1) as 1 | 2 | 3 | 4) : prev,
                      )
                    }
                    className="h-9 rounded-xl text-xs gap-1 cursor-pointer"
                  >
                    <span>បន្ទាប់</span>
                    <ChevronRightIcon className="size-3.5" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSave}
                    className="h-9 rounded-xl text-xs gap-1 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90"
                  >
                    <CheckCircle2Icon className="size-4" />
                    <span>រក្សាទុកទាំងអស់</span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ───────────── Right: Live A4 Print Preview ───────────── */}
        {viewMode !== "form" && (
          <div
            className={cn(
              "print:block print:w-full space-y-4",
              viewMode === "split"
                ? "lg:col-span-7 xl:col-span-7"
                : "w-full max-w-4xl mx-auto",
            )}
          >
            <div className="no-print flex items-center justify-between border-b pb-2 px-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs rounded-full">
                  A4 Print Preview
                </Badge>
                <span className="text-xs text-muted-foreground">
                  ទំព័រផ្លូវការ និងឧបសម្ព័ន្ធ (៦ ជួរឈរ)
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handlePrint}
                className="h-7 text-xs gap-1 cursor-pointer"
              >
                <PrinterIcon className="size-3.5" />
                <span>បោះពុម្ព</span>
              </Button>
            </div>

            <div className="overflow-x-auto pb-6">
              <div className="min-w-[794px] mx-auto">
                <TransferApplicationPrint data={data} pageFilter={printPage} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ═════════════════════ Clean Saved Records Dialog ═════════════════════ */}
      <Dialog open={isDbListOpen} onOpenChange={setIsDbListOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6 rounded-2xl">
          <DialogHeader className="pb-3 border-b">
            <DialogTitle className="flex items-center gap-2 text-base font-semibold text-foreground">
              <FolderOpenIcon className="size-5 text-blue-600" />
              <span>
                បញ្ជីពាក្យសុំផ្ទេរកម្មសិទ្ធិដែលបានរក្សាទុក ({kh(dbList.length)})
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              ស្វែងរក បើកមើល ឬលុបពាក្យសុំដែលបានរក្សាទុកក្នុងប្រព័ន្ធ
            </DialogDescription>
          </DialogHeader>

          {/* Search bar */}
          <div className="relative mt-3">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="ស្វែងរកតាមលេខក្បាលដី, ទីតាំង..."
              className="h-9 pl-9 pr-8 text-xs rounded-xl bg-muted/40"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <XIcon className="size-3.5" />
              </button>
            )}
          </div>

          {/* Records List */}
          <div className="mt-3 flex-1 overflow-y-auto space-y-2.5 pr-1 min-h-[260px] max-h-[460px]">
            {filteredRecords.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground space-y-2">
                <FolderOpenIcon className="size-8 mx-auto opacity-40 text-muted-foreground" />
                <p>ពុំមានពាក្យសុំដែលត្រូវគ្នានឹងការស្វែងរកឡើយ</p>
                <Button
                  variant="link"
                  size="sm"
                  onClick={handleSample}
                  className="text-xs text-primary cursor-pointer"
                >
                  ផ្ទុកទិន្នន័យគំរូសាកល្បង
                </Button>
              </div>
            ) : (
              filteredRecords.map((item) => {
                const sName =
                  item.sellers[0]?.husband.full_name ||
                  item.sellers[0]?.person.full_name ||
                  item.sellers[0]?.legal_entity.entity_name ||
                  "—";
                const bName =
                  item.buyers[0]?.husband.full_name ||
                  item.buyers[0]?.person.full_name ||
                  item.buyers[0]?.legal_entity.entity_name ||
                  "—";
                const dateStr = item.updatedAt || item.createdAt || "";

                return (
                  <div
                    key={item.id}
                    onClick={() => handleLoadRecord(item)}
                    className="flex items-center justify-between rounded-xl border border-border/70 bg-card p-3 text-xs hover:border-primary/50 hover:bg-muted/40 cursor-pointer transition-all shadow-2xs"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground text-sm">
                          {item.title || "ពាក្យសុំផ្ទេរកម្មសិទ្ធិ"}
                        </span>
                        {item.parcel_and_property.parcel_number && (
                          <Badge
                            variant="outline"
                            className="text-[10px] rounded-full"
                          >
                            ក្បាលដី: {item.parcel_and_property.parcel_number}
                          </Badge>
                        )}
                      </div>

                      <p className="text-[11px] text-muted-foreground">
                        អ្នកលក់ ៖ <strong>{sName}</strong> (
                        {kh(item.sellers.length)} នាក់) | អ្នកទិញ ៖{" "}
                        <strong>{bName}</strong> ({kh(item.buyers.length)} នាក់)
                      </p>

                      <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                        {item.parcel_and_property.location && (
                          <span className="truncate max-w-[280px]">
                            {item.parcel_and_property.location}
                          </span>
                        )}
                        {dateStr && (
                          <span>
                            • {new Date(dateStr).toLocaleString("km-KH")}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadRecord(item);
                        }}
                        className="h-7 rounded-lg text-xs cursor-pointer"
                      >
                        បើក
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) =>
                          item.id && handleDeleteRecord(item.id, e)
                        }
                        className="h-7 w-7 p-0 text-destructive hover:bg-destructive/10 cursor-pointer"
                        title="លុប"
                      >
                        <Trash2Icon className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
