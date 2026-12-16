"use client";

import * as React from "react";
import Image from "next/image";
import { cn, calculateAgeFromDob, toKhmerNum } from "@/lib/utils";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { CoOwner, yearOf } from "@/lib/co-ownership-types";
import { dateStringToKhmerLunar } from "@/lib/khmer-lunar-calendar";
import { TYPE } from "@/components/print-typography";

export const KH_INDEX = ["១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩", "១០"];

export const PAGE =
  `flex flex-col font-battambang ${TYPE.body} leading-[1.5] text-neutral-950`;
export const ROW = "flex h-[7.6mm] items-baseline gap-x-1 whitespace-nowrap";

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

/** inline dotted blank with a minimum width (grows with long values) */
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

export function KingdomHeader({ title }: { title: string }) {
  return (
    <div className="text-center">
      <h1 className={cn("font-moul font-normal tracking-wide", TYPE.kingdom)}>
        ព្រះរាជាណាចក្រកម្ពុជា
      </h1>
      <h2 className={cn("mt-0.5 font-moul font-normal tracking-wide", TYPE.motto)}>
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
      <h3 className={cn("mt-2 font-moul font-normal underline underline-offset-[6px]", TYPE.title)}>
        {title}
      </h3>
    </div>
  );
}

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

/** "រាជធានីភ្នំពេញ" / "ភ្នំពេញ" → "រាជធានីភ្នំពេញ" */
export function cityLabel(city: string) {
  const c = (city || "").trim();
  if (!c) return "រាជធានីភ្នំពេញ";
  return /^(រាជធានី|ខេត្ត)/.test(c)
    ? c
    : c === "ភ្នំពេញ"
      ? `រាជធានី${c}`
      : `ខេត្ត${c}`;
}

/** office title at the bottom of pages 2 and 3 */
export function OfficeTitle({ khan }: { khan: string }) {
  return (
    <div className={cn("mt-1 text-center font-moul font-normal leading-[1.5]", TYPE.officialSign)}>
      <p>ហត្ថលេខា និងត្រាមន្ត្រីដែលបញ្ជាក់</p>
    </div>
  );
}

export function OwnerThumbprints({
  owners,
  compact = false,
}: {
  owners: CoOwner[];
  compact?: boolean;
}) {
  return (
    <div className="grid grid-cols-5 gap-x-1 gap-y-1">
      {owners.map((owner, index) => (
        <div
          key={`${owner.name}-${index}`}
          className={cn(
            "flex flex-col items-center justify-end text-center",
            compact ? "h-[18mm]" : "h-[25mm]",
          )}
        >
          <div className={cn("w-full", compact ? "h-[11mm]" : "h-[16mm]")} />
          <div className="w-full truncate border-t border-neutral-500 pt-0.5 text-[10px]">
            ម្ចាស់ទី{KH_INDEX[index]}
          </div>
          <div className={cn("w-full truncate font-semibold", TYPE.body)}>
            {owner.name}
          </div>
        </div>
      ))}
    </div>
  );
}
