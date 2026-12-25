"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import {
  RefreshCw,
  Search,
  Sparkles,
  Sprout,
  UserPlus,
  Users,
} from "lucide-react";
import {
  sections,
  Item,
} from "@/components/land-parcel-data-collection-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  landParcelDataCollectionsApi,
  LandParcelDataCollectionRecord,
} from "@/lib/api";
import { findPersonByIdCard } from "@/lib/person-id-lookup";
import {
  PERSON_RULES,
  PROPERTY_TYPES,
  SLOT_GENDER,
} from "@/lib/co-ownership-types";
import type { PersonSlot, PropertyType } from "@/lib/co-ownership-types";
import { PersonData } from "@/lib/transfer-application-types";

type StepGroup = "parcel" | "ownership" | "rights" | "officers";
type FieldValue = string | string[];
type FieldValues = Record<string, FieldValue>;
type PersonRole = "OWNER" | "SPOUSE" | "CO_OWNER";
type CollectionPerson = PersonData & {
  id: string;
  role: PersonRole;
  idType: string;
  latinName: string;
  share: string;
};
type Neighbor = { direction: string; parcelNumber: string; name: string };
type CollectionData = {
  parcel: FieldValues;
  ownership: FieldValues;
  rights: FieldValues;
  officers: FieldValues;
  owners: CollectionPerson[];
  neighbors: Neighbor[];
};

const steps = [
  { title: "ក. អត្តសញ្ញាណនៃក្បាលដី", short: "អត្តសញ្ញាណក្បាលដី" },
  { title: "ខ. អត្តសញ្ញាណនៃម្ចាស់អចលនវត្ថុ", short: "ប្រភេទទ្រព្យ" },
  { title: "ប្តី/ប្រពន្ធ និងម្ចាស់រួម", short: "ម្ចាស់" },
  { title: "សិទ្ធិលើអចលនវត្ថុ", short: "សិទ្ធិ" },
  { title: "អ្នកជិតខាង និងព្រំប្រទល់", short: "ព្រំប្រទល់" },
  { title: "ពិនិត្យ និងរក្សាទុក", short: "ពិនិត្យ" },
];

const neighborDirections = [
  { direction: "North", label: "ខាងជើង" },
  { direction: "East", label: "ខាងកើត" },
  { direction: "South", label: "ខាងត្បូង" },
  { direction: "West", label: "ខាងលិច" },
];

const personSchema = z.object({
  id_card_number: z.string().trim().min(1, "សូមបំពេញលេខអត្តសញ្ញាណបណ្ណ"),
  full_name: z.string().trim().min(1, "សូមបំពេញឈ្មោះជាភាសាខ្មែរ"),
  gender: z.string().optional(),
});

function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function emptyPerson(
  role: PersonRole = "OWNER",
  idNumber = "",
): CollectionPerson {
  return {
    id: makeId(),
    role,
    idType: "national-id",
    latinName: "",
    share: "",
    full_name: "",
    id_card_number: idNumber,
    dob: "",
    nationality: "",
    gender: "",
    marital_status: "",
    pob: "",
    father_name: "",
    mother_name: "",
    current_address: "",
    spouse_name: "",
  };
}

function emptyCollectionData(): CollectionData {
  return {
    parcel: {},
    ownership: {},
    rights: {},
    officers: {},
    owners: [],
    neighbors: neighborDirections.map(({ direction }) => ({
      direction,
      parcelNumber: "",
      name: "",
    })),
  };
}

const FRONTEND_MOCK_DATA: CollectionData = {
  parcel: {
    parcelNumber: "12050401-0324",
    code0: "12",
    code1: "04",
    code2: "01",
    code3: "082",
    code4: "0007",
    mapSheet: "១២",
    area: "156",
    province: "រាជធានីភ្នំពេញ",
    district: "ខណ្ឌច្បារអំពៅ",
    commune: "សង្កាត់ច្បារអំពៅទី១",
    village: "ភូមិអូរឫស្សី",
    group: "ក្រុម ៥",
    street: "៦៣",
    lot: "១១២",
    landName: "ដីលំនៅដ្ឋាន",
    method: "ឧបករណ៍វាស់វែង DGPS/GNSS",
    landType: "មិនសាងសង់",
    landUse: ["លំនៅឋាន"],
    ownership: "ឯកជន",
  },
  ownership: { assetType: "ទ្រព្យរួមប្ដីប្រពន្ធ" },
  rights: {
    acquired: ["ទិញ"],
    acquiredDate: "2021-06-15",
    acquiredRef: "កិច្ចសន្យាទិញលេខ ០២១/២០២១",
    titleStatus: "មានប័ណ្ណ",
    titleNo: "PL-2021-000184",
  },
  officers: { officer: "សោម វិសាល", officerDate: "2026-12-25" },
  owners: [
    {
      id: "mock-husband",
      role: "OWNER",
      idType: "national-id",
      latinName: "SOK Dara",
      share: "",
      full_name: "សុក ដារ៉ា",
      id_card_number: "012345678",
      dob: "1985-04-12",
      nationality: "ខ្មែរ",
      gender: "MALE",
      marital_status: "រៀបការ",
      pob: "ខេត្តកណ្តាល",
      father_name: "សុក ម៉ាលី",
      mother_name: "យឹម ស្រី",
      current_address: "ភូមិអូរឫស្សី សង្កាត់ច្បារអំពៅទី១",
      spouse_name: "លី សុផា",
    },
    {
      id: "mock-wife",
      role: "SPOUSE",
      idType: "national-id",
      latinName: "LY Sophea",
      share: "",
      full_name: "លី សុផា",
      id_card_number: "098765432",
      dob: "1988-09-23",
      nationality: "ខ្មែរ",
      gender: "FEMALE",
      marital_status: "រៀបការ",
      pob: "រាជធានីភ្នំពេញ",
      father_name: "លី វណ្ណា",
      mother_name: "ជា ស្រីមុំ",
      current_address: "ភូមិអូរឫស្សី សង្កាត់ច្បារអំពៅទី១",
      spouse_name: "សុក ដារ៉ា",
    },
  ],
  neighbors: [
    { direction: "North", parcelNumber: "111", name: "Chan Vichea" },
    { direction: "East", parcelNumber: "113", name: "Ly Sovan" },
    { direction: "South", parcelNumber: "109", name: "Kim Raksmey" },
    { direction: "West", parcelNumber: "115", name: "អ៊ុក វិសាន" },
  ],
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readCollectionData(value: unknown): CollectionData {
  const defaults = emptyCollectionData();
  if (!isObject(value)) return defaults;
  return {
    parcel: isObject(value.parcel) ? (value.parcel as FieldValues) : {},
    ownership: isObject(value.ownership)
      ? (value.ownership as FieldValues)
      : {},
    rights: isObject(value.rights) ? (value.rights as FieldValues) : {},
    officers: isObject(value.officers) ? (value.officers as FieldValues) : {},
    owners: Array.isArray(value.owners)
      ? (value.owners as CollectionPerson[])
      : [],
    neighbors: Array.isArray(value.neighbors)
      ? (value.neighbors as Neighbor[])
      : defaults.neighbors,
  };
}

function getSectionItems(
  sectionId: string,
  excludedKinds: Item["kind"][] = [],
) {
  return (
    sections
      .find((section) => section.id === sectionId)
      ?.items.filter((item) => !excludedKinds.includes(item.kind)) ?? []
  );
}

function getSelectedPropertyType(values: FieldValues): PropertyType | "" {
  const selected = values.assetType;
  return typeof selected === "string"
    ? PROPERTY_TYPES.find((type) => type === selected) || ""
    : "";
}

function primarySlot(type: PropertyType | ""): PersonSlot | undefined {
  if (!type) return undefined;
  const rule = PERSON_RULES[type];
  return rule ? (rule.owner ?? rule.slots[0]) : undefined;
}

function spouseSlot(type: PropertyType | ""): PersonSlot | undefined {
  if (!type) return undefined;
  const rule = PERSON_RULES[type];
  const primary = primarySlot(type);
  return rule && primary
    ? rule.slots.find((slot) => slot !== primary)
    : undefined;
}

function slotGender(slot: PersonSlot | undefined) {
  if (!slot) return "";
  const gender = SLOT_GENDER[slot];
  return gender === "ប្រុស" ? "MALE" : gender === "ស្រី" ? "FEMALE" : "";
}

function parcelNumber(fields: FieldValues) {
  const lot = typeof fields.lot === "string" ? fields.lot.trim() : "";
  if (lot) return lot;
  const simpleParcelNumber =
    typeof fields.parcelNumber === "string" ? fields.parcelNumber.trim() : "";
  if (simpleParcelNumber) return simpleParcelNumber;
  return ["code0", "code1", "code2", "code3", "code4"]
    .map((key) => (typeof fields[key] === "string" ? fields[key] : ""))
    .filter(Boolean)
    .join("-");
}

function SectionFields({
  items,
  group,
  values,
  onChange,
}: {
  items: Item[];
  group: StepGroup;
  values: FieldValues;
  onChange: (group: StepGroup, name: string, value: FieldValue) => void;
}) {
  return (
    <div
      className={
        group === "parcel"
          ? "grid gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3"
          : "grid gap-4 md:grid-cols-2"
      }
    >
      {items.map((item, index) => {
        if (item.kind === "heading") {
          return (
            <h3
              key={`${item.label}-${index}`}
              className={
                group === "parcel"
                  ? "mt-3 border-b pb-2 text-base font-semibold md:col-span-2 xl:col-span-3"
                  : "mt-2 border-b pb-2 text-base font-semibold md:col-span-2"
              }
            >
              {item.label}
            </h3>
          );
        }
        if (item.kind === "text") {
          if (group === "parcel" && item.name === "mapSheet") return null;
          const value =
            typeof values[item.name] === "string"
              ? (values[item.name] as string)
              : "";
          return (
            <div key={item.name} className="space-y-1.5">
              <Label
                htmlFor={`${group}-${item.name}`}
                className="text-[13px] font-semibold text-slate-700"
              >
                {item.label}
              </Label>
              <Input
                id={`${group}-${item.name}`}
                type={item.type ?? "text"}
                value={value}
                onChange={(event) =>
                  onChange(group, item.name, event.target.value)
                }
                className="h-12 rounded-xl border-slate-200 bg-white px-4 text-[15px] shadow-sm shadow-slate-100/60 outline-none transition focus-visible:border-emerald-500 focus-visible:ring-4 focus-visible:ring-emerald-100"
              />
            </div>
          );
        }
        if (item.kind === "check") {
          const selected = values[item.name];
          const valuesList = Array.isArray(selected)
            ? selected
            : selected
              ? [selected]
              : [];
          if (item.name === "assetType" && !item.multi) {
            const selectedValue = typeof selected === "string" ? selected : "";
            return (
              <div key={item.name} className="space-y-1.5 md:col-span-2">
                <Label htmlFor={`${group}-${item.name}`}>{item.label}</Label>
                <select
                  id={`${group}-${item.name}`}
                  value={selectedValue}
                  onChange={(event) =>
                    onChange(group, item.name, event.target.value)
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm shadow-sm shadow-slate-100/60 outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                >
                  <option value="">ជ្រើសរើសប្រភេទទ្រព្យ</option>
                  {item.options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            );
          }
          return (
            <fieldset
              key={item.name}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/40 p-4 md:col-span-2"
            >
              {item.label && (
                <legend className="px-1 text-sm font-semibold text-slate-800">
                  {item.label}
                </legend>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                {item.options.map((option) => {
                  const checked = valuesList.includes(option);
                  return (
                    <label
                      key={option}
                      className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm transition hover:border-emerald-300"
                    >
                      <input
                        type={item.multi ? "checkbox" : "radio"}
                        name={`${group}-${item.name}`}
                        checked={checked}
                        onChange={(event) => {
                          if (item.multi) {
                            onChange(
                              group,
                              item.name,
                              event.target.checked
                                ? [...valuesList, option]
                                : valuesList.filter(
                                    (value) => value !== option,
                                  ),
                            );
                          } else {
                            onChange(group, item.name, option);
                          }
                        }}
                        className="mt-1"
                      />
                      <span>{option}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          );
        }
        if (item.kind === "code") {
          const simpleParcelNumber =
            typeof values.parcelNumber === "string"
              ? values.parcelNumber
              : ["code0", "code1", "code2", "code3", "code4"]
                  .map((key) =>
                    typeof values[key] === "string" ? values[key] : "",
                  )
                  .filter(Boolean)
                  .join("-");
          const mapSheet =
            typeof values.mapSheet === "string" ? values.mapSheet : "";
          const area = typeof values.area === "string" ? values.area : "";
          return (
            <div
              key="parcel-code"
              className={
                group === "parcel"
                  ? "grid gap-x-5 gap-y-4 sm:grid-cols-3 md:col-span-2 xl:col-span-3"
                  : "grid gap-3 sm:grid-cols-5 md:col-span-2"
              }
            >
              {group === "parcel" ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="parcel-number">* លេខក្បាលដី</Label>
                    <Input
                      id="parcel-number"
                      value={simpleParcelNumber}
                      onChange={(event) =>
                        onChange(group, "parcelNumber", event.target.value)
                      }
                      className="h-12 rounded-xl border-slate-200 bg-white px-4 text-[15px] shadow-sm shadow-slate-100/60 outline-none transition focus-visible:border-emerald-500 focus-visible:ring-4 focus-visible:ring-emerald-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="parcel-map-sheet">សន្លឹកផែនទី</Label>
                    <Input
                      id="parcel-map-sheet"
                      value={mapSheet}
                      onChange={(event) =>
                        onChange(group, "mapSheet", event.target.value)
                      }
                      className="h-11 rounded-full border-slate-200 bg-white px-4 shadow-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="parcel-area">ផ្ទៃដី (២)</Label>
                    <Input
                      id="parcel-area"
                      value={area}
                      onChange={(event) =>
                        onChange(group, "area", event.target.value)
                      }
                      className="h-11 rounded-full border-slate-200 bg-white px-4 shadow-none"
                    />
                  </div>
                </>
              ) : (
                ["code0", "code1", "code2", "code3", "code4"].map(
                  (name, partIndex) => (
                    <div key={name} className="space-y-1.5">
                      <Label htmlFor={`${group}-${name}`}>
                        ផ្នែកទី {partIndex + 1}
                      </Label>
                      <Input
                        id={`${group}-${name}`}
                        value={
                          typeof values[name] === "string" ? values[name] : ""
                        }
                        onChange={(event) =>
                          onChange(group, name, event.target.value)
                        }
                        className="h-11 rounded-full border-slate-200 bg-white px-4 shadow-none"
                      />
                    </div>
                  ),
                )
              )}
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

export function LandParcelDataCollectionForm() {
  const [activeStep, setActiveStep] = useState(0);
  const [data, setData] = useState<CollectionData>(FRONTEND_MOCK_DATA);
  const [records, setRecords] = useState<LandParcelDataCollectionRecord[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [idQuery, setIdQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [personOpen, setPersonOpen] = useState(false);
  const [personDraft, setPersonDraft] =
    useState<CollectionPerson>(emptyPerson());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [reviewConfirmed, setReviewConfirmed] = useState(false);

  useEffect(() => {
    landParcelDataCollectionsApi
      .list({ page: 1, limit: 8 })
      .then((response) => setRecords(response.data))
      .catch(() => setMessage("មិនអាចទាញយកបញ្ជីឯកសារថ្មីៗបានទេ។"));
  }, []);

  const propertyType = getSelectedPropertyType(data.ownership);
  const slots = useMemo(
    () => (propertyType ? (PERSON_RULES[propertyType]?.slots ?? []) : []),
    [propertyType],
  );
  const primary = primarySlot(propertyType);
  const spouse = spouseSlot(propertyType);

  function changeField(group: StepGroup, name: string, value: FieldValue) {
    setData((current) => ({
      ...current,
      [group]: { ...current[group], [name]: value },
    }));
  }

  function changePropertyType(value: string) {
    const nextType = PROPERTY_TYPES.find((type) => type === value) || "";
    setData((current) => ({
      ...current,
      ownership: { ...current.ownership, assetType: nextType },
    }));
  }

  function openPerson(
    role: PersonRole,
    slot: PersonSlot,
    existing?: CollectionPerson,
  ) {
    setEditingId(existing?.id ?? null);
    const gender = slotGender(slot);
    setPersonDraft(
      existing ? { ...existing } : { ...emptyPerson(role, idQuery), gender },
    );
    setFormErrors({});
    setPersonOpen(true);
  }

  async function searchPerson() {
    const query = idQuery.trim();
    if (!query) return setMessage("សូមបញ្ចូលលេខអត្តសញ្ញាណប័ណ្ណជាមុនសិន។");
    setSearching(true);
    setMessage("");
    try {
      const found = await findPersonByIdCard(query);
      setPersonDraft((draft) => ({
        ...draft,
        ...(found ?? {}),
        id_card_number: query,
        role: "OWNER",
      }));
      setEditingId(null);
      setPersonOpen(true);
    } catch {
      setMessage("ការស្វែងរកមិនបានសម្រេច។ អ្នកអាចបញ្ចូលព័ត៌មានដោយដៃ។");
    } finally {
      setSearching(false);
    }
  }

  function savePerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = personSchema.safeParse(personDraft);
    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? "");
        errors[key] = issue.message;
      });
      setFormErrors(errors);
      return;
    }
    const duplicate = data.owners.some(
      (person) =>
        person.id !== editingId &&
        person.id_card_number.trim().toLowerCase() ===
          personDraft.id_card_number.trim().toLowerCase(),
    );
    if (duplicate) {
      setFormErrors({ id_card_number: "បុគ្គលនេះត្រូវបានជ្រើសរើសរួចហើយ" });
      return;
    }
    setData((current) => {
      const without = current.owners.filter(
        (person) => person.id !== editingId && person.role !== personDraft.role,
      );
      return {
        ...current,
        owners: [...without, { ...personDraft, ...result.data }],
      };
    });
    setPersonOpen(false);
    setMessage("បានបញ្ចូលព័ត៌មានបុគ្គលរួចរាល់។");
  }

  async function saveRecord(status: "DRAFT" | "SAVED") {
    if (status === "SAVED" && !reviewConfirmed) {
      setMessage("សូមបញ្ជាក់ថាបានពិនិត្យព័ត៌មានទាំងអស់រួចរាល់។");
      return;
    }
    setSaving(true);
    try {
      const payload = { parcelNumber: parcelNumber(data.parcel), data, status };
      const record = currentId
        ? await landParcelDataCollectionsApi.update(currentId, payload)
        : await landParcelDataCollectionsApi.create(payload);
      setCurrentId(record.id);
      setRecords((current) =>
        [record, ...current.filter((entry) => entry.id !== record.id)].slice(
          0,
          8,
        ),
      );
      setMessage(
        status === "SAVED"
          ? "បានពិនិត្យ និងរក្សាទុកឯកសាររួចរាល់។"
          : "បានរក្សាទុកជាសេចក្តីព្រាង។",
      );
    } catch {
      setMessage("រក្សាទុកមិនបានសម្រេចទេ។");
    } finally {
      setSaving(false);
    }
  }

  function loadRecord(record: LandParcelDataCollectionRecord) {
    setCurrentId(record.id);
    setData(readCollectionData(record.data));
    setActiveStep(0);
    setReviewConfirmed(false);
  }

  function loadMockData() {
    setData(FRONTEND_MOCK_DATA);
    setCurrentId(null);
    setActiveStep(0);
    setReviewConfirmed(false);
    setMessage("");
    toast.success("បានផ្ទុកទិន្នន័យគំរូសាកល្បង");
  }

  function ownerCard(slot: PersonSlot) {
    const role: PersonRole = slot === primary ? "OWNER" : "SPOUSE";
    const person = data.owners.find((entry) => entry.role === role);
    return (
      <Card key={slot} className="rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-base">
            <span>{slot}</span>
            {slot === primary && (
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
                ម្ចាស់ទ្រព្យ
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {person ? (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{person.full_name}</p>
                <p className="text-sm text-muted-foreground">
                  {person.id_card_number}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => openPerson(role, slot, person)}
              >
                កែព័ត៌មាន
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <Input
                value={idQuery}
                onChange={(event) => setIdQuery(event.target.value)}
                placeholder="លេខអត្តសញ្ញាណប័ណ្ណ"
                className="h-11 rounded-xl"
              />
              <Button
                type="button"
                onClick={searchPerson}
                disabled={searching}
                className="h-11 rounded-xl"
              >
                <Search className="mr-2 size-4" />
                ស្វែងរក
              </Button>
              <Button
                type="button"
                variant="outline"
                className="sm:col-span-2 h-11 rounded-xl"
                onClick={() => openPerson(role, slot)}
              >
                <UserPlus className="mr-2 size-4" />
                បង្កើតរូបវន្តបុគ្គលថ្មី
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <section className="mx-auto max-w-7xl space-y-5">
      <header className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">
              បញ្ជីប្រមាណធនបណ្ដោះអាសន្ន
            </p>
            <h1 className="mt-1 flex items-center gap-2 text-xl font-semibold">
              <Sprout className="size-5 text-emerald-600" />
              ប្រមូលទិន្នន័យក្បាលដី និងម្ចាស់អចលនវត្ថុ
            </h1>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="shrink-0 rounded-full"
              onClick={() => {
                setData(emptyCollectionData());
                setCurrentId(null);
                setActiveStep(0);
                setMessage("");
              }}
            >
              <RefreshCw className="mr-2 size-4" />
              ចុះបញ្ជីថ្មី
            </Button>
            <Button
              type="button"
              variant="outline"
              className="shrink-0 rounded-full"
              onClick={loadMockData}
              title="បានផ្ទុកទិន្នន័យគំរូសាកល្បង"
            >
              <Sparkles className="mr-2 size-4 text-amber-500" />
              ទិន្នន័យគំរូ
            </Button>
          </div>
        </div>
      </header>

      {records.length > 0 && (
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base">ឯកសារថ្មីៗ</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 md:grid-cols-2">
            {records.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => loadRecord(record)}
                className="flex items-center justify-between rounded-xl border p-3 text-left hover:bg-muted/50"
              >
                <span className="font-medium">
                  {record.parcelNumber || "មិនទាន់មានលេខក្បាលដី"}
                </span>
                <span className="rounded-full bg-muted px-2 py-1 text-xs">
                  {record.status === "SAVED" ? "បានរក្សាទុក" : "សេចក្តីព្រាង"}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_230px]">
        <nav className="h-fit rounded-2xl border border-slate-200 bg-white p-2 shadow-sm lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1">
          {steps.map((step, index) => (
            <button
              key={step.title}
              type="button"
              onClick={() => setActiveStep(index)}
              className={`mb-1 w-full rounded-xl px-3 py-3 text-left text-[13px] transition ${activeStep === index ? "bg-emerald-600 font-semibold text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"}`}
            >
              <span className="mr-2">{index + 1}.</span>
              {step.short}
            </button>
          ))}
        </nav>

        <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-start-1 lg:row-start-1">
          <CardHeader className="border-b border-slate-100 px-5 py-5 sm:px-7">
            <CardTitle className="text-lg text-slate-900">
              {steps[activeStep].title}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 px-5 py-6 sm:px-7">
            {activeStep === 0 && (
              <SectionFields
                items={getSectionItems("parcel", ["neighbors", "owners"])}
                group="parcel"
                values={data.parcel}
                onChange={changeField}
              />
            )}
            {activeStep === 1 && (
              <div className="space-y-5">
                <SectionFields
                  items={getSectionItems("owner").filter(
                    (item) =>
                      item.kind === "check" && item.name === "assetType",
                  )}
                  group="ownership"
                  values={data.ownership}
                  onChange={(group, name, value) =>
                    name === "assetType" && typeof value === "string"
                      ? changePropertyType(value)
                      : changeField(group, name, value)
                  }
                />
                {slots.length > 0 && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="font-semibold">២. រូបវន្តបុគ្គល</h3>
                      <p className="text-xs text-muted-foreground">
                        {slots.length === 2
                          ? "ត្រូវការ ២នាក់: ប្ដី និង ប្រពន្ធ"
                          : "ត្រូវការ ១នាក់"}
                      </p>
                    </div>
                    {slots.map(ownerCard)}
                  </div>
                )}
              </div>
            )}
            {activeStep === 2 && (
              <div className="space-y-4">
                {spouse && ownerCard(spouse)}
                {slots.length === 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      openPerson(
                        "CO_OWNER",
                        primary ?? ("ម្ចាស់" as PersonSlot),
                      )
                    }
                  >
                    <Users className="mr-2 size-4" />
                    បញ្ចូលម្ចាស់រួម
                  </Button>
                )}
              </div>
            )}
            {activeStep === 3 && (
              <SectionFields
                items={getSectionItems("rights")}
                group="rights"
                values={data.rights}
                onChange={changeField}
              />
            )}
            {activeStep === 4 && (
              <div className="space-y-3">
                {data.neighbors.map((neighbor, index) => (
                  <div
                    key={neighbor.direction}
                    className="grid gap-3 rounded-xl border p-3 sm:grid-cols-3"
                  >
                    <p className="font-medium">
                      {
                        neighborDirections.find(
                          (entry) => entry.direction === neighbor.direction,
                        )?.label
                      }
                    </p>
                    <Input
                      placeholder="លេខក្បាលដី"
                      value={neighbor.parcelNumber}
                      onChange={(event) =>
                        setData((current) => ({
                          ...current,
                          neighbors: current.neighbors.map(
                            (entry, entryIndex) =>
                              entryIndex === index
                                ? { ...entry, parcelNumber: event.target.value }
                                : entry,
                          ),
                        }))
                      }
                    />
                    <Input
                      placeholder="ឈ្មោះម្ចាស់"
                      value={neighbor.name}
                      onChange={(event) =>
                        setData((current) => ({
                          ...current,
                          neighbors: current.neighbors.map(
                            (entry, entryIndex) =>
                              entryIndex === index
                                ? { ...entry, name: event.target.value }
                                : entry,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>
            )}
            {activeStep === 5 && (
              <div className="space-y-4">
                <SectionFields
                  items={getSectionItems("officers")}
                  group="officers"
                  values={data.officers}
                  onChange={changeField}
                />
                <label className="flex items-start gap-2 rounded-xl border p-4">
                  <input
                    type="checkbox"
                    checked={reviewConfirmed}
                    onChange={(event) =>
                      setReviewConfirmed(event.target.checked)
                    }
                  />
                  <span>បានពិនិត្យព័ត៌មានទាំងអស់រួចរាល់។</span>
                </label>
              </div>
            )}
            {message && (
              <p role="status" className="rounded-xl bg-muted p-3 text-sm">
                {message}
              </p>
            )}
            <div className="flex items-center justify-between border-t pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={activeStep === 0}
                onClick={() => setActiveStep((step) => step - 1)}
              >
                ថយក្រោយ
              </Button>
              {activeStep < 5 ? (
                <Button
                  type="button"
                  onClick={() => setActiveStep((step) => step + 1)}
                >
                  បន្ទាប់
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={saving}
                    onClick={() => saveRecord("DRAFT")}
                  >
                    រក្សាទុកសេចក្តីព្រាង
                  </Button>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={() => saveRecord("SAVED")}
                  >
                    រក្សាទុក និងបញ្ចប់
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={personOpen} onOpenChange={setPersonOpen}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>
              បញ្ចូលព័ត៌មានអត្តសញ្ញាណ –{" "}
              {personDraft.role === "OWNER"
                ? (primary ?? "ម្ចាស់")
                : personDraft.role === "SPOUSE"
                  ? (spouse ?? "ប្រពន្ធ")
                  : "ម្ចាស់រួម"}
            </DialogTitle>
            <DialogDescription>
              បំពេញព័ត៌មានបុគ្គល ហើយបញ្ជូនទៅសុពលភាពមុនរក្សាទុក។
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={savePerson}
            className="grid gap-4 overflow-y-auto pr-1 md:grid-cols-3"
          >
            <div className="space-y-1.5">
              <Label htmlFor="person-id-type">ប្រភេទបុគ្គល</Label>
              <Input id="person-id-type" value="រូបវន្តបុគ្គល" disabled />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="person-id-number">លេខអត្តសញ្ញាណបណ្ណ *</Label>
              <Input
                id="person-id-number"
                value={personDraft.id_card_number}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    id_card_number: event.target.value,
                  }))
                }
              />
              {formErrors.id_card_number && (
                <p className="text-xs text-destructive">
                  {formErrors.id_card_number}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-name">ឈ្មោះជាភាសាខ្មែរ *</Label>
              <Input
                id="person-name"
                value={personDraft.full_name}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    full_name: event.target.value,
                  }))
                }
              />
              {formErrors.full_name && (
                <p className="text-xs text-destructive">
                  {formErrors.full_name}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-latin-name">ឈ្មោះជាអក្សរឡាតាំង</Label>
              <Input
                id="person-latin-name"
                value={personDraft.latinName}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    latinName: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-dob">ថ្ងៃខែឆ្នាំកំណើត</Label>
              <Input
                id="person-dob"
                type="date"
                value={personDraft.dob}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    dob: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-gender">ភេទ *</Label>
              <select
                id="person-gender"
                value={personDraft.gender}
                disabled={
                  Boolean(
                    slotGender(primary) && personDraft.role === "OWNER",
                  ) ||
                  Boolean(slotGender(spouse) && personDraft.role === "SPOUSE")
                }
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    gender: event.target.value,
                  }))
                }
                className="h-9 w-full rounded-xl border px-3"
              >
                <option value="">ជ្រើសរើសភេទ</option>
                <option value="MALE">ប្រុស</option>
                <option value="FEMALE">ស្រី</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-nationality">សញ្ជាតិ</Label>
              <Input
                id="person-nationality"
                value={personDraft.nationality}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    nationality: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-father">ឈ្មោះឪពុក</Label>
              <Input
                id="person-father"
                value={personDraft.father_name}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    father_name: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="person-mother">ឈ្មោះម្តាយ</Label>
              <Input
                id="person-mother"
                value={personDraft.mother_name}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    mother_name: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="person-address">អាសយដ្ឋានបច្ចុប្បន្ន</Label>
              <Input
                id="person-address"
                value={personDraft.current_address}
                onChange={(event) =>
                  setPersonDraft((person) => ({
                    ...person,
                    current_address: event.target.value,
                  }))
                }
              />
            </div>
            {personDraft.role === "CO_OWNER" && (
              <div className="space-y-1.5">
                <Label htmlFor="person-share">ចំណែកកម្មសិទ្ធិ</Label>
                <Input
                  id="person-share"
                  value={personDraft.share}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      share: event.target.value,
                    }))
                  }
                />
              </div>
            )}
            <DialogFooter className="md:col-span-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setPersonOpen(false)}
              >
                បោះបង់
              </Button>
              <Button type="submit">បន្ថែមបុគ្គល</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
