"use client";

import * as React from "react";
import Image from "next/image";
import { cn, calculateAgeFromDob, toKhmerNum } from "@/lib/utils";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { CoOwner, yearOf } from "@/lib/co-ownership-types";
import { dateStringToKhmerLunar } from "@/lib/khmer-lunar-calendar";
import { parseDatePartsKh } from "@/lib/transfer-to-final-sale-deed";
import { TYPE } from "@/components/print-typography";

/* ───────────────────────── constants ───────────────────────── */

export const KH_INDEX = ["១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩", "១០"];

/** `[&>*]:shrink-0` stops flex from squeezing any block inside the fixed A4 page */
export const PAGE = `flex flex-col font-battambang ${TYPE.body} leading-[1.5] text-neutral-950 [&>*]:shrink-0`;
export const ROW = "flex h-[7.6mm] items-baseline gap-x-1 whitespace-nowrap";

/** Height of the blank thumbprint space. Tune ALL sizes here. */
export const THUMB = {
  /** page 1: 1–2 owners (one row) */
  page1Few: "h-[34mm]",
  /** page 1: 3–4 owners (two rows) */
  page1Many: "h-[22mm]",
  /** page 2 */
  page2: "h-[26mm]",
} as const;

/* ───────────────────────── text primitives ───────────────────────── */

export function L({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <span className={cn("shrink-0", className)}>{children}</span>;
}

/** dotted blank. `grow` = share of the free width on the line. */
export function D({
  v,
  grow = 1,
  className,
}: {
  v?: string;
  grow?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "border-b-[1.2px] border-dotted border-neutral-700 px-0.5 text-center font-semibold",
        v ? "min-w-fit whitespace-nowrap" : "min-w-0",
        className,
      )}
      style={{ flex: `${grow} 1 0%` }}
    >
      {v || " "}
    </span>
  );
}
/** inline dotted blank with a minimum width */
export function W({ v, w }: { v?: string; w: string }) {
  return (
    <span
      className="inline-block border-b-[1.2px] border-dotted border-neutral-700 px-0.5 text-center font-semibold"
      style={{ minWidth: w }}
    >
      {v || " "}
    </span>
  );
}

/* ───────────────────────── helpers ───────────────────────── */

/** age in Khmer digits from "22.02.1980" or "1980" */
export function ageKh(birth: string, onDate?: string): string {
  const b = (birth || "").trim();
  if (!b) return "";
  if (/^\d{4}$/.test(b)) {
    const ref = yearOf(onDate || "") || String(new Date().getFullYear());
    const n = Number(ref) - Number(b);
    return n > 0 ? kh(String(n)) : "";
  }
  const digits = calculateAgeFromDob(b).replace(/[^\d០-៩]/g, "");
  return digits ? kh(digits) : "";
}

/** lunar parts for the "ថ្ងៃ…ខែ…ឆ្នាំ…ព.ស." line */
export function lunarParts(date: string) {
  const l = date ? dateStringToKhmerLunar(date) : null;
  if (!l) return { day: "", month: "", year: "", era: "" };
  return {
    day: `${l.weekday.replace(/^ថ្ងៃ/, "")} ${toKhmerNum(l.lunarDay)}${l.lunarPhase}`,
    month: l.lunarMonthName,
    year: `${l.zodiacYear} ${l.sakYear}`,
    era: toKhmerNum(l.buddhistEra),
  };
}

/** "ភ្នំពេញ" → "រាជធានីភ្នំពេញ", "កណ្ដាល" → "ខេត្តកណ្ដាល" */
export function cityLabel(city: string) {
  const c = (city || "").trim();
  if (!c) return "រាជធានីភ្នំពេញ";
  if (/^(រាជធានី|ខេត្ត)/.test(c)) return c;
  return c === "ភ្នំពេញ" ? `រាជធានី${c}` : `ខេត្ត${c}`;
}

/* ───────────────────────── header / footer ───────────────────────── */

export function KingdomHeader({ title }: { title: string }) {
  return (
    <div className="text-center">
      <h1 className={cn("font-moul font-normal tracking-wide", TYPE.kingdom)}>
        ព្រះរាជាណាចក្រកម្ពុជា
      </h1>
      <h2
        className={cn("mt-0.5 font-moul font-normal tracking-wide", TYPE.motto)}
      >
        ជាតិ សាសនា ព្រះមហាក្សត្រ
      </h2>
      <Image
        src="/symbol-3.png"
        alt="ornament"
        width={160}
        height={30}
        unoptimized
        className="mx-auto my-1 h-[4mm] w-auto object-contain"
      />
      <h3
        className={cn(
          "mt-2 font-moul font-normal underline underline-offset-[6px]",
          TYPE.title,
        )}
      >
        {title}
      </h3>
    </div>
  );
}

export function OfficeTitle({ khan }: { khan: string }) {
  return (
    <div
      className={cn(
        "mt-1 text-center font-moul font-normal leading-[1.5]",
        TYPE.officialSign,
      )}
    >
      <p>ហត្ថលេខា និងត្រាមន្ត្រីដែលបញ្ជាក់</p>
    </div>
  );
}

/** "រាជធានីភ្នំពេញ, ថ្ងៃទី ០៦ ខែ វិច្ឆិកា ឆ្នាំ ២០២៦" */
export function SolarDateLine({ date, city }: { date: string; city: string }) {
  const d = parseDatePartsKh(date);
  return (
    <p>
      {cityLabel(city)}, ថ្ងៃទី <W v={d.day} w="14mm" /> ខែ{" "}
      <W v={d.month} w="20mm" /> ឆ្នាំ <W v={d.year} w="16mm" />
    </p>
  );
}

/** "ថ្ងៃ សុក្រ ១១រោច ខែ … ឆ្នាំ … ព.ស. …" */
export function LunarDateLine({ date }: { date: string }) {
  const l = lunarParts(date);
  return (
    <p>
      ថ្ងៃ <W v={l.day} w="34mm" /> ខែ <W v={l.month} w="20mm" /> ឆ្នាំ{" "}
      <W v={l.year} w="30mm" /> ព.ស. <W v={l.era} w="14mm" />
    </p>
  );
}

/** lunar line + solar line, stacked */
export function DateLines({
  date,
  city,
  className,
}: {
  date: string;
  city: string;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      <LunarDateLine date={date} />
      <SolarDateLine date={date} city={city} />
    </div>
  );
}

/** bottom of pages 1 & 2: office title, signing space, official name */
export function SignatureFooter({
  khan,
  officialName,
  space = "h-[8mm]",
}: {
  khan: string;
  officialName?: string;
  space?: string;
}) {
  return (
    <>
      <OfficeTitle khan={khan} />
      <div className={space} />
      {officialName && (
        <p className="text-center font-semibold">{officialName}</p>
      )}
    </>
  );
}

/* ───────────────────────── thumbprints ───────────────────────── */

/** one blank thumbprint space with the name directly below it */
export function ThumbCell({
  name,
  gap,
  className,
  nameClassName = "text-center",
}: {
  name?: string;
  gap: string;
  className?: string;
  nameClassName?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col items-center", className)}>
      <div className={cn("w-full", gap)} />
      <span className={cn("w-full break-words font-semibold", nameClassName)}>
        {name}
      </span>
    </div>
  );
}

/**
 * 1 owner : centered
 * 2 owners: side by side
 * 3 owners: 2 on top, 1 centered below
 * 4 owners: 2 on top, 2 below
 */
export function ThumbGrid({
  people,
  gap,
  cellClassName = "w-[70mm]",
  nameClassName,
}: {
  people: CoOwner[];
  gap: string;
  cellClassName?: string;
  nameClassName?: string;
}) {
  const rows: CoOwner[][] = [];
  for (let i = 0; i < people.length; i += 2) rows.push(people.slice(i, i + 2));

  return (
    <div className="flex w-full flex-col gap-y-1">
      {rows.map((row, r) => (
        <div
          key={r}
          className={cn(
            "flex w-full",
            row.length === 1 ? "justify-center" : "justify-around",
          )}
        >
          {row.map((owner, i) => (
            <ThumbCell
              key={`${owner.name}-${i}`}
              name={owner.name}
              gap={gap}
              className={cellClassName}
              nameClassName={nameClassName}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function OwnerThumbprints({
  owners,
  compact = false,
  cellClassName,
}: {
  owners: CoOwner[];
  compact?: boolean;
  cellClassName?: string;
}) {
  const namedOwners = owners.filter((owner) => owner.name.trim());
  if (!namedOwners.length) return null;

  return (
    <ThumbGrid
      people={namedOwners}
      gap={compact ? THUMB.page1Many : THUMB.page1Few}
      cellClassName={cellClassName}
      nameClassName="text-left"
    />
  );
}
