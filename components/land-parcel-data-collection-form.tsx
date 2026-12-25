"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  sections,
  Item,
} from "@/components/land-parcel-data-collection-sections";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { findPersonByIdCard } from "@/lib/person-id-lookup";
import {
  landParcelDataCollectionsApi,
  LandParcelDataCollectionRecord,
} from "@/lib/api";
import { PersonData } from "@/lib/transfer-application-types";
import { PERSON_RULES, PROPERTY_TYPES } from "@/lib/co-ownership-types";
import type { PersonSlot, PropertyType } from "@/lib/co-ownership-types";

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

const stepTitles = [
  "ព័ត៌មានក្បាលដី",
  "ស្វែងរកម្ចាស់តាមអត្តសញ្ញាណប័ណ្ណ",
  "ប្តី/ប្រពន្ធ និងម្ចាស់រួម",
  "សិទ្ធិ និងប័ណ្ណកម្មសិទ្ធិ",
  "អ្នកជិតខាង និងព្រំប្រទល់",
  "ពិនិត្យដោយមន្ត្រី និងរក្សាទុក",
];

const neighborDirections = [
  { direction: "North", label: "ខាងជើង" },
  { direction: "East", label: "ខាងកើត" },
  { direction: "South", label: "ខាងត្បូង" },
  { direction: "West", label: "ខាងលិច" },
];

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function emptyPerson(role: PersonRole, idNumber = ""): CollectionPerson {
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

function getPrimarySlot(propertyType: PropertyType | ""): PersonSlot | undefined {
  if (!propertyType) return undefined;
  const rule = PERSON_RULES[propertyType];
  return rule.owner ?? rule.slots[0];
}

function getSpouseSlot(propertyType: PropertyType | ""): PersonSlot | undefined {
  if (!propertyType) return undefined;
  const primarySlot = getPrimarySlot(propertyType);
  return primarySlot
    ? PERSON_RULES[propertyType].slots.find((slot) => slot !== primarySlot)
    : undefined;
}

function getPersonRoleSlot(
  propertyType: PropertyType | "",
  role: PersonRole,
): PersonSlot | undefined {
  if (role === "OWNER") return getPrimarySlot(propertyType);
  if (role === "SPOUSE") return getSpouseSlot(propertyType);
  return undefined;
}

function getSlotGender(slot: PersonSlot | undefined): string | undefined {
  if (slot === "ប្ដី") return "MALE";
  if (slot === "ប្រពន្ធ") return "FEMALE";
  return undefined;
}

function withSlotGender(
  person: CollectionPerson,
  slot: PersonSlot | undefined,
): CollectionPerson {
  const gender = getSlotGender(slot);
  return gender ? { ...person, gender } : person;
}

function personForPropertySlot(
  owners: CollectionPerson[],
  propertyType: PropertyType,
  slot: PersonSlot,
): CollectionPerson | undefined {
  const primarySlot = getPrimarySlot(propertyType);
  const role: PersonRole = slot === primarySlot ? "OWNER" : "SPOUSE";
  const person = owners.find((owner) => owner.role === role);
  return person ? withSlotGender(person, slot) : undefined;
}

function personIsFilled(person: CollectionPerson): boolean {
  return [
    person.full_name,
    person.id_card_number,
    person.dob,
    person.nationality,
    person.pob,
    person.father_name,
    person.mother_name,
    person.current_address,
    person.spouse_name,
    person.latinName,
    person.share,
  ].some((value) => (value?.trim().length ?? 0) > 0);
}

function personIsComplete(person?: CollectionPerson): boolean {
  return Boolean(person?.full_name.trim() && person.id_card_number.trim());
}

function getRoleLabel(
  role: PersonRole,
  propertyType: PropertyType | "" = "",
) {
  const slot = getPersonRoleSlot(propertyType, role);
  if (slot) return slot;
  if (role === "OWNER") return "ម្ចាស់ដើម";
  if (role === "SPOUSE") return "ប្តី/ប្រពន្ធ";
  return "ម្ចាស់រួម";
}

function getParcelNumber(fields: FieldValues) {
  const lot = typeof fields.lot === "string" ? fields.lot.trim() : "";
  if (lot) return lot;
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
  const codeParts = [
    { label: "ផ្នែកទី ១", size: 2 },
    { label: "ផ្នែកទី ២", size: 2 },
    { label: "ផ្នែកទី ៣", size: 2 },
    { label: "ផ្នែកទី ៤", size: 2 },
    { label: "ផ្នែកទី ៥", size: 4 },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item, index) => {
        if (item.kind === "heading") {
          return (
            <h3
              key={group + "-heading-" + index}
              className="mt-2 text-sm font-bold md:col-span-2"
            >
              {item.label}
            </h3>
          );
        }
        if (item.kind === "text") {
          return (
            <div key={group + "-" + item.name} className="space-y-1.5">
              <Label htmlFor={group + "-" + item.name}>{item.label}</Label>
              <Input
                id={group + "-" + item.name}
                type={item.type ?? "text"}
                value={
                  typeof values[item.name] === "string"
                    ? (values[item.name] as string)
                    : ""
                }
                onChange={(event) =>
                  onChange(group, item.name, event.target.value)
                }
              />
            </div>
          );
        }
        if (item.kind === "check") {
          const selected = values[item.name];
          const selectedValues = Array.isArray(selected)
            ? selected
            : selected
              ? [selected]
              : [];
          if (item.name === "assetType" && !item.multi) {
            const selectedValue = typeof selected === "string" ? selected : "";
            return (
              <div
                key={group + "-" + item.name}
                className="space-y-1.5 md:col-span-2"
              >
                <Label htmlFor={group + "-" + item.name}>{item.label}</Label>
                <select
                  id={group + "-" + item.name}
                  required
                  value={selectedValue}
                  onChange={(event) =>
                    onChange(group, item.name, event.target.value)
                  }
                  className="h-10 w-full rounded-full border border-border bg-background px-3 text-sm outline-none focus:border-primary"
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
              key={group + "-" + item.name}
              className="space-y-2 rounded-2xl border border-border/70 p-3 md:col-span-2"
            >
              {item.label && (
                <legend className="px-1 text-sm font-semibold">
                  {item.label}
                </legend>
              )}
              <div className="grid gap-2 sm:grid-cols-2">
                {item.options.map((option, optionIndex) => {
                  const checked = selectedValues.includes(option);
                  return (
                    <label
                      key={item.name + "-" + optionIndex}
                      className="flex items-start gap-2 text-sm"
                    >
                      <input
                        type={item.multi ? "checkbox" : "radio"}
                        name={group + "-" + item.name}
                        checked={checked}
                        onChange={(event) => {
                          if (item.multi) {
                            const next = event.target.checked
                              ? [...selectedValues, option]
                              : selectedValues.filter(
                                  (value) => value !== option,
                                );
                            onChange(group, item.name, next);
                          } else {
                            onChange(group, item.name, option);
                          }
                        }}
                        className="mt-1 size-4 shrink-0 accent-primary"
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
          return (
            <div
              key={group + "-parcel-code"}
              className="grid gap-3 sm:grid-cols-5 md:col-span-2"
            >
              {codeParts.map((part, partIndex) => {
                const key = "code" + partIndex;
                return (
                  <div key={key} className="space-y-1.5">
                    <Label htmlFor={key}>{part.label}</Label>
                    <Input
                      id={key}
                      inputMode="numeric"
                      maxLength={part.size}
                      value={
                        typeof values[key] === "string"
                          ? (values[key] as string)
                          : ""
                      }
                      onChange={(event) =>
                        onChange(group, key, event.target.value)
                      }
                    />
                  </div>
                );
              })}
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
  const [data, setData] = useState<CollectionData>(emptyCollectionData);
  const [records, setRecords] = useState<LandParcelDataCollectionRecord[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [idQuery, setIdQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [personDialogOpen, setPersonDialogOpen] = useState(false);
  const [personDraft, setPersonDraft] = useState<CollectionPerson>(
    emptyPerson("OWNER"),
  );
  const [editingPersonId, setEditingPersonId] = useState<string | null>(null);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [showPersonErrors, setShowPersonErrors] = useState(false);

  useEffect(() => {
    let active = true;
    landParcelDataCollectionsApi
      .list({ page: 1, limit: 8 })
      .then((response) => {
        if (active) setRecords(response.data);
      })
      .catch(() => {
        if (active) setMessage("មិនអាចទាញយកបញ្ជីឯកសារថ្មីៗបានទេ។");
      });
    return () => {
      active = false;
    };
  }, []);

  const propertyType = getSelectedPropertyType(data.ownership);
  const propertyRule = propertyType ? PERSON_RULES[propertyType] : undefined;
  const personSlots = propertyRule?.slots ?? [];
  const primarySlot = getPrimarySlot(propertyType);
  const spouseSlot = getSpouseSlot(propertyType);
  const flowStepTitles = stepTitles.map((title, index) =>
    index !== 2
      ? title
      : spouseSlot
        ? title
        : personSlots.length
          ? "ព័ត៌មានម្ចាស់"
          : "ម្ចាស់រួម",
  );
  const personDraftGender = getSlotGender(
    getPersonRoleSlot(propertyType, personDraft.role),
  );

  function changePropertyType(value: string) {
    const nextType = PROPERTY_TYPES.find((type) => type === value) || "";
    if (nextType === propertyType) return;

    const oldSlots = propertyType ? PERSON_RULES[propertyType].slots : [];
    const nextSlots = nextType ? PERSON_RULES[nextType].slots : [];
    const removedPeople: CollectionPerson[] = [];

    if (oldSlots.length && nextSlots.length && propertyType) {
      for (const slot of oldSlots) {
        if (nextSlots.some((nextSlot) => nextSlot === slot)) continue;
        const person = personForPropertySlot(data.owners, propertyType, slot);
        if (person && personIsFilled(person)) removedPeople.push(person);
      }
    } else if (!oldSlots.length && nextSlots.length) {
      removedPeople.push(
        ...data.owners.filter(
          (person) =>
            (person.role === "OWNER" || person.role === "SPOUSE") &&
            personIsFilled(person),
        ),
      );
    } else if (oldSlots.length && !nextSlots.length && propertyType) {
      const oldSpouseSlot = getSpouseSlot(propertyType);
      const spouse = oldSpouseSlot
        ? personForPropertySlot(data.owners, propertyType, oldSpouseSlot)
        : undefined;
      if (spouse && personIsFilled(spouse)) removedPeople.push(spouse);
    } else if (!oldSlots.length && !nextSlots.length && nextType) {
      removedPeople.push(
        ...data.owners.filter(
          (person) => person.role === "SPOUSE" && personIsFilled(person),
        ),
      );
    }

    if (nextSlots.length) {
      const removedIds = new Set(removedPeople.map((person) => person.id));
      for (const person of data.owners) {
        if (
          person.role === "CO_OWNER" &&
          personIsFilled(person) &&
          !removedIds.has(person.id)
        ) {
          removedPeople.push(person);
        }
      }
    }

    if (removedPeople.length) {
      const names = removedPeople
        .map(
          (person) =>
            person.full_name.trim() ||
            person.id_card_number.trim() ||
            getRoleLabel(person.role, propertyType),
        )
        .join(" និង ");
      if (
        !window.confirm(
          "ការប្តូរប្រភេទទ្រព្យនឹងលុបព័ត៌មាន " +
            names +
            "។ តើអ្នកចង់បន្តទេ?",
        )
      ) {
        return;
      }
    }

    let nextOwners = data.owners;
    if (nextSlots.length && nextType) {
      const nextPrimarySlot = getPrimarySlot(nextType);
      if (!nextPrimarySlot) return;
      const preservedPrimary =
        propertyType && oldSlots.some((slot) => slot === nextPrimarySlot)
          ? personForPropertySlot(data.owners, propertyType, nextPrimarySlot)
          : undefined;
      const primary = withSlotGender(
        {
          ...(preservedPrimary ?? emptyPerson("OWNER")),
          role: "OWNER",
        },
        nextPrimarySlot,
      );
      const nextSpouseSlot = getSpouseSlot(nextType);
      const preservedSpouse =
        propertyType &&
        nextSpouseSlot &&
        oldSlots.some((slot) => slot === nextSpouseSlot)
          ? personForPropertySlot(data.owners, propertyType, nextSpouseSlot)
          : undefined;
      const spouse = nextSpouseSlot
        ? withSlotGender(
            {
              ...(preservedSpouse ?? emptyPerson("SPOUSE")),
              role: "SPOUSE",
            },
            nextSpouseSlot,
          )
        : undefined;
      nextOwners = [primary, ...(spouse ? [spouse] : [])];
    } else if (oldSlots.length) {
      const owner = data.owners.find((person) => person.role === "OWNER");
      const coOwners = data.owners.filter((person) => person.role === "CO_OWNER");
      nextOwners = owner ? [owner, ...coOwners] : coOwners;
    } else if (nextType) {
      nextOwners = data.owners.filter((person) => person.role !== "SPOUSE");
    }

    setShowPersonErrors(false);
    setMessage("");
    setData((current) => ({
      ...current,
      ownership: { ...current.ownership, assetType: nextType },
      owners: nextOwners,
    }));
  }

  function changeField(group: StepGroup, name: string, value: FieldValue) {
    if (group === "ownership" && name === "assetType" && typeof value === "string") {
      changePropertyType(value);
      return;
    }
    setData((current) => ({
      ...current,
      [group]: { ...current[group], [name]: value },
    }));
  }

  function beginPersonEntry(
    role: PersonRole,
    idNumber = "",
    existing?: CollectionPerson,
  ) {
    setEditingPersonId(existing?.id ?? null);
    const draft = existing ? { ...existing } : emptyPerson(role, idNumber);
    setPersonDraft(withSlotGender(draft, getPersonRoleSlot(propertyType, role)));
    setPersonDialogOpen(true);
  }

  async function searchPerson() {
    const query = idQuery.trim();
    if (!query) {
      setMessage("សូមបញ្ចូលលេខអត្តសញ្ញាណប័ណ្ណជាមុនសិន។");
      return;
    }
    setSearching(true);
    setMessage("");
    try {
      const found = await findPersonByIdCard(query);
      const ownerSlot = getPersonRoleSlot(propertyType, "OWNER");
      const draft = withSlotGender(
        emptyPerson("OWNER", query),
        ownerSlot,
      );
      if (found) {
        setPersonDraft(
          withSlotGender(
            {
              ...draft,
              ...found,
              role: "OWNER",
              idType: "national-id",
              latinName: "",
              share: "",
            },
            ownerSlot,
          ),
        );
        setMessage("រកឃើញទិន្នន័យ។ សូមពិនិត្យ និងបំពេញព័ត៌មានដែលខ្វះ។");
      } else {
        setPersonDraft(draft);
        setMessage("មិនឃើញទិន្នន័យទេ។ សូមបញ្ចូលព័ត៌មានម្ចាស់ថ្មី។");
      }
      setEditingPersonId(null);
      setPersonDialogOpen(true);
    } catch {
      setMessage("ការស្វែងរកមិនបានសម្រេច។ អ្នកអាចបញ្ចូលម្ចាស់ថ្មីដោយដៃ។");
    } finally {
      setSearching(false);
    }
  }

  function savePerson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = personDraft.full_name.trim();
    const idNumber = personDraft.id_card_number.trim();
    if (!name || !idNumber) {
      setMessage("សូមបំពេញឈ្មោះ និងលេខអត្តសញ្ញាណប័ណ្ណ។");
      return;
    }
    const duplicate = data.owners.some(
      (person) =>
        person.id !== editingPersonId &&
        person.id_card_number.trim().toLowerCase() === idNumber.toLowerCase(),
    );
    if (duplicate) {
      setMessage("លេខអត្តសញ្ញាណប័ណ្ណនេះបានបញ្ចូលរួចហើយ។");
      return;
    }
    const savedPerson = withSlotGender(
      {
        ...personDraft,
        id: editingPersonId ?? personDraft.id,
        full_name: name,
        id_card_number: idNumber,
      },
      getPersonRoleSlot(propertyType, personDraft.role),
    );
    setData((current) => {
      const withoutRole = current.owners.filter((person) => {
        if (person.id === editingPersonId) return false;
        if (savedPerson.role === "OWNER" && person.role === "OWNER")
          return false;
        if (savedPerson.role === "SPOUSE" && person.role === "SPOUSE")
          return false;
        return true;
      });
      return { ...current, owners: [...withoutRole, savedPerson] };
    });
    setPersonDialogOpen(false);
    setMessage("បានបញ្ចូលព័ត៌មានបុគ្គលរួចរាល់។");
  }

  function loadRecord(record: LandParcelDataCollectionRecord) {
    setCurrentId(record.id);
    setData(readCollectionData(record.data));
    setActiveStep(0);
    setReviewConfirmed(false);
    setMessage("បានបើកឯកសារដែលមានស្រាប់។");
  }

  function startNewRecord() {
    setCurrentId(null);
    setData(emptyCollectionData());
    setActiveStep(0);
    setReviewConfirmed(false);
    setMessage("");
  }

  async function saveRecord(status: "DRAFT" | "SAVED") {
    const missingSlot = propertyType
      ? personSlots.find(
          (slot) =>
            !personIsComplete(
              personForPropertySlot(data.owners, propertyType, slot),
            ),
        )
      : undefined;
    if (status === "SAVED" && missingSlot) {
      setShowPersonErrors(true);
      setActiveStep(missingSlot === primarySlot ? 1 : 2);
      setMessage("សូមបំពេញព័ត៌មាន និងលេខឯកសារសម្គាល់សម្រាប់បុគ្គលដែលត្រូវការ។");
      return;
    }
    if (status === "SAVED" && !reviewConfirmed) {
      setMessage("សូមបញ្ជាក់ថាបានពិនិត្យព័ត៌មានទាំងអស់រួចរាល់។");
      return;
    }
    if (
      status === "SAVED" &&
      !data.owners.some((person) => person.role === "OWNER")
    ) {
      setMessage("សូមបញ្ចូលម្ចាស់ដើមមុនរក្សាទុក។");
      setActiveStep(1);
      return;
    }
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        parcelNumber: getParcelNumber(data.parcel),
        data,
        status,
      };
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
      setMessage(
        "រក្សាទុកមិនបានសម្រេចទេ។ សូមពិនិត្យការតភ្ជាប់ និងសិទ្ធិប្រើប្រាស់។",
      );
    } finally {
      setSaving(false);
    }
  }

  const primaryOwner = data.owners.find((person) => person.role === "OWNER");
  const spousePerson = data.owners.find((person) => person.role === "SPOUSE");
  const coOwners = data.owners.filter((person) => person.role === "CO_OWNER");
  const statusLabel = (status: string) =>
    status === "SAVED" ? "បានរក្សាទុក" : "សេចក្តីព្រាង";

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            លំហូរការងារចុះបញ្ជីក្បាលដី
          </p>
          <h1 className="mt-1 text-2xl font-bold">
            ប្រមូលទិន្នន័យក្បាលដី និងម្ចាស់កម្មសិទ្ធិ
          </h1>
        </div>
        <Button type="button" variant="outline" onClick={startNewRecord}>
          ចាប់ផ្តើមឯកសារថ្មី
        </Button>
      </header>

      <div
        className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6"
        aria-label="ជំហានការងារ"
      >
        {flowStepTitles.map((title, index) => (
          <button
            key={title}
            type="button"
            onClick={() => index <= activeStep && setActiveStep(index)}
            disabled={index > activeStep}
            className={
              "rounded-2xl border p-3 text-left text-sm transition " +
              (index === activeStep
                ? "border-primary bg-primary/5 text-primary"
                : index < activeStep
                  ? "border-primary/30 bg-background"
                  : "border-border/60 bg-muted/30 text-muted-foreground")
            }
          >
            <span className="mb-1 block text-xs">ជំហាន {index + 1}</span>
            <span className="font-semibold">{title}</span>
          </button>
        ))}
      </div>

      {records.length > 0 && (
        <Card className="rounded-3xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">ឯកសារថ្មីៗ</CardTitle>
            <CardDescription>
              បន្តសេចក្តីព្រាង ឬបើកកំណត់ត្រាដែលបានរក្សាទុក
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 md:grid-cols-2">
            {records.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => loadRecord(record)}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 px-4 py-3 text-left hover:bg-muted/50"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {record.parcelNumber || "មិនទាន់មានលេខក្បាលដី"}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {record.updatedAt
                      ? new Date(record.updatedAt).toLocaleString()
                      : ""}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-muted px-3 py-1 text-xs">
                  {statusLabel(record.status)}
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>{flowStepTitles[activeStep]}</CardTitle>
          <CardDescription>
            {activeStep === 0 && "បញ្ចូលលេខកូដវាស់វែង ទីតាំង និងលក្ខណៈក្បាលដី។"}
            {activeStep === 1 &&
              "ស្វែងរកម្ចាស់ដែលមានក្នុងប្រព័ន្ធ ឬបញ្ចូលម្ចាស់ថ្មីដោយលេខអត្តសញ្ញាណប័ណ្ណ។"}
            {activeStep === 2 &&
              (spouseSlot
                ? "ភ្ជាប់ព័ត៌មានប្តី/ប្រពន្ធ និងម្ចាស់រួមទៅនឹងក្បាលដីនេះ។"
                : personSlots.length
                  ? "ពិនិត្យព័ត៌មានម្ចាស់តាមប្រភេទទ្រព្យដែលបានជ្រើសរើស។"
                  : "បញ្ចូលម្ចាស់រួមបន្ថែម ប្រសិនបើមាន។")}
            {activeStep === 3 &&
              "កត់ត្រាប្រភពសិទ្ធិ ស្ថានភាព និងព័ត៌មានប័ណ្ណកម្មសិទ្ធិ។"}
            {activeStep === 4 && "កត់ត្រាក្បាលដី និងឈ្មោះអ្នកជិតខាងតាមទិស។"}
            {activeStep === 5 &&
              "ពិនិត្យសេចក្តីសង្ខេប បំពេញព័ត៌មានមន្ត្រី ហើយបញ្ជាក់មុនរក្សាទុក។"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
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
                  (item) => item.kind === "check" && item.name === "assetType",
                )}
                group="ownership"
                values={data.ownership}
                onChange={changeField}
              />
              <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto] md:items-end">
                <div className="space-y-1.5">
                  <Label htmlFor="owner-id-search">លេខអត្តសញ្ញាណប័ណ្ណ</Label>
                  <Input
                    id="owner-id-search"
                    value={idQuery}
                    placeholder="បញ្ចូលលេខអត្តសញ្ញាណប័ណ្ណ"
                    onChange={(event) => setIdQuery(event.target.value)}
                  />
                </div>
                <Button
                  type="button"
                  disabled={searching || !propertyType}
                  onClick={searchPerson}
                >
                  {searching ? "កំពុងស្វែងរក..." : "ស្វែងរក"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={!propertyType}
                  onClick={() => beginPersonEntry("OWNER", idQuery.trim())}
                >
                  បញ្ចូលម្ចាស់ថ្មី
                </Button>
              </div>
              {primarySlot ? (
                <Card className="rounded-2xl border border-border/70 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{primarySlot}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3">
                    {primaryOwner ? (
                      <div>
                        <p className="font-semibold">
                          {primaryOwner.full_name || "មិនទាន់បញ្ចូលព័ត៌មាន"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {primaryOwner.id_card_number}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        មិនទាន់បានបញ្ចូល{primarySlot}។
                      </p>
                    )}
                    <Button
                      type="button"
                      variant={personIsComplete(primaryOwner) ? "outline" : "default"}
                      onClick={() => beginPersonEntry("OWNER", "", primaryOwner)}
                    >
                      {personIsComplete(primaryOwner) ? "កែព័ត៌មាន" : "បញ្ចូល" + primarySlot}
                    </Button>
                    {showPersonErrors && !personIsComplete(primaryOwner) && (
                      <p role="alert" className="w-full text-sm font-medium text-destructive">
                        សូមបំពេញឈ្មោះ និងលេខឯកសារសម្គាល់សម្រាប់{primarySlot}។
                      </p>
                    )}
                  </CardContent>
                </Card>
              ) : primaryOwner ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {getRoleLabel("OWNER", propertyType)}
                    </p>
                    <p className="font-semibold">{primaryOwner.full_name}</p>
                    <p className="text-sm text-muted-foreground">
                      {primaryOwner.id_card_number}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => beginPersonEntry("OWNER", "", primaryOwner)}
                  >
                    កែព័ត៌មាន
                  </Button>
                </div>
              ) : (
                <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                  មិនទាន់បានភ្ជាប់ម្ចាស់ដើមទេ។ ស្វែងរកតាមលេខអត្តសញ្ញាណប័ណ្ណ
                  ឬបញ្ចូលព័ត៌មានថ្មី។
                </p>
              )}
              {showPersonErrors && !primarySlot && !personIsComplete(primaryOwner) && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  សូមបំពេញឈ្មោះ និងលេខឯកសារសម្គាល់សម្រាប់ម្ចាស់។
                </p>
              )}
            </div>
          )}

          {activeStep === 2 && (
            <div className="space-y-5">
              {spouseSlot && (
                <Card className="rounded-2xl border border-border/70 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{spouseSlot}</CardTitle>
                    <CardDescription>
                      បំពេញបុគ្គលទីពីរតាមប្រភេទទ្រព្យដែលបានជ្រើសរើស។
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3">
                    {spousePerson ? (
                      <div>
                        <p className="font-semibold">{spousePerson.full_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {spousePerson.id_card_number}
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        មិនទាន់បានបញ្ចូល{spouseSlot}។
                      </p>
                    )}
                    <Button
                      type="button"
                      variant={spousePerson ? "outline" : "default"}
                      onClick={() =>
                        beginPersonEntry("SPOUSE", "", spousePerson)
                      }
                    >
                      {spousePerson ? "កែព័ត៌មាន" : "បញ្ចូល" + spouseSlot}
                    </Button>
                    {showPersonErrors && !personIsComplete(spousePerson) && (
                      <p role="alert" className="w-full text-sm font-medium text-destructive">
                        សូមបំពេញឈ្មោះ និងលេខឯកសារសម្គាល់សម្រាប់{spouseSlot}។
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
              {personSlots.length === 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => beginPersonEntry("CO_OWNER")}
                >
                  បញ្ចូលម្ចាស់រួម
                </Button>
              )}
              {coOwners.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {coOwners.map((person) => (
                    <div
                      key={person.id}
                      className="rounded-2xl border border-border/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="mb-1 inline-block rounded-full bg-muted px-2 py-0.5 text-xs">
                            {getRoleLabel(person.role, propertyType)}
                          </span>
                          <p className="font-semibold">{person.full_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {person.id_card_number}
                          </p>
                          {person.share && (
                            <p className="mt-1 text-sm">
                              ចំណែក៖ {person.share}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              beginPersonEntry(person.role, "", person)
                            }
                          >
                            កែ
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              setData((current) => ({
                                ...current,
                                owners: current.owners.filter(
                                  (entry) => entry.id !== person.id,
                                ),
                              }))
                            }
                          >
                            លុប
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl bg-muted/50 p-4 text-sm text-muted-foreground">
                  មិនទាន់មានប្តី/ប្រពន្ធ ឬម្ចាស់រួម។
                </p>
              )}
              <div className="border-t border-border/60 pt-4">
                <h3 className="mb-3 font-semibold">
                  ព័ត៌មានប្រភេទកម្មសិទ្ធិ និងអ្នកតំណាង
                </h3>
                <SectionFields
                  items={getSectionItems("owner", ["owners"]).filter(
                    (item) => item.kind !== "check" || item.name !== "assetType",
                  )}
                  group="ownership"
                  values={data.ownership}
                  onChange={changeField}
                />
              </div>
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
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                បញ្ចូលលេខក្បាលដី និងឈ្មោះម្ចាស់ក្បាលដីជិតខាងតាមទិសទាំងបួន។
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {neighborDirections.map(({ direction, label }) => {
                  const neighbor = data.neighbors.find(
                    (entry) => entry.direction === direction,
                  ) ?? {
                    direction,
                    parcelNumber: "",
                    name: "",
                  };
                  return (
                    <div
                      key={direction}
                      className="rounded-2xl border border-border/70 p-4"
                    >
                      <h3 className="mb-3 font-semibold">{label}</h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor={"neighbor-number-" + direction}>
                            លេខក្បាលដី
                          </Label>
                          <Input
                            id={"neighbor-number-" + direction}
                            value={neighbor.parcelNumber}
                            onChange={(event) =>
                              setData((current) => ({
                                ...current,
                                neighbors: current.neighbors.map((entry) =>
                                  entry.direction === direction
                                    ? {
                                        ...entry,
                                        parcelNumber: event.target.value,
                                      }
                                    : entry,
                                ),
                              }))
                            }
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={"neighbor-name-" + direction}>
                            ឈ្មោះម្ចាស់ជិតខាង
                          </Label>
                          <Input
                            id={"neighbor-name-" + direction}
                            value={neighbor.name}
                            onChange={(event) =>
                              setData((current) => ({
                                ...current,
                                neighbors: current.neighbors.map((entry) =>
                                  entry.direction === direction
                                    ? { ...entry, name: event.target.value }
                                    : entry,
                                ),
                              }))
                            }
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeStep === 5 && (
            <div className="space-y-5">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">លេខក្បាលដី</p>
                  <p className="mt-1 font-semibold">
                    {getParcelNumber(data.parcel) || "—"}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">ម្ចាស់ដើម</p>
                  <p className="mt-1 font-semibold">
                    {primaryOwner?.full_name || "មិនទាន់បញ្ចូល"}
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">
                    {spouseSlot
                      ? "ប្តី/ប្រពន្ធ និងម្ចាស់រួម"
                      : personSlots.length
                        ? "បុគ្គលតាមប្រភេទទ្រព្យ"
                        : "ម្ចាស់រួម"}
                  </p>
                  <p className="mt-1 font-semibold">
                    {personSlots.length ||
                      coOwners.length + (spouseSlot && spousePerson ? 1 : 0)}{" "}
                    នាក់
                  </p>
                </div>
                <div className="rounded-2xl bg-muted/50 p-4">
                  <p className="text-xs text-muted-foreground">
                    អ្នកជិតខាងមានព័ត៌មាន
                  </p>
                  <p className="mt-1 font-semibold">
                    {
                      data.neighbors.filter(
                        (entry) => entry.parcelNumber || entry.name,
                      ).length
                    }{" "}
                    / 4 ទិស
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-border/70 p-4">
                <h3 className="mb-3 font-semibold">ព័ត៌មានមន្ត្រីពិនិត្យ</h3>
                <SectionFields
                  items={getSectionItems("officers")}
                  group="officers"
                  values={data.officers}
                  onChange={changeField}
                />
              </div>
              <label className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm">
                <input
                  type="checkbox"
                  checked={reviewConfirmed}
                  onChange={(event) => setReviewConfirmed(event.target.checked)}
                  className="mt-1 size-4 accent-primary"
                />
                <span>
                  ខ្ញុំបានពិនិត្យព័ត៌មានក្បាលដី ម្ចាស់កម្មសិទ្ធិ សិទ្ធិ/ប័ណ្ណ
                  និងអ្នកជិតខាងរួចរាល់។
                </span>
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={activeStep === 0}
              onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
            >
              ត្រឡប់ក្រោយ
            </Button>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => saveRecord("DRAFT")}
              >
                {saving ? "កំពុងរក្សាទុក..." : "រក្សាទុកសេចក្តីព្រាង"}
              </Button>
              {activeStep < flowStepTitles.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => {
                    if (activeStep === 1 && !propertyType) {
                      setMessage("សូមជ្រើសរើសប្រភេទទ្រព្យមុនបន្ត។");
                      return;
                    }
                    if (activeStep === 1 && !personIsComplete(primaryOwner)) {
                      setShowPersonErrors(true);
                      setMessage("សូមស្វែងរក ឬបញ្ចូលព័ត៌មានម្ចាស់ឱ្យបានគ្រប់គ្រាន់មុនបន្ត។");
                      return;
                    }
                    if (
                      activeStep === 2 &&
                      spouseSlot &&
                      !personIsComplete(spousePerson)
                    ) {
                      setShowPersonErrors(true);
                      setMessage("សូមបំពេញព័ត៌មានប្តី/ប្រពន្ធមុនបន្ត។");
                      return;
                    }
                    setShowPersonErrors(false);
                    setMessage("");
                    setActiveStep(
                      activeStep === 1 && personSlots.length === 1
                        ? 3
                        : (step) => Math.min(flowStepTitles.length - 1, step + 1),
                    );
                  }}
                >
                  បន្តទៅជំហានបន្ទាប់
                </Button>
              ) : (
                <Button
                  type="button"
                  disabled={saving || !reviewConfirmed}
                  onClick={() => saveRecord("SAVED")}
                >
                  ពិនិត្យ និងរក្សាទុក
                </Button>
              )}
            </div>
          </div>
          {message && (
            <p
              role="status"
              aria-live="polite"
              className="text-sm text-muted-foreground"
            >
              {message}
            </p>
          )}
        </CardContent>
      </Card>

      {personDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-dialog-title"
            className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-3xl bg-background p-5 shadow-2xl md:p-7"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 id="person-dialog-title" className="text-lg font-bold">
                  បញ្ចូលព័ត៌មានបុគ្គល
                </h2>
                <p className="text-sm text-muted-foreground">
                  ប្រភេទ៖ {getRoleLabel(personDraft.role, propertyType)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPersonDialogOpen(false)}
              >
                បិទ
              </Button>
            </div>
            <form onSubmit={savePerson} className="grid gap-4 md:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="person-id-type">ប្រភេទឯកសារសម្គាល់</Label>
                <select
                  id="person-id-type"
                  value={personDraft.idType}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      idType: event.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-3xl border border-border bg-background px-3 text-sm"
                >
                  <option value="national-id">អត្តសញ្ញាណប័ណ្ណ</option>
                  <option value="passport">លិខិតឆ្លងដែន</option>
                  <option value="other">ឯកសារផ្សេងទៀត</option>
                </select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="person-id-number">លេខឯកសារ *</Label>
                <Input
                  id="person-id-number"
                  required
                  value={personDraft.id_card_number}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      id_card_number: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="person-name">ឈ្មោះជាភាសាខ្មែរ *</Label>
                <Input
                  id="person-name"
                  required
                  value={personDraft.full_name}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      full_name: event.target.value,
                    }))
                  }
                />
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
                <Label htmlFor="person-gender">ភេទ</Label>
                <select
                  id="person-gender"
                  value={personDraftGender ?? personDraft.gender ?? ""}
                  disabled={Boolean(personDraftGender)}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      gender: event.target.value,
                    }))
                  }
                  className="h-9 w-full rounded-3xl border border-border bg-background px-3 text-sm disabled:bg-muted disabled:text-muted-foreground"
                >
                  <option value="">ជ្រើសរើស</option>
                  <option value="FEMALE">ស្រី</option>
                  <option value="MALE">ប្រុស</option>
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
              <div className="space-y-1.5">
                <Label htmlFor="person-pob">ទីកន្លែងកំណើត</Label>
                <Input
                  id="person-pob"
                  value={personDraft.pob}
                  onChange={(event) =>
                    setPersonDraft((person) => ({
                      ...person,
                      pob: event.target.value,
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
                  <Label htmlFor="person-share">ចំណែកកម្មសិទ្ធិ (បើមាន)</Label>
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
              <div className="flex justify-end gap-2 border-t border-border/60 pt-4 md:col-span-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPersonDialogOpen(false)}
                >
                  បោះបង់
                </Button>
                <Button type="submit">បន្ថែមបុគ្គល</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
