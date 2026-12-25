"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Printer, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  CoOwnership,
  CoOwner,
  CoPerson,
  DRAFT_KEY,
  OWNER_ROWS,
  PERSON_RULES,
  PROPERTY_KINDS,
  PROPERTY_TYPES,
  PersonSlot,
  PropertyType,
  emptyCoOwnership,
  emptyOwner,
  emptyPersonForSlot,
  filledOwners,
  normalizeCoOwnership,
  personForSlot,
} from "@/lib/co-ownership-types";
import {
  formatShare,
  isSharesValid,
  sharesTotal,
} from "@/lib/transfer-application-types";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import {
  TransferApplication,
  normalizeTransferApplication,
} from "@/lib/transfer-application-types";
import { transferApplicationsApi } from "@/lib/api";
import { coOwnershipFromTransfer } from "@/lib/co-ownership-from-transfer";
import { CoOwnershipPrint } from "@/components/co-ownership-print";
import { printCleanDocument } from "@/lib/print-service";
import type { CoOwnershipDocumentId } from "@/lib/co-ownership-documents";
import { getDocuments } from "@/lib/co-ownership-documents";
import { getUserScopedStorageKey } from "@/lib/user-scoped-storage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const TRANSFER_DRAFT_STORAGE_KEY = "transfer_application_draft_v1";

function readJson(key: string): unknown {
  const storageKey = getUserScopedStorageKey(key);
  if (!storageKey) return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readTransferDraft(): TransferApplication | null {
  const raw = readJson(TRANSFER_DRAFT_STORAGE_KEY);
  return raw ? normalizeTransferApplication(raw) : null;
}

const INPUT =
  "w-full rounded-md border border-slate-200 bg-white px-2 py-1 text-xs focus:border-slate-400 focus:outline-none";
const LABEL = "flex flex-col gap-0.5 text-[11px] text-slate-600";
const BTN =
  "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer";

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={LABEL}>
      {label}
      <input
        className={INPUT}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function ownerRowsFromSlots(
  propertyType: PropertyType,
  people: Partial<Record<PersonSlot, CoPerson>>,
  baseOwner: CoOwner = emptyOwner(),
): CoOwner[] {
  const rule = PERSON_RULES[propertyType];
  if (!rule) return [];
  const primarySlot = rule.owner ?? rule.slots[0];
  if (!primarySlot) return [];

  const spouseSlot = rule.slots.find((slot) => slot !== primarySlot);
  const primary = {
    ...(people[primarySlot] ?? emptyPersonForSlot(primarySlot)),
    role: primarySlot,
  };
  const spouse = spouseSlot
    ? {
        ...(people[spouseSlot] ?? emptyPersonForSlot(spouseSlot)),
        role: spouseSlot,
      }
    : null;
  return [{ ...baseOwner, ...primary, spouse }];
}

function personHasData(person: CoPerson): boolean {
  const emptyNationality = emptyCoOwnership().owners[0]?.nationality ?? "";
  return Boolean(
    person.name.trim() ||
    person.birthYear.trim() ||
    person.houseNo.trim() ||
    person.streetNo.trim() ||
    person.village.trim() ||
    person.sangkat.trim() ||
    person.khan.trim() ||
    person.city.trim() ||
    (person.nationality.trim() && person.nationality !== emptyNationality),
  );
}

function PersonTextField({
  label,
  value,
  onChange,
  invalid = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-slate-600">{label}</Label>
      <Input
        value={value}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 rounded-full border-slate-200 bg-white"
      />
    </div>
  );
}

function PersonCard({
  slot,
  person,
  error,
  onChange,
}: {
  slot: PersonSlot;
  person: CoPerson;
  error: string;
  onChange: (person: CoPerson) => void;
}) {
  const patch = <K extends keyof CoPerson>(key: K, value: CoPerson[K]) =>
    onChange({ ...person, [key]: value });
  const lockedGender = slot !== "ម្ចាស់";

  return (
    <Card className="rounded-2xl border border-slate-200 bg-white shadow-sm ring-0">
      <CardHeader className="border-b border-slate-100 px-4 py-3">
        <CardTitle className="text-base font-semibold text-slate-900">
          {slot}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="sm:col-span-2">
          <PersonTextField
            label="ឈ្មោះ"
            value={person.name}
            invalid={Boolean(error)}
            onChange={(value) => patch("name", value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-slate-600">ភេទ</Label>
          {lockedGender ? (
            <Input
              value={person.gender}
              readOnly
              className="h-10 rounded-full border-slate-200 bg-slate-50"
            />
          ) : (
            <select
              className="h-10 rounded-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500"
              value={person.gender}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "" || value === "ប្រុស" || value === "ស្រី") {
                  patch("gender", value);
                }
              }}
            >
              <option value="">ជ្រើសរើសភេទ</option>
              <option value="ប្រុស">ប្រុស</option>
              <option value="ស្រី">ស្រី</option>
            </select>
          )}
        </div>
        <PersonTextField
          label="ថ្ងៃខែឆ្នាំកំណើត"
          value={person.birthYear}
          onChange={(value) => patch("birthYear", value)}
        />
        <PersonTextField
          label="សញ្ជាតិ"
          value={person.nationality}
          onChange={(value) => patch("nationality", value)}
        />
        <PersonTextField
          label="លេខផ្ទះ"
          value={person.houseNo}
          onChange={(value) => patch("houseNo", value)}
        />
        <PersonTextField
          label="លេខផ្លូវ"
          value={person.streetNo}
          onChange={(value) => patch("streetNo", value)}
        />
        <PersonTextField
          label="ភូមិ"
          value={person.village}
          onChange={(value) => patch("village", value)}
        />
        <PersonTextField
          label="ឃុំ/សង្កាត់"
          value={person.sangkat}
          onChange={(value) => patch("sangkat", value)}
        />
        <PersonTextField
          label="ស្រុក/ខណ្ឌ"
          value={person.khan}
          onChange={(value) => patch("khan", value)}
        />
        <PersonTextField
          label="ខេត្ត/រាជធានី"
          value={person.city}
          onChange={(value) => patch("city", value)}
        />
        {error && (
          <p
            role="alert"
            className="text-xs font-medium text-red-600 sm:col-span-2 lg:col-span-3"
          >
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export function CoOwnershipView() {
  /** values the Transfer Application does not have – saved in this browser */
  const [extras, setExtras] = useState<CoOwnership>(() => emptyCoOwnership());
  const [transfer, setTransfer] = useState<TransferApplication | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [showPersonErrors, setShowPersonErrors] = useState(false);

  const syncTransfer = useCallback(() => {
    const draft = readTransferDraft();
    if (draft) setTransfer(draft);
    return Boolean(draft);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = readJson(DRAFT_KEY);
      if (saved) setExtras(normalizeCoOwnership(saved));
      setLoaded(true);
      if (!syncTransfer()) {
        transferApplicationsApi
          .list({ page: 1, limit: 1 })
          .then((res) => {
            if (active && res?.data?.length)
              setTransfer(normalizeTransferApplication(res.data[0]));
          })
          .catch(() => {
            // no API – the form stays blank
          });
      }
    });
    return () => {
      active = false;
    };
  }, [syncTransfer]);

  // pick up edits made in the Transfer Application tab
  useEffect(() => {
    const refresh = () => syncTransfer();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [syncTransfer]);

  const data = useMemo(() => {
    const derived = transfer
      ? coOwnershipFromTransfer(transfer, extras)
      : extras;
    const slots = extras.propertyType
      ? (PERSON_RULES[extras.propertyType]?.slots ?? [])
      : [];
    return slots.length
      ? { ...derived, propertyType: extras.propertyType, owners: extras.owners }
      : { ...derived, propertyType: extras.propertyType };
  }, [transfer, extras]);
  const personSlots = data.propertyType
    ? (PERSON_RULES[data.propertyType]?.slots ?? [])
    : [];
  const { propertyType } = useMemo(() => {
    const selectedBuyer = transfer?.buyers.find(
      (buyer) =>
        getDocuments(buyer.property_classification, buyer.owners.length)
          .length > 0,
    );
    const firstBuyer = transfer?.buyers[0];
    return {
      propertyType:
        selectedBuyer?.property_classification ??
        firstBuyer?.property_classification ??
        "",
    };
  }, [transfer]);
  const documents = useMemo(
    () => getDocuments(propertyType, data.owners.length),
    [data.owners.length, propertyType],
  );
  const totalPages = documents.reduce(
    (total, document) => total + document.pages,
    0,
  );
  const [pageSelection, setPageSelection] = useState<{
    propertyType: string;
    pageFilter: "all" | CoOwnershipDocumentId;
  }>({ propertyType, pageFilter: "all" });
  if (pageSelection.propertyType !== propertyType) {
    setPageSelection({ propertyType, pageFilter: "all" });
  }
  const pageFilter = pageSelection.pageFilter;
  const setPageFilter = (filter: "all" | CoOwnershipDocumentId) =>
    setPageSelection({ propertyType, pageFilter: filter });

  const visibleDocuments =
    pageFilter === "all"
      ? documents
      : documents.filter((document) => document.id === pageFilter);
  const visiblePages = visibleDocuments.reduce(
    (total, document) => total + document.pages,
    0,
  );
  const printTitle = visibleDocuments
    .map((document) => document.label)
    .join(" - ");

  useEffect(() => {
    if (!loaded) return;
    const storageKey = getUserScopedStorageKey(DRAFT_KEY);
    if (!storageKey) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      // storage full or blocked – keep working in memory
    }
  }, [data, loaded]);

  const set = <K extends keyof CoOwnership>(k: K, v: CoOwnership[K]) =>
    setExtras((e) => ({ ...e, [k]: v }));

  const setShare = (index: number, share: number | null) =>
    setExtras((e) => ({
      ...e,
      owners: data.owners.map((owner, ownerIndex) =>
        ownerIndex === index ? { ...owner, share } : owner,
      ),
    }));

  const changePropertyType = (nextType: PropertyType | "") => {
    const oldSlots = data.propertyType
      ? (PERSON_RULES[data.propertyType]?.slots ?? [])
      : [];
    const nextSlots = nextType ? (PERSON_RULES[nextType]?.slots ?? []) : [];
    const removedFilled = oldSlots.filter(
      (slot) =>
        !nextSlots.some((nextSlot) => nextSlot === slot) &&
        personHasData(personForSlot(data, slot)),
    );

    if (removedFilled.length) {
      const summary = removedFilled
        .map(
          (slot) =>
            slot +
            " (" +
            (personForSlot(data, slot).name || "ព័ត៌មានដែលបានបញ្ចូល") +
            ")",
        )
        .join(" និង ");
      if (
        !window.confirm(
          "ការប្តូរប្រភេទទ្រព្យនឹងលុបទិន្នន័យ " +
            summary +
            "។ តើអ្នកចង់បន្តទេ?",
        )
      ) {
        return;
      }
    }

    const people: Partial<Record<PersonSlot, CoPerson>> = {};
    for (const slot of nextSlots) {
      people[slot] = oldSlots.some((oldSlot) => oldSlot === slot)
        ? personForSlot(data, slot)
        : emptyPersonForSlot(slot);
    }

    const nextOwners = nextSlots.length
      ? ownerRowsFromSlots(
          nextType as PropertyType,
          people,
          oldSlots.length ? (data.owners[0] ?? emptyOwner()) : emptyOwner(),
        )
      : oldSlots.length
        ? Array.from({ length: OWNER_ROWS }, emptyOwner)
        : extras.owners;

    setShowPersonErrors(false);
    setExtras((current) => ({
      ...current,
      propertyType: nextType,
      propertyTypeOwnerIndex: -1,
      owners: nextOwners,
    }));
  };

  const updatePersonSlot = (slot: PersonSlot, person: CoPerson) => {
    const propertyType = data.propertyType;
    if (
      !propertyType ||
      !personSlots.some((currentSlot) => currentSlot === slot)
    ) {
      return;
    }
    const people: Partial<Record<PersonSlot, CoPerson>> = {};
    for (const currentSlot of personSlots) {
      people[currentSlot] = personForSlot(data, currentSlot);
    }
    const slotGender = emptyPersonForSlot(slot).gender;
    people[slot] = {
      ...person,
      gender: slotGender || person.gender,
    };
    setExtras((current) => ({
      ...current,
      propertyType,
      owners: ownerRowsFromSlots(
        propertyType,
        people,
        data.owners[0] ?? emptyOwner(),
      ),
    }));
  };

  const owners = data.owners.slice(0, 10);
  const namedOwners = filledOwners(data);
  const rep =
    data.representativeIndex >= 0 &&
    data.representativeIndex < data.owners.length
      ? data.owners[data.representativeIndex]
      : null;
  const total = sharesTotal(owners);
  const sharesValid = isSharesValid(owners);

  const handlePrint = () => {
    const missingPeople = personSlots.filter(
      (slot) => !personForSlot(data, slot).name.trim(),
    );
    if (missingPeople.length) {
      setShowPersonErrors(true);
      toast.error("សូមបំពេញឈ្មោះសម្រាប់បុគ្គលគ្រប់រូបដែលត្រូវការ។");
      return;
    }

    if (
      documents.some((document) => document.id === "shares") &&
      data.undividedCoOwnership &&
      !sharesValid
    ) {
      toast.error(
        "ចំណែកម្ចាស់កម្មសិទ្ធិអវិភាគត្រូវសរុបឱ្យបាន ១០០% មុនពេលបោះពុម្ព។",
      );
      return;
    }
    if (
      documents.some((document) => document.id === "rep") &&
      data.representativeRequired &&
      (data.representativeIndex < 0 ||
        data.representativeIndex >= data.owners.length)
    ) {
      toast.error("សូមជ្រើសរើសអ្នកតំណាងពីបញ្ជីម្ចាស់រួមមុនពេលបោះពុម្ព។");
      return;
    }
    if (!printTitle) return;
    printCleanDocument("printable-document", {
      documentTitle: printTitle,
      pageSize: "A4 portrait",
      pagePadding: "0",
    });
  };

  return (
    <div className="min-h-screen bg-slate-100/70 py-4 px-3 print:bg-white print:p-0">
      {/* toolbar */}
      <div className="mx-auto mb-3 flex max-w-[900px] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 shadow-sm print:hidden">
        <Link
          href="/transfer-application"
          className={`${BTN} text-slate-700 hover:bg-slate-100`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>កែទិន្នន័យក្នុង Transfer Application</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={syncTransfer}
            className={`${BTN} border border-slate-200 text-slate-700 hover:bg-slate-50`}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>ធ្វើបច្ចុប្បន្នភាព</span>
          </button>
          <span className="rounded-full border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            សរុប {kh(totalPages)} ទំព័រ
          </span>
          <button
            type="button"
            onClick={handlePrint}
            disabled={!visibleDocuments.length}
            className={`${BTN} bg-slate-900 text-white hover:bg-slate-800`}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>បោះពុម្ព {kh(visiblePages)} ទំព័រ (A4)</span>
          </button>
        </div>
      </div>

      <div className="mx-auto mb-3 flex max-w-[900px] flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 print:hidden">
        <button
          type="button"
          onClick={() => setPageFilter("all")}
          aria-pressed={pageFilter === "all"}
          className={`${BTN} ${
            pageFilter === "all"
              ? "bg-slate-100 text-slate-900"
              : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          ទាំងអស់ ({kh(totalPages)} ទំព័រ)
        </button>
        {documents.map((document, index) => {
          const firstPage =
            documents
              .slice(0, index)
              .reduce((total, preceding) => total + preceding.pages, 0) + 1;
          const lastPage = firstPage + document.pages - 1;
          const pageNumber =
            document.pages === 1
              ? kh(firstPage)
              : `${kh(firstPage)}-${kh(lastPage)}`;

          return (
            <button
              key={document.id}
              type="button"
              onClick={() => setPageFilter(document.id)}
              aria-pressed={pageFilter === document.id}
              className={`${BTN} ${
                pageFilter === document.id
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              ទំព័រ {pageNumber} ({document.label})
            </button>
          );
        })}
      </div>

      {/* editor: only what the Transfer Application does not have */}
      <div className="mx-auto mb-4 max-w-[900px] space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm print:hidden">
        {!transfer && (
          <p className="rounded-md bg-amber-50 px-2 py-1.5 text-xs text-amber-800">
            មិនទាន់មានទិន្នន័យ Transfer Application ទេ – សូមបំពេញអ្នកទិញ
            និងក្បាលដីជាមុនសិន។
          </p>
        )}

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              ខ. អត្តសញ្ញាណនៃម្ចាស់អចលនវត្ថុ
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              ជ្រើសរើសប្រភេទទ្រព្យ ដើម្បីបង្ហាញបុគ្គល និងតួនាទីដែលត្រូវបំពេញ។
            </p>
          </div>
          <div className="max-w-xl">
            <Label className="mb-1.5 text-xs text-slate-600">
              ១. ប្រភេទទ្រព្យ
            </Label>
            <select
              className="h-10 w-full rounded-full border border-slate-200 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              value={data.propertyType}
              onChange={(event) =>
                changePropertyType(event.target.value as PropertyType | "")
              }
            >
              <option value="">ជ្រើសរើសប្រភេទទ្រព្យ</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          {personSlots.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-800">
                ២. រូបវន្តបុគ្គល
              </h3>
              <div
                className={
                  personSlots.length === 1
                    ? "grid grid-cols-1 gap-3 mx-auto max-w-2xl"
                    : "grid grid-cols-1 gap-3 md:grid-cols-2"
                }
              >
                {personSlots.map((slot) => {
                  const person = personForSlot(data, slot);
                  const error =
                    showPersonErrors && !person.name.trim()
                      ? "សូមបំពេញឈ្មោះ" + slot + "។"
                      : "";
                  return (
                    <PersonCard
                      key={slot}
                      slot={slot}
                      person={person}
                      error={error}
                      onChange={(nextPerson) =>
                        updatePersonSlot(slot, nextPerson)
                      }
                    />
                  );
                })}
              </div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <label className={LABEL}>
            អ្នកតំណាង (ទំព័រ ២)
            <select
              className={INPUT}
              value={rep ? data.owners.indexOf(rep) : -1}
              onChange={(e) =>
                set(
                  "representativeIndex",
                  e.target.value === "-1" ? -1 : Number(e.target.value),
                )
              }
            >
              <option value={-1}>ជ្រើសរើសអ្នកតំណាង</option>
              {namedOwners.map((o, i) => (
                <option key={i} value={data.owners.indexOf(o)}>
                  {o.name}
                </option>
              ))}
            </select>
          </label>
          <label className={LABEL}>
            ប្រភេទអចលនវត្ថុ
            <select
              className={INPUT}
              value={data.propertyKind}
              onChange={(e) => set("propertyKind", e.target.value)}
            >
              {PROPERTY_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </label>
          <Field
            label="ចំនួនកន្លែង"
            value={data.propertyCount}
            onChange={(v) => set("propertyCount", v)}
          />
          <Field
            label="កាលបរិច្ឆេទ (dd.mm.yyyy)"
            value={data.date}
            onChange={(v) => set("date", v)}
          />
          <Field
            label="លេខបញ្ជាក់"
            value={data.certNo}
            onChange={(v) => set("certNo", v)}
          />
          <Field
            label="ឈ្មោះមន្ត្រីបញ្ជាក់"
            value={data.officialName}
            onChange={(v) => set("officialName", v)}
          />
        </div>

        {!personSlots.length && owners.length > 0 && (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {owners.map((o, i) => (
              <div
                key={i}
                className="flex items-end gap-2 rounded-lg border border-slate-100 bg-slate-50/60 p-2"
              >
                <div className="flex-1 text-xs">
                  <span className="text-slate-500">{i + 1}. </span>
                  <span className="font-semibold text-slate-800">{o.name}</span>
                  {o === rep && (
                    <span className="ml-1 rounded bg-amber-100 px-1 text-[10px] text-amber-800">
                      អ្នកតំណាង
                    </span>
                  )}
                </div>
                {data.undividedCoOwnership ? (
                  <span className="rounded border border-slate-200 bg-white px-2 py-1 text-xs font-medium">
                    ចំណែក{" "}
                    {o.share === null ? "មិនទាន់កំណត់" : formatShare(o.share)}
                  </span>
                ) : (
                  <label className={`${LABEL} w-28`}>
                    ចំណែក
                    <input
                      className={INPUT}
                      type="number"
                      step="0.01"
                      value={o.share ?? ""}
                      onChange={(event) =>
                        setShare(
                          data.owners.indexOf(o),
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                        )
                      }
                    />
                  </label>
                )}
              </div>
            ))}
            {data.undividedCoOwnership && (
              <div
                className={`rounded-md border px-2 py-1.5 text-xs font-semibold ${
                  sharesValid
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : total < 100
                      ? "border-amber-200 bg-amber-50 text-amber-800"
                      : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {sharesValid
                  ? "សរុប ១០០% ✓"
                  : total < 100
                    ? `សរុប ${formatShare(total)} — នៅខ្វះ ${formatShare(100 - total)}`
                    : total > 100
                      ? `សរុប ${formatShare(total)} — លើស ${formatShare(total - 100)}`
                      : "សូមបំពេញចំណែកទាំងអស់ឱ្យបានត្រឹមត្រូវ។"}
              </div>
            )}
          </div>
        )}
      </div>

      {/* print preview */}
      <div className="flex justify-center print:block">
        <div
          id="printable-document"
          className="bg-white shadow-sm print:shadow-none"
        >
          <CoOwnershipPrint
            data={data}
            documents={documents}
            propertyType={propertyType}
            pageFilter={pageFilter}
          />
        </div>
      </div>
    </div>
  );
}
