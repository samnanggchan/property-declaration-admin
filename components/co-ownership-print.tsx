"use client";

import * as React from "react";
import { A4Page } from "@/components/a4-page";
import { TYPE } from "@/components/print-typography";
import { cn } from "@/lib/utils";
import { CoOwner, CoOwnership, yearOf } from "@/lib/co-ownership-types";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { parseDatePartsKh } from "@/lib/transfer-to-final-sale-deed";
import {
  D,
  KH_INDEX,
  KingdomHeader,
  L,
  PAGE,
  ROW,
  W,
  cityLabel,
  lunarParts,
  OwnerThumbprints,
} from "@/components/co-ownership-print-parts";
import { RepresentativePage } from "@/components/co-ownership-representative-print";
import { PropertyTypePage } from "@/components/co-ownership-property-type-print";
import { formatFraction, formatShare } from "@/lib/transfer-application-types";
import type {
  CoOwnershipDocument,
  CoOwnershipDocumentId,
} from "@/lib/co-ownership-documents";

function OwnerRows({
  o,
  index,
  compact,
}: {
  o: CoOwner;
  index: number;
  compact: boolean;
}) {
  const rowClassName = compact ? "h-[6.4mm]" : undefined;

  return (
    <>
      <div className={cn(ROW, rowClassName)}>
        <L className="w-[8mm]">{KH_INDEX[index]}-</L>
        <L>ឈ្មោះ</L>
        <D v={o.name} grow={2.4} />
        <L>ភេទ</L>
        <D v={o.gender} grow={0.6} />
        <L>ឆ្នាំកំណើត</L>
        <D v={kh(yearOf(o.birthYear))} grow={0.9} />
        <L>សញ្ជាតិ</L>
        <D v={o.nationality} grow={0.6} />
        <L>មានទីលំនៅបច្ចុប្បន្នផ្ទះលេខ</L>
        <D v={kh(o.houseNo)} grow={0.9} />
      </div>
      <div className={cn(ROW, "pl-[8mm]", rowClassName)}>
        <L>ផ្លូវលេខ</L>
        <D v={kh(o.streetNo)} grow={0.9} />
        <L>ភូមិ</L>
        <D v={o.village} grow={1.6} />
        <L>ឃុំ-សង្កាត់</L>
        <D v={o.sangkat} grow={1.8} />
        <L>ក្រុង/ស្រុក/ខណ្ឌ</L>
        <D v={o.khan} grow={2} />
        <L>។</L>
      </div>
    </>
  );
}

/** page 1 – លក្ខខណ្ឌនៃចំណែកទ្រព្យអវិភាគ */
function SharesPage({ data, pages }: { data: CoOwnership; pages: number }) {
  const owners = data.owners;
  const date = parseDatePartsKh(data.date);
  const lunar = lunarParts(data.date);
  const city = cityLabel(data.city);
  const count = kh(String(owners.length).padStart(2, "0"));
  const propertyCount = kh((data.propertyCount || "").padStart(2, "0"));
  const compact = owners.length >= 4;
  const splitAcrossPages = pages > 1;

  const landParagraph = (
    <div className="mt-3">
      <div className={cn(ROW, "pl-[16mm]", compact && "h-[6.4mm]")}>
        <L>យើងខ្ញុំទាំង</L>
        <D v={count} grow={0.7} />
        <L>
          នាក់ បានទិញ {data.propertyKind} {propertyCount} កន្លែង ស្ថិតនៅភូមិ
        </L>
        <D v={data.village} grow={2} />
        <L>សង្កាត់</L>
        <D v={data.sangkat} grow={2} />
      </div>
      <div className={cn(ROW, compact && "h-[6.4mm]")}>
        <L>ខណ្ឌ</L>
        <D v={data.khan} grow={1.3} />
        <L>{city} ដែលមានវិញ្ញាបនបត្រសម្គាល់ម្ចាស់អចលនវត្ថុលេខ៖</L>
        <D v={kh(data.titleDeedNo)} grow={2} />
      </div>
      <div className={cn(ROW, compact && "h-[6.4mm]")}>
        <L>និងមានទំហំដី</L>
        <D v={kh(data.area)} grow={1} />
        <L>ហើយមានជាចំណែកភាគហ៊ុនតាមសមាមាត្រដូចខាងក្រោម ៖</L>
        <span className="flex-[0.9_1_0%]" />
      </div>
    </div>
  );

  const shareAndCertification = (
    <>
      <div className="mt-1">
        {owners.map((owner, index) => (
          <div
            key={index}
            className={cn(ROW, "pl-[22mm] pr-[24mm]", compact && "h-[6.4mm]")}
          >
            <L className="w-[8mm]">{KH_INDEX[index]}-</L>
            <L>ឈ្មោះ</L>
            <D v={owner.name} grow={1.3} />
            <L>មានចំណែក</L>
            <D
              v={
                owner.fractionNumerator !== null &&
                owner.fractionNumerator !== undefined &&
                owner.fractionDenominator
                  ? formatFraction(
                      owner.fractionNumerator,
                      owner.fractionDenominator,
                    )
                  : formatShare(owner.share)
              }
              grow={1.2}
            />
          </div>
        ))}
      </div>

      <p className="mt-1 pl-[16mm]">
        ចំណែកនេះ យើងខ្ញុំបានឯកភាព
        និងព្រមព្រៀងគ្នាទៅតាមទឹកប្រាក់ដែលបានដាក់រួមទិញដីនេះពិតប្រាកដមែន។
      </p>
      <p className="pl-[16mm]">
        ក្រែងពុំប្រាកដ យើងខ្ញុំសូមផ្តិតមេដៃស្តាំទុកជាភស្តុតាង។
      </p>

      <div className="mt-1 flex justify-end">
        <div className={cn(ROW, "w-[100mm]")}>
          <L>{city}, ថ្ងៃទី</L>
          <D v={date.day} grow={0.6} />
          <L>ខែ</L>
          <D v={date.month} grow={1} />
          <L>ឆ្នាំ</L>
          <D v={date.year} grow={0.6} />
        </div>
      </div>
      <div className="mt-1 flex items-start gap-[4mm]">
        <div className="w-[106mm] shrink-0 pt-[17mm]">
          <div className="pl-[24mm]">
            លេខ <W v={kh(data.certNo)} w="38mm" />
          </div>
          <p className="mt-1 pl-[30mm]">បានឃើញ និង បញ្ជាក់ថា៖</p>
          <p className="mt-1 pl-[24mm]">ស្នាមមេដៃស្តាំខាងលើពិតជាស្នាមមេដៃ</p>
          <div className="mt-1 pl-[12mm]">
            ឈ្មោះ <W w="62mm" />
          </div>
          <p className="mt-1 pl-[24mm]">បានផ្តិតចំពោះមុខយើងប្រាកដមែន។</p>
          <div className="mt-1 pl-[2mm]">
            ថ្ងៃ <W v={lunar.day} w="15mm" /> ខែ <W v={lunar.month} w="14mm" />{" "}
            ឆ្នាំ <W v={lunar.year} w="18mm" /> ព.ស.{" "}
            <W v={lunar.era} w="12mm" />
          </div>
          <div className="mt-1 pl-[8mm]">
            {city}, ថ្ងៃទី <W v={date.day} w="10mm" /> ខែ{" "}
            <W v={date.month} w="14mm" /> ឆ្នាំ <W v={date.year} w="10mm" />
          </div>
          <p
            className={cn(
              "mt-1 pl-[18mm] font-moul font-normal",
              TYPE.officialSign,
            )}
          >
            ហត្ថលេខា និងត្រាមន្ត្រីដែលបញ្ជាក់
          </p>
          <div className="h-[18mm]" />
          {data.officialName && (
            <p className="pl-[18mm] font-semibold">{data.officialName}</p>
          )}
        </div>

        <div className="min-w-0 flex-1 pt-[6mm]">
          <p
            className={cn("text-center font-moul font-normal", TYPE.thumbLabel)}
          >
            ស្នាមមេដៃស្តាំ
          </p>
          {data.undividedCoOwnership ? (
            <OwnerThumbprints
              owners={owners}
              compact
              cellClassName="w-[25mm]"
            />
          ) : (
            <div className="h-[14mm]" />
          )}
        </div>
      </div>
    </>
  );

  return (
    <>
      <A4Page mode="fixed" className={PAGE}>
        <KingdomHeader title="លក្ខខណ្ឌនៃចំណែកទ្រព្យអវិភាគ" />
        <p className="mt-1 pl-[16mm]">
          យើងខ្ញុំទាំងអស់គ្នា មានរាយឈ្មោះដូចខាងក្រោម ៖
        </p>
        <div className="mt-1">
          {owners.map((owner, index) => (
            <OwnerRows key={index} o={owner} index={index} compact={compact} />
          ))}
        </div>
        {landParagraph}
        {!splitAcrossPages && shareAndCertification}
      </A4Page>
      {splitAcrossPages && (
        <A4Page mode="fixed" className={PAGE}>
          {shareAndCertification}
        </A4Page>
      )}
    </>
  );
}

function renderDocument(
  document: CoOwnershipDocument,
  data: CoOwnership,
  propertyType: string,
) {
  switch (document.id) {
    case "shares":
      return (
        <SharesPage key={document.id} data={data} pages={document.pages} />
      );
    case "rep":
      return <RepresentativePage key={document.id} data={data} />;
    case "type":
      return (
        <PropertyTypePage
          key={document.id}
          data={data}
          propertyType={propertyType}
        />
      );
  }
}

export function CoOwnershipPrint({
  data,
  documents,
  propertyType,
  pageFilter,
}: {
  data: CoOwnership;
  documents: CoOwnershipDocument[];
  propertyType: string;
  pageFilter: "all" | CoOwnershipDocumentId;
}) {
  const visibleDocuments =
    pageFilter === "all"
      ? documents
      : documents.filter((document) => document.id === pageFilter);

  return (
    <div className="flex flex-col gap-6 print:block print:gap-0">
      {visibleDocuments.map((document) =>
        renderDocument(document, data, propertyType),
      )}
    </div>
  );
}
