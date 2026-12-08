"use client";

import * as React from "react";
import { FinalSaleDeed } from "@/lib/final-sale-deed-types";
import { cn } from "@/lib/utils";

interface FinalSaleDeedPrintProps {
  data: FinalSaleDeed;
  paperSize?: "original" | "a4";
  fillOnly?: boolean;
}

function IdCardStacked({
  prefix = "អត្ត:",
  idNumber,
  date,
  fillOnly = false,
  className = "",
}: {
  prefix?: string;
  idNumber?: string;
  date?: string;
  fillOnly?: boolean;
  className?: string;
}) {
  if (!idNumber && !date) return null;
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 leading-normal overflow-visible text-black",
        className,
      )}
    >
      {prefix && (
        <span className="text-blue-900 text-[12px] select-none shrink-0 text-black whitespace-nowrap overflow-visible">
          {prefix}
        </span>
      )}
      <div className="inline-flex flex-col items-center min-w-[76px] overflow-visible">
        <span className="text-blue-900 text-[12px] px-1 pb-[1px] leading-tight text-center whitespace-nowrap overflow-visible text-black">
          {idNumber || "\u00A0"}
        </span>
        <div className="w-full border-b border-black shrink-0 my-[1px]" />
        <span className="font-semibold text-[11px] px-1 pt-[1px] leading-tight text-center whitespace-nowrap overflow-visible text-black">
          {date || "\u00A0"}
        </span>
      </div>
    </div>
  );
}

function formatCadastralCell(val: string) {
  if (!val) return "\u00A0";
  const trimmed = val.trim();
  if (trimmed.includes("\n")) {
    const [line1, ...rest] = trimmed.split("\n");
    return (
      <div className="flex flex-col items-center justify-center leading-tight overflow-visible">
        <span className="text-[13px] font-semibold whitespace-nowrap overflow-visible">
          {line1}
        </span>
        <span className="text-[13px] text-blue-900 whitespace-nowrap overflow-visible">
          {rest.join(" ")}
        </span>
      </div>
    );
  }
  if (trimmed.startsWith("ប័ណ្ណលេខ")) {
    const rest = trimmed.replace(/^ប័ណ្ណលេខ\s*/, "");
    if (rest) {
      return (
        <div className="flex flex-col items-center justify-center leading-tight overflow-visible">
          <span className="text-[13px] text-blue-900 whitespace-nowrap overflow-visible">
            ប័ណ្ណលេខ
          </span>
          <span className="text-[13px] text-blue-900 whitespace-nowrap overflow-visible">
            {rest}
          </span>
        </div>
      );
    }
  }
  if (trimmed.startsWith("ក្បាលដី")) {
    const rest = trimmed.replace(/^ក្បាលដី\s*/, "");
    if (rest) {
      return (
        <div className="flex flex-col items-center justify-center leading-tight overflow-visible">
          <span className="text-[13px] font-semibold whitespace-nowrap overflow-visible">
            ក្បាលដី
          </span>
          <span className="text-[13px] text-blue-900 whitespace-nowrap overflow-visible">
            {rest}
          </span>
        </div>
      );
    }
  }
  return <span className="whitespace-nowrap overflow-visible">{trimmed}</span>;
}

function WitnessLineRow({
  topMm,
  leftBase,
  contentWidth,
  prefixLabel,
  indentSpacerMm = 0,
  witness,
  fillOnly,
}: {
  topMm: string;
  leftBase: number;
  contentWidth: number;
  prefixLabel: string;
  indentSpacerMm?: number;
  witness: {
    name: string;
    age: string;
    commune: string;
    district: string;
    province: string;
  };
  fillOnly: boolean;
}) {
  return (
    <div
      className="absolute flex items-baseline text-[15px] leading-none overflow-visible text-black"
      style={{
        top: topMm,
        left: `${leftBase}mm`,
        width: `${contentWidth}mm`,
        height: "7mm",
      }}
    >
      {indentSpacerMm > 0 && (
        <span className="shrink-0" style={{ width: `${indentSpacerMm}mm` }} />
      )}
      <span
        className={cn(
          "font-medium shrink-0 text-[15px] whitespace-nowrap",
          fillOnly && "invisible",
        )}
        style={{ width: `${22.5 - indentSpacerMm}mm` }}
      >
        {prefixLabel}
      </span>
      <span
        className={cn(
          "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
          fillOnly && "border-transparent",
        )}
        style={{ width: "38.5mm" }}
      >
        {witness.name || "\u00A0"}
      </span>
      <span
        className={cn(
          "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
          fillOnly && "invisible",
        )}
        style={{ width: "7.0mm" }}
      >
        អាយុ
      </span>
      <span
        className={cn(
          "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
          fillOnly && "border-transparent",
        )}
        style={{ width: "14.5mm" }}
      >
        {witness.age || "\u00A0"}
      </span>
      <span
        className={cn(
          "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
          fillOnly && "invisible",
        )}
        style={{ width: "23.0mm" }}
      >
        ឆ្នាំ ទីលំនៅៗឃុំ
      </span>
      <span
        className={cn(
          "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible pr-2",
          fillOnly && "border-transparent",
        )}
        style={{ width: "22.5mm" }}
      >
        {witness.commune || "\u00A0"}
      </span>
      <span
        className={cn(
          "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
          fillOnly && "invisible",
        )}
        style={{ width: "8.0mm" }}
      >
        ស្រុក
      </span>
      <span
        className={cn(
          "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
          fillOnly && "border-transparent",
        )}
        style={{ width: "17.5mm" }}
      >
        {witness.district || "\u00A0"}
      </span>
      <span
        className={cn(
          "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
          fillOnly && "invisible",
        )}
        style={{ width: "8.5mm" }}
      >
        ខេត្ត
      </span>
      <span
        className={cn(
          "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
          fillOnly && "border-transparent",
        )}
        style={{ width: "13.0mm" }}
      >
        {witness.province || "\u00A0"}
      </span>
    </div>
  );
}

export function FinalSaleDeedPrint({
  data,
  paperSize = "original",
  fillOnly = false,
}: FinalSaleDeedPrintProps) {
  const isOriginal = paperSize === "original";
  const leftBase = isOriginal ? 10 : 17.5; // mm from left edge
  const contentWidth = 175; // mm content width matching preprinted paper

  // Ensure 6 rows for Page 2 parcel table
  const rows = [...(data.parcelRows || [])];
  while (rows.length < 6) {
    rows.push({
      indexOrSheet: "",
      area: "",
      landType: "",
      boundaryNorth: "",
      boundarySouth: "",
      boundaryEast: "",
      boundaryWest: "",
      encumbrance: "",
    });
  }

  return (
    <div
      id="printable-document"
      className="printable-area print:p-0 print:m-0 flex flex-col items-center gap-6"
    >
      {/* ═══════════════════════════════════════════════════════════════════════
          PAGE 1 (សន្លឹកទី ១)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section
        className={cn(
          "custom-sheet a4-sheet bg-white text-black shadow-md print:shadow-none print:border-none relative font-battambang text-[15px] leading-normal print:overflow-visible",
          isOriginal ? "w-[195mm] h-[297mm]" : "w-[210mm] h-[297mm]",
        )}
        style={{
          width: isOriginal ? "195mm" : "210mm",
          height: "297mm",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        {/* Left: អ្នកតែងលិខិត */}
        <div
          className="absolute"
          style={{
            top: "12.5mm",
            left: `${leftBase}mm`,
            width: "50mm",
          }}
        >
          <div
            className={cn(
              "text-blue-900 text-[15px] text-black whitespace-nowrap overflow-visible",
              fillOnly && "invisible",
            )}
          >
            អ្នកតែងលិខិត
          </div>
        </div>

        {/* Left: លេខ................... */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "28.5mm",
            left: `${leftBase}mm`,
            width: "55mm",
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "font-semibold mr-1.5 shrink-0 text-[15px]",
              fillOnly && "invisible",
            )}
          >
            លេខ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 flex-1 text-center text-blue-900 text-[15px] px-1 pb-[1px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
          >
            {data.drafterRefNo || "\u00A0"}
          </span>
        </div>

        {/* Center: លក់ផ្តាច់ / VENTE DEFINITIVE */}
        <div
          className="absolute text-center"
          style={{
            top: "11.5mm",
            left: `${leftBase + 55}mm`,
            width: "65mm",
          }}
        >
          <h1
            className={cn(
              "font-moul text-[19px] tracking-wide text-black font-normal",
              fillOnly && "invisible",
            )}
          >
            លក់ផ្តាច់
          </h1>
          <h2
            className={cn(
              "font-sans text-blue-900 text-[15px] tracking-[0.22em] text-black mt-1.5",
              fillOnly && "invisible",
            )}
          >
            VENTE DEFINITIVE
          </h2>
        </div>

        {/* Right: Box ក្រដាសពុម្ពលេខ ៦ / ទីទុកឯកសារ */}
        <div
          className="absolute flex justify-end"
          style={{
            top: "6.0mm",
            left: `${leftBase + 122}mm`,
            width: "53mm",
          }}
        >
          <div
            className={cn(
              "w-[145px] h-[64px] border-l-2 border-b-2 border-black p-2 flex flex-col justify-start text-left bg-transparent relative after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:right-0 after:border-b-2 after:border-black",
              fillOnly && "border-transparent after:border-transparent",
            )}
          >
            <div
              className={cn(
                "font-semibold text-[15px] text-black leading-tight",
                fillOnly && "invisible",
              )}
            >
              ក្រដាសពុម្ពលេខ {data.paperNo || "6"}
            </div>
            <div
              className={cn(
                "font-medium text-[12px] text-black mt-1 leading-tight",
                fillOnly && "invisible",
              )}
            >
              ទីទុកឯកសារ
            </div>
          </div>
        </div>

        {/* ─── Seller Section (អ្នកលក់) ─── */}
        {/* Seller Line 1 (Y ≈ 41.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "41.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "font-semibold shrink-0 text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "20.5mm" }}
          >
            អ្នកលក់-ឈ្មោះ:
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "51.5mm" }}
          >
            {data.seller.name || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "8.5mm" }}
          >
            អាយុ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "19.5mm" }}
          >
            {data.seller.age || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "10.0mm" }}
          >
            ឆ្នាំ ជាតិ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "17.5mm" }}
          >
            {data.seller.nationality || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "17.0mm" }}
          >
            ទីលំនៅៗភូមិ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "26.5mm" }}
          >
            {data.seller.village || "\u00A0"}
          </span>
        </div>

        {/* Seller Line 2: ឃុំ... ស្រុក... ខេត្ត... (Y ≈ 50.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "50.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span style={{ width: "15.0mm" }} />
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ឃុំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "52.0mm" }}
          >
            {data.seller.commune || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "8.0mm" }}
          >
            ស្រុក
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "44.5mm" }}
          >
            {data.seller.district || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ខេត្ត
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "45.5mm" }}
          >
            {data.seller.province || "\u00A0"}
          </span>
        </div>

        {/* Seller Line 3: Optional 2nd Seller Info (Y ≈ 61.0mm) */}
        {data.sellerExtraLine && (
          <div
            className="absolute flex items-baseline text-[15px] text-blue-900 text-black pl-4 leading-normal overflow-visible"
            style={{
              top: "61.0mm",
              left: `${leftBase}mm`,
              width: `${contentWidth}mm`,
              height: "8mm",
            }}
          >
            <span className="whitespace-nowrap overflow-visible">
              {data.sellerExtraLine}
            </span>
          </div>
        )}

        {/* Seller Line 4: Stacked IDs & Capacity Text (Y ≈ 70.5mm) */}
        {(data.seller1IdNumber ||
          data.seller2IdNumber ||
          data.sellerCapacityText ||
          data.sellerCapacityNote) && (
          <div
            className="absolute flex items-center justify-between text-black leading-normal overflow-visible"
            style={{
              top: "70.5mm",
              left: `${leftBase}mm`,
              width: `${contentWidth}mm`,
              height: "10mm",
            }}
          >
            <div className="flex items-center overflow-visible">
              {data.seller1IdNumber ? (
                <IdCardStacked
                  prefix="(១) អត្ត:"
                  idNumber={data.seller1IdNumber}
                  date={data.seller1IdDate}
                  fillOnly={fillOnly}
                />
              ) : (
                <span />
              )}
            </div>
            <div className="flex-1 text-center px-2 overflow-visible">
              <span className="text-blue-900 text-[13px] text-black whitespace-nowrap overflow-visible">
                {(
                  data.sellerCapacityText ||
                  (data.sellerCapacityNote
                    ? data.sellerCapacityNote
                    : "- បំពេញកិច្ចនូវទ្រព្យរួមជាម្ចាស់សិទ្ធិអវិភាគ")
                ).replace(/^[•·]\s*/, "- ")}
              </span>
            </div>
            <div className="flex justify-end overflow-visible">
              {data.seller2IdNumber ? (
                <IdCardStacked
                  prefix="(២) អត្ត:"
                  idNumber={data.seller2IdNumber}
                  date={data.seller2IdDate}
                  fillOnly={fillOnly}
                />
              ) : (
                <span />
              )}
            </div>
          </div>
        )}

        {/* ─── Clause 1: សុខចិត្តព្រមលក់ដាច់ឥតមានសញ្ញាអ្វីឡើយ (Y ≈ 83.5mm) ─── */}
        <div
          className="absolute text-center overflow-visible"
          style={{
            top: "83.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
          }}
        >
          <span
            className={cn(
              "font-moul text-[15px] text-black tracking-wide font-normal whitespace-nowrap overflow-visible",
              fillOnly && "invisible",
            )}
          >
            សុខចិត្តព្រមលក់ដាច់ឥតមានសញ្ញាអ្វីឡើយ
          </span>
        </div>

        {/* ─── Buyer Section (អ្នកទិញ) ─── */}
        {/* Buyer Line 1 (Y ≈ 115.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "115.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "font-semibold shrink-0 text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "21.5mm" }}
          >
            អ្នកទិញ-ឈ្មោះ:
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "51.0mm" }}
          >
            {data.buyer.name || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            អាយុ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "21.5mm" }}
          >
            {data.buyer.age || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "10.0mm" }}
          >
            ឆ្នាំ ជាតិ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "16.5mm" }}
          >
            {data.buyer.nationality || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "19.5mm" }}
          >
            ទីលំនៅៗភូមិ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "28.0mm" }}
          >
            {data.buyer.village || "\u00A0"}
          </span>
        </div>

        {/* Buyer Line 2: ឃុំ... ស្រុក... ខេត្ត... (Y ≈ 123.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "123.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span style={{ width: "15.0mm" }} />
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ឃុំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "52.0mm" }}
          >
            {data.buyer.commune || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "8.0mm" }}
          >
            ស្រុក
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "44.5mm" }}
          >
            {data.buyer.district || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px]",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ខេត្ត
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "45.5mm" }}
          >
            {data.buyer.province || "\u00A0"}
          </span>
        </div>

        {/* Buyer Line 3: IDs, Capacity, Status (Y ≈ 136.5mm) */}
        <div
          className="absolute flex items-center justify-between text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "136.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "10mm",
          }}
        >
          {/* Left: អត្រានុកូលដ្ឋាន + Buyer ID */}
          <div className="flex items-center gap-2 overflow-visible">
            <span
              className={cn(
                "text-blue-900 text-[15px] text-black border-b border-black pb-[1px] shrink-0 mr-1 whitespace-nowrap",
                fillOnly && "invisible",
              )}
            >
              អត្រានុកូលដ្ឋាន
            </span>
            {data.buyerIdNumber ? (
              <IdCardStacked
                prefix="អត្ត:"
                idNumber={data.buyerIdNumber}
                date={data.buyerIdDate}
                fillOnly={fillOnly}
              />
            ) : null}
          </div>

          {/* Center: Capacity Text */}
          <div className="flex-1 text-center px-2 overflow-visible">
            <span className="text-blue-900 text-[13px] text-black whitespace-nowrap overflow-visible">
              {(
                data.buyerCapacityText ||
                (data.buyerCapacityNote && !data.buyerIdNumber
                  ? data.buyerCapacityNote
                  : "- បំពេញកិច្ចនូវទ្រព្យផ្ទាល់ខ្លួន")
              ).replace(/^[•·]\s*/, "- ")}
            </span>
          </div>

          {/* Right: Status / Divorced Note */}
          <div className="flex justify-end overflow-visible">
            {data.buyerStatusText ? (
              <span className="text-[13.5px] text-blue-900 text-black whitespace-nowrap overflow-visible">
                {data.buyerStatusText}
              </span>
            ) : (
              <span />
            )}
          </div>
        </div>

        {/* ─── Civil Status 2-Column Table (ប្ដី | ប្រពន្ធ) ─── */}
        {/* Header: ប្ដី | ប្រពន្ធ (Y ≈ 154.5mm) */}
        <div
          className="absolute flex items-center text-[13px] overflow-visible"
          style={{
            top: "154.5mm",
            left: `${leftBase}mm`,
            width: "52.0mm",
          }}
        >
          <span style={{ width: "6.0mm" }} />
          <div style={{ width: "20.5mm" }} className="text-center">
            <span
              className={cn(
                "text-blue-900 text-black text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "invisible",
              )}
            >
              ប្ដី
            </span>
          </div>
          <div
            className={cn(
              "w-px h-3.5 bg-black/80 shrink-0",
              fillOnly && "bg-transparent",
            )}
          />
          <div style={{ width: "23.0mm" }} className="text-center">
            <span
              className={cn(
                "text-blue-900 text-black text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "invisible",
              )}
            >
              ប្រពន្ធ
            </span>
          </div>
        </div>

        {/* Row 1: ឆ្នាំកំណើត (Y ≈ 160.5mm) */}
        <div
          className="absolute flex items-baseline text-[13px] leading-normal overflow-visible text-black"
          style={{
            top: "154.5mm",
            left: `${leftBase}mm`,
            width: "52.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "17.5mm" }}
          >
            ឆ្នាំកំណើត
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "9.0mm" }}
          >
            {data.husband.birthYear || "\u00A0"}
          </span>
          <div
            className={cn(
              "w-px h-3 bg-black/80 shrink-0",
              fillOnly && "bg-transparent",
            )}
          />
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "23.0mm" }}
          >
            {data.wife.birthYear || "\u00A0"}
          </span>
        </div>

        {/* Row 2: ឃុំ (Y ≈ 166.5mm) */}
        <div
          className="absolute flex items-baseline text-[13px] leading-normal overflow-visible text-black"
          style={{
            top: "160.5mm",
            left: `${leftBase}mm`,
            width: "52.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "5.5mm" }}
          >
            ឃុំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "21.0mm" }}
          >
            {data.husband.birthCommune || "\u00A0"}
          </span>
          <div
            className={cn(
              "w-px h-3 bg-black/80 shrink-0",
              fillOnly && "bg-transparent",
            )}
          />
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "23.0mm" }}
          >
            {data.wife.birthCommune || "\u00A0"}
          </span>
        </div>

        {/* Row 3: ឪពុក (Y ≈ 173.0mm) */}
        <div
          className="absolute flex items-baseline text-[13px] leading-normal overflow-visible text-black"
          style={{
            top: "167.0mm",
            left: `${leftBase}mm`,
            width: "52.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ឪពុក
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "19.5mm" }}
          >
            {data.husband.fatherName || "\u00A0"}
          </span>
          <div
            className={cn(
              "w-px h-3 bg-black/80 shrink-0",
              fillOnly && "bg-transparent",
            )}
          />
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "23.0mm" }}
          >
            {data.wife.fatherName || "\u00A0"}
          </span>
        </div>

        {/* Row 4: ម្តាយ (Y ≈ 179.0mm) */}
        <div
          className="absolute flex items-baseline text-[13px] leading-normal overflow-visible text-black"
          style={{
            top: "173.0mm",
            left: `${leftBase}mm`,
            width: "52.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "7.0mm" }}
          >
            ម្តាយ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "19.5mm" }}
          >
            {data.husband.motherName || "\u00A0"}
          </span>
          <div
            className={cn(
              "w-px h-3 bg-black/80 shrink-0",
              fillOnly && "bg-transparent",
            )}
          />
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "23.0mm" }}
          >
            {data.wife.motherName || "\u00A0"}
          </span>
        </div>

        {/* Row 5: សំបុត្រអាពាហ៍ពិពាហ៍លេខ (Y ≈ 184.5mm) */}
        <div
          className="absolute flex items-baseline text-[13.5px] leading-normal overflow-visible text-black"
          style={{
            top: "184.5mm",
            left: `${leftBase}mm`,
            width: "60.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "28.0mm" }}
          >
            សំបុត្រអាពាហ៍ពិពាហ៍លេខ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "32.0mm" }}
          >
            {data.marriageCert.certNo || "\u00A0"}
          </span>
        </div>

        {/* Row 6: ចុះថ្ងៃ... ឃុំ... (Y ≈ 190.0mm) */}
        <div
          className="absolute flex items-baseline text-[13.5px] leading-normal overflow-visible text-black"
          style={{
            top: "190.0mm",
            left: `${leftBase}mm`,
            width: "60.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-left text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "8.5mm" }}
          >
            ចុះថ្ងៃ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "16.5mm" }}
          >
            {data.marriageCert.certDate || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "5.5mm" }}
          >
            ឃុំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "29.5mm" }}
          >
            {data.marriageCert.certCommune || "\u00A0"}
          </span>
        </div>

        {/* Row 7: ... ស្រុក (Y ≈ 195.5mm) */}
        <div
          className="absolute flex items-baseline text-[13.5px] leading-normal overflow-visible text-black"
          style={{
            top: "195.5mm",
            left: `${leftBase}mm`,
            width: "60.0mm",
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "border-b border-dotted border-black/85",
              fillOnly && "border-transparent",
            )}
            style={{ width: "22.5mm" }}
          />
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "7.5mm" }}
          >
            ស្រុក
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "30.0mm" }}
          >
            {data.marriageCert.certDistrict || "\u00A0"}
          </span>
        </div>

        {/* ─── Clause 2: សុខចិត្តព្រមទិញជាស្រេចឥតមានលក្ខខណ្ឌអ្វីឡើយ (Y ≈ 200.5mm) ─── */}
        <div
          className="absolute text-center overflow-visible"
          style={{
            top: "200.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
          }}
        >
          <span
            className={cn(
              "font-moul text-[15px] text-black tracking-wide font-normal whitespace-nowrap overflow-visible",
              fillOnly && "invisible",
            )}
          >
            សុខចិត្តព្រមទិញជាស្រេចឥតមានលក្ខខណ្ឌអ្វីឡើយ
          </span>
        </div>

        {/* ─── Sale Price Section (តម្លៃជាប្រាក់) ─── */}
        {/* Price Line 1 (Y ≈ 206.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "210mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "font-semibold shrink-0 text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "14.0mm" }}
          >
            តម្លៃជាប្រាក់
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: `${contentWidth - 24.0}mm` }}
          >
            {data.priceKhmer || data.priceNumber || "\u00A0"}
          </span>
        </div>

        {/* Price Line 2: Continued Dotted Line (Y ≈ 214.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "214.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: `${contentWidth}mm` }}
          >
            {data.priceKhmer && data.priceNumber ? data.priceNumber : "\u00A0"}
          </span>
        </div>

        {/* ─── Bottom Section: Taxes & Fees (Left) & Original Receipt (Right) ─── */}
        {/* Bottom Line 1: តែមប្រី / បានទទួលសំបុត្រដើម (Y ≈ 230.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "230.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "98.0mm" }}
          >
            <span style={{ width: "16.0mm" }} />
            <span
              className={cn(
                "font-medium shrink-0 text-[15px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "14.0mm" }}
            >
              តែមប្រី
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "22.0mm" }}
            >
              {data.stampFee || "\u00A0"}
            </span>
          </div>

          <div
            className="flex justify-center overflow-visible"
            style={{ width: "77.0mm", paddingLeft: "10.0mm" }}
          >
            <span
              className={cn(
                "text-blue-900 text-[15px] text-black whitespace-nowrap overflow-visible",
                fillOnly && "invisible",
              )}
            >
              បានទទួលសំបុត្រដើម
            </span>
          </div>
        </div>

        {/* Bottom Line 2: ប្រថាប់ត្រា... / នៅថ្ងៃ... (Y ≈ 240.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "240.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "102.5mm" }}
          >
            <span
              className={cn(
                "font-medium shrink-0 text-[13px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "15.0mm" }}
            >
              ប្រថាប់ត្រា
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[12px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "20.0mm" }}
            >
              {data.registrationFee || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "21.5mm" }}
            >
              បង្កាន់ដៃលេខ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "17.0mm" }}
            >
              {data.taxReceiptNo || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "9.0mm" }}
            >
              ចុះថ្ងៃ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "20.0mm" }}
            >
              {data.taxReceiptDate || "\u00A0"}
            </span>
          </div>

          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "72.5mm" }}
          >
            <span style={{ width: "14.0mm" }} />
            <span
              className={cn(
                "font-medium shrink-0 text-[15px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "12.0mm" }}
            >
              នៅថ្ងៃ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "46.5mm" }}
            >
              {data.receivedDate || "\u00A0"}
            </span>
          </div>
        </div>

        {/* Bottom Line 3: រង្វាន់លិខិត... / ឈ្មោះ... (Y ≈ 249.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "249.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "98.0mm" }}
          >
            <span
              className={cn(
                "font-medium shrink-0 text-[13px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "16.5mm" }}
            >
              រង្វាន់លិខិត
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "25.0mm" }}
            >
              {data.cadastralFee || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "3.0mm" }}
            >
              ដ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "23.0mm" }}
            >
              {data.cadastralFeeD1 || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "3.0mm" }}
            >
              ដ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "27.5mm" }}
            >
              {data.cadastralFeeD2 || "\u00A0"}
            </span>
          </div>

          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "77.0mm" }}
          >
            <span style={{ width: "18.5mm" }} />
            <span
              className={cn(
                "font-medium shrink-0 text-[15px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "12.0mm" }}
            >
              ឈ្មោះ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "46.5mm" }}
            >
              {data.receiverName || "\u00A0"}
            </span>
          </div>
        </div>

        {/* Bottom Line 4: ប.ស.អ... / ផ្តិតមេដៃស្តាំ (Y ≈ 257.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "257.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "98.0mm" }}
          >
            <span
              className={cn(
                "font-medium shrink-0 text-[13px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "16.5mm" }}
            >
              ប.ស.អ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13.5px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "25.0mm" }}
            >
              {data.surveyFee || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "3.0mm" }}
            >
              ដ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "23.0mm" }}
            >
              {data.surveyFeeD1 || "\u00A0"}
            </span>
            <span
              className={cn(
                "font-medium shrink-0 text-center text-[12px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "3.0mm" }}
            >
              ដ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[13px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "27.5mm" }}
            >
              {data.surveyFeeD2 || "\u00A0"}
            </span>
          </div>

          <div
            className="flex justify-center overflow-visible"
            style={{ width: "77.0mm", paddingLeft: "10.0mm" }}
          >
            <span
              className={cn(
                "font-medium text-[13px] text-black whitespace-nowrap",
                fillOnly && "invisible",
              )}
            >
              ផ្តិតមេដៃស្តាំ
            </span>
          </div>
        </div>

        {/* Bottom Line 5: បូករួម... (Y ≈ 265.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "265.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <div
            className="flex items-baseline overflow-visible"
            style={{ width: "98.0mm" }}
          >
            <span
              className={cn(
                "font-medium shrink-0 text-[15px] whitespace-nowrap",
                fillOnly && "invisible",
              )}
              style={{ width: "16.5mm" }}
            >
              បូករួម
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
                fillOnly && "border-transparent",
              )}
              style={{ width: "45.0mm" }}
            >
              {data.totalFee || "\u00A0"}
            </span>
          </div>
        </div>

        {/* Thumbprint Placeholder Box at bottom right */}
        <div
          className="absolute flex justify-center items-center"
          style={{
            top: "263.5mm",
            left: `${leftBase + 124.0}mm`,
            width: "35mm",
            height: "22mm",
          }}
        >
          <div
            className={cn(
              "w-8 h-10 border border-dashed border-black/30 rounded",
              fillOnly && "border-transparent",
            )}
          />
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          PAGE 2 (សន្លឹកទី ២)
      ═══════════════════════════════════════════════════════════════════════ */}
      <section
        className={cn(
          "custom-sheet a4-sheet bg-white text-black shadow-md print:shadow-none print:border-none relative font-battambang text-[15px] leading-none print:overflow-visible",
          isOriginal ? "w-[195mm] h-[297mm]" : "w-[210mm] h-[297mm]",
        )}
        style={{
          width: isOriginal ? "195mm" : "210mm",
          height: "297mm",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        {/* Page 2 Top Line: ក្បាលដី និងអចលនវត្ថុ... (Y ≈ 11.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-none text-black"
          style={{
            top: "11mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "8mm",
          }}
        >
          <span
            className={cn(
              "font-semibold shrink-0 mr-1 text-[15px]",
              fillOnly && "invisible",
            )}
          >
            ក្បាលដី និងអចលនវត្ថុ ដូចមានខាងក្រោមនេះ នៅក្នុងឃុំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 flex-1 px-1 text-center text-blue-900 pb-[1px] text-[15px]",
              fillOnly && "border-transparent",
            )}
          >
            {data.propertyCommune || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-semibold mx-2 shrink-0 text-[15px]",
              fillOnly && "invisible",
            )}
          >
            ស្រុក
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 flex-1 px-1 text-center text-blue-900 pb-[1px] text-[15px]",
              fillOnly && "border-transparent",
            )}
          >
            {data.propertyDistrict || "\u00A0"}
          </span>
        </div>

        {/* ─── 7-Column Cadastral Table (Y ≈ 20.0mm to 114.5mm) ─── */}
        <div
          className={cn(
            "absolute border border-black font-battambang overflow-hidden",
            fillOnly && "border-transparent",
          )}
          style={{
            top: "26.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "94.5mm",
          }}
        >
          <table className="w-full h-full border-collapse text-[12px] leading-tight">
            <thead>
              <tr
                className={cn(
                  "border-b border-black text-center text-blue-900 bg-neutral-50/50 h-[9.5mm]",
                  fillOnly && "border-transparent",
                )}
              >
                <th
                  rowSpan={2}
                  className={cn(
                    "w-[18%] border-r border-black p-0.5 align-middle text-[12px]",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  លេខរៀងនិងលេខផែនទី
                  <br />
                  ឬលេខបណ្ណឹង
                </th>
                <th
                  rowSpan={2}
                  className={cn(
                    "w-[9%] border-r border-black p-0.5 align-middle text-[12px]",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ទំហំ
                </th>
                <th
                  rowSpan={2}
                  className={cn(
                    "w-[12%] border-r border-black p-0.5 align-middle text-[12px] ",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ប្រភេទដី
                </th>
                <th
                  colSpan={4}
                  className={cn(
                    "w-[42%] border-r border-black p-0.5 align-middle border-b text-[12px]",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ព្រំប្រទល់
                </th>
                <th
                  rowSpan={2}
                  className={cn(
                    "w-[14%] p-0.5 align-middle text-[12px]",
                    fillOnly && "invisible",
                  )}
                >
                  បន្ទុកដែលជាប់
                  <br />
                  ទូទាំងអចលនវត្ថុ
                </th>
              </tr>
              <tr
                className={cn(
                  "border-b border-black text-center font-semibold text-[11px] h-[8.5mm]",
                  fillOnly && "border-transparent",
                )}
              >
                <th
                  className={cn(
                    "w-[10.5%] border-r border-black p-0.5",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ខាងជើង
                </th>
                <th
                  className={cn(
                    "w-[10.5%] border-r border-black p-0.5",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ខាងត្បូង
                </th>
                <th
                  className={cn(
                    "w-[10.5%] border-r border-black p-0.5",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ខាងកើត
                </th>
                <th
                  className={cn(
                    "w-[10.5%] border-r border-black p-0.5",
                    fillOnly && "border-transparent invisible",
                  )}
                >
                  ខាងលិច
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={idx}
                  className={cn(
                    "h-[12.7mm] border-b border-black last:border-b-0 text-blue-900",
                    fillOnly && "border-transparent",
                  )}
                >
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle truncate max-w-[120px] text-[13px]",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {formatCadastralCell(row.indexOrSheet)}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle truncate max-w-[50px] text-[13px] pl-2",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {row.area || ""}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle truncate max-w-[65px] text-[13px] pl-7",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {row.landType || ""}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle text-[13px] max-w-[65px]",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {formatCadastralCell(row.boundaryNorth)}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle text-[13px] max-w-[65px]",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {formatCadastralCell(row.boundarySouth)}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle text-[13px] max-w-[65px]",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {formatCadastralCell(row.boundaryEast)}
                  </td>
                  <td
                    className={cn(
                      "border-r border-black px-1 text-center align-middle text-[13px] max-w-[65px]",
                      fillOnly && "border-transparent",
                    )}
                  >
                    {formatCadastralCell(row.boundaryWest)}
                  </td>
                  <td className="px-1 text-center align-middle text-[13px] truncate max-w-[75px]">
                    {row.encumbrance || ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ─── Certification Section (Y ≈ 127.0mm to 180mm) ─── */}
        {/* Line 1: ធ្វើជាពីរច្បាប់ ថ្ងៃ... ខែ... ឆ្នាំ... នៅចំពោះមុខយើង... (Y ≈ 127.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-none overflow-visible text-black"
          style={{
            top: "127.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "font-medium shrink-0 text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "28.0mm" }}
          >
            ធ្វើជាពីរច្បាប់ ថ្ងៃ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
            style={{ width: "34.0mm" }}
          >
            {data.contractDateDay || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "5.0mm" }}
          >
            ខែ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible pl-8",
              fillOnly && "border-transparent",
            )}
            style={{ width: "14.5mm" }}
          >
            {data.contractDateMonth || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "6.0mm" }}
          >
            ឆ្នាំ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible pl-8",
              fillOnly && "border-transparent",
            )}
            style={{ width: "14.5mm" }}
          >
            {data.contractDateYear || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 text-center text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
            style={{ width: "24.0mm" }}
          >
            នៅចំពោះមុខយើង
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 text-center text-blue-900 pb-[1px] text-[15px]",
              fillOnly && "border-transparent",
            )}
            style={{ width: "49.0mm" }}
          >
            {"\u00A0"}
          </span>
        </div>

        {/* Line 2: [Officer Title] (Left 37%) | បានឃើញឈ្មោះ (Center 15%) | [Seller Verified Names] (Right 48%) (Y ≈ 134.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-none overflow-visible text-black"
          style={{
            top: "134.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "border-b border-dotted border-black/85 w-[37%] px-1 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
          >
            {data.officialTitleAndName || "\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 w-[15%] text-center text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
          >
            បានឃើញឈ្មោះ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 w-[48%] px-1 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
          >
            {data.sellerVerifiedNames || "\u00A0"}
          </span>
        </div>

        {/* Line 3: Blank dotted line (Left 37%) | និងឈ្មោះ (Center 10%) | [Buyer Verified Names] (Right 53%) (Y ≈ 142.0mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-none overflow-visible text-black"
          style={{
            top: "142.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "7mm",
          }}
        >
          <span
            className={cn(
              "border-b border-dotted border-black/85 w-[37%] px-1 text-center pb-[1px] text-[15px]",
              fillOnly && "border-transparent",
            )}
          >
            {"\u00A0"}
          </span>
          <span
            className={cn(
              "font-medium shrink-0 w-[10%] text-center text-[15px] whitespace-nowrap",
              fillOnly && "invisible",
            )}
          >
            និងឈ្មោះ
          </span>
          <span
            className={cn(
              "border-b border-dotted border-black/85 w-[53%] px-1 text-center text-blue-900 pb-[1px] text-[15px] whitespace-nowrap overflow-visible",
              fillOnly && "border-transparent",
            )}
          >
            {data.buyerVerifiedNames || "\u00A0"}
          </span>
        </div>

        {/* Line 4: Dotted line before legal clause (Y ≈ 148.5mm) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-none text-black"
          style={{
            top: "148.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "6mm",
          }}
        >
          <span
            className={cn(
              "border-b border-dotted border-black/85 w-full",
              fillOnly && "border-transparent",
            )}
          />
        </div>

        {/* Legal Clause Paragraph (Y ≈ 152.5mm) */}
        <div
          className="absolute text-justify leading-[1.85] text-[13.5px] text-black"
          style={{
            top: "152.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
          }}
        >
          <p className={cn(fillOnly && "invisible")}>
            ដែលយើងបានសួរបញ្ជាក់ដល់សាមីខ្លួនទាំងនេះ
            ឃើញថាពិតប្រាកដជាសាមីខ្លួនដែលជាភាគីត្រឹមត្រូវតាមសេចក្តីលិខិតនេះ
            ហើយយើងបានអាន សេចក្តីលិខិតទាំងស្រុងដោយឮក្បោះក្បាយឱ្យភាគីស្តាប់
            គូភាគីបានទទួលយល់ព្រមថាតាមត្រឹមត្រូវ
            និងចុះហត្ថលេខានៅខាងក្រោមសេចក្តីលិខិតនេះ ឬផ្តិតមេដៃហើយ ។
          </p>
        </div>

        {/* ─── Witnesses Section (សាក្សី) ─── */}
        {/* Witness Header Row: Witness 1 ID (Left) | Text (Center) | Witness 2 ID (Right) (Y ≈ 197.0mm) */}
        {/* Note: prefix="អត្ត:" is always visible for both witnesses */}
        <div
          className="absolute flex justify-between items-center text-[12px] leading-none"
          style={{
            top: "194.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "10mm",
          }}
        >
          <div className="w-[30%] flex justify-start">
            {data.witness1IdNumber ? (
              <IdCardStacked
                prefix="អត្ត:"
                idNumber={data.witness1IdNumber}
                date={data.witness1IdDate}
                fillOnly={fillOnly}
              />
            ) : data.witness1IdCard ? (
              <span className="text-[12px] text-blue-900 text-black">
                {data.witness1IdCard}
              </span>
            ) : null}
          </div>

          <div
            className={cn(
              "w-[40%] text-center text-blue-900 text-[15px] text-black whitespace-nowrap",
              fillOnly && "invisible",
            )}
          >
            បានអានសេចក្តីនៃលិខិតនេះឱ្យគូភាគីស្តាប់ចំពោះមុខ
          </div>

          <div className="w-[30%] flex justify-end">
            {data.witness2IdNumber ? (
              <IdCardStacked
                prefix="អត្ត:"
                idNumber={data.witness2IdNumber}
                date={data.witness2IdDate}
                fillOnly={fillOnly}
              />
            ) : data.witness2IdCard ? (
              <span className="text-[12px] text-blue-900 text-black">
                {data.witness2IdCard}
              </span>
            ) : null}
          </div>
        </div>

        {/* Witness Line 1 (Y ≈ 214.5mm) & Witness Line 2 (Y ≈ 222.0mm) */}
        <WitnessLineRow
          topMm="212.5mm"
          leftBase={leftBase}
          contentWidth={contentWidth}
          prefixLabel="សាក្សី - ឈ្មោះ"
          witness={data.witness1}
          fillOnly={fillOnly}
        />
        <WitnessLineRow
          topMm="220.5mm"
          leftBase={leftBase}
          contentWidth={contentWidth}
          prefixLabel="ឈ្មោះ"
          indentSpacerMm={12.0}
          witness={data.witness2}
          fillOnly={fillOnly}
        />

        {/* Thumbprint & Certification Registration Number (Y ≈ 229.5mm) */}
        <div
          className="absolute flex justify-between items-baseline text-[15px] leading-none text-black"
          style={{
            top: "229.5mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
            height: "8mm",
          }}
        >
          <span
            className={cn("font-medium text-[15px]", fillOnly && "invisible")}
          >
            ផ្តិតមេដៃស្តាំ
          </span>
          <div className="flex items-baseline">
            <span
              className={cn(
                "font-medium shrink-0 mr-1 text-[15px]",
                fillOnly && "invisible",
              )}
            >
              បញ្ជាក់ចុះលេខ
            </span>
            <span
              className={cn(
                "border-b border-dotted border-black/85 w-28 px-1 text-center text-blue-900 pb-[1px] text-[15px]",
                fillOnly && "border-transparent",
              )}
            >
              {data.certRegistrationNo || "\u00A0"}
            </span>
          </div>
        </div>

        {/* ─── Footer Signatures Section (Page 2) ─── */}
        {/* 1. Header Labels (Y ≈ 236.0mm) */}
        <div
          className="absolute flex items-start text-center text-[15px] leading-tight text-black"
          style={{
            top: "236.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
          }}
        >
          <div className="w-[24%] text-center">
            <span
              className={cn(
                "text-blue-900 text-[15px] text-black",
                fillOnly && "invisible",
              )}
            >
              អ្នកលក់
            </span>
          </div>
          <div className="w-[18%] text-center">
            <span
              className={cn(
                "text-blue-900 text-[15px] text-black",
                fillOnly && "invisible",
              )}
            >
              អ្នកទិញ
            </span>
          </div>
          <div className="w-[28%] text-center">
            <span
              className={cn(
                "text-blue-900 text-[15px] text-black",
                fillOnly && "invisible",
              )}
            >
              សាក្សី
            </span>
          </div>
          <div className="w-[30%] text-center">
            <span
              className={cn(
                "text-blue-900 text-[13px] text-black block",
                fillOnly && "invisible",
              )}
            >
              ហត្ថលេខានិងត្រាត្រឹមត្រូវដែលបញ្ជាក់
            </span>
          </div>
        </div>

        {/* 2. Printed Signature Names at the BOTTOM (Y ≈ 274.0mm) */}
        {/* Aligned squarely under each physical paper column (24% / 18% / 28% / 30%) */}
        <div
          className="absolute flex items-baseline text-[15px] leading-normal overflow-visible text-black"
          style={{
            top: "288.0mm",
            left: `${leftBase}mm`,
            width: `${contentWidth}mm`,
          }}
        >
          {/* Seller Names: width 24% matching header column */}
          <div className="w-[20%] text-center overflow-visible">
            <span className="text-[15px] text-blue-900 text-black tracking-wide whitespace-nowrap overflow-visible">
              {data.sellerSignatureNames || "ស៊ិន វិសិដ្ឋ   ស៊ិន ស៊ីថាវាត"}
            </span>
          </div>

          {/* Buyer Name: width 18% matching header column */}
          <div className="w-[16%] text-center overflow-visible">
            <span className="text-[15px] text-blue-900 text-black tracking-wide whitespace-nowrap overflow-visible">
              {data.buyerSignatureNames || "ជង់ វិធូរ"}
            </span>
          </div>

          {/* Witness Names: width 28% matching header column */}
          <div className="w-[24%] text-center overflow-visible">
            <span className="text-[15px] text-blue-900 text-black tracking-wide whitespace-nowrap overflow-visible">
              {data.witnessSignatureNames || "យុន សុផារ័ត្ន   សុង សឿន"}
            </span>
          </div>

          {/* Officer Stamp Area: width 30% matching header column */}
          <div className="w-[30%] text-center">
            <span>{"\u00A0"}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
