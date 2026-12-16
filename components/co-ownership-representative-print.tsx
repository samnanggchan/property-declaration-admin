"use client";

import * as React from "react";
import { A4Page } from "@/components/a4-page";
import { TYPE } from "@/components/print-typography";
import { cn } from "@/lib/utils";
import {
  CoOwner,
  CoOwnership,
  emptyOwner,
  representativeOf,
  OWNER_SLOTS,
  filledOwners,
} from "@/lib/co-ownership-types";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { parseDatePartsKh } from "@/lib/transfer-to-final-sale-deed";
import {
  D,
  KH_INDEX,
  KingdomHeader,
  L,
  OfficeTitle,
  PAGE,
  ROW,
  W,
  ageKh,
  cityLabel,
  lunarParts,
  OwnerThumbprints,
} from "@/components/co-ownership-print-parts";

function OwnerCell({ o, n, on }: { o: CoOwner; n: number; on: string }) {
  return (
    <div className={cn(ROW, "flex-1")}>
      <L>{KH_INDEX[n]}-ឈ្មោះ</L>
      <D v={o.name} grow={2.6} />
      <L>ភេទ</L>
      <D v={o.gender} grow={0.7} />
      <L>អាយុ</L>
      <D v={ageKh(o.birthYear, on)} grow={0.6} />
      <L>ឆ្នាំ</L>
    </div>
  );
}

/** page 2 – លិខិតជ្រើសតាំងអ្នកតំណាង */
export function RepresentativePage({ data }: { data: CoOwnership }) {
  const owners = data.undividedCoOwnership
    ? data.owners.slice(0, OWNER_SLOTS)
    : filledOwners(data);
  const rep = representativeOf(data);
  const others = owners.filter((o) => o !== rep);
  const rows = data.undividedCoOwnership ? OWNER_SLOTS / 2 : 4;
  const cell = (i: number) => owners[i] || emptyOwner();
  const date = parseDatePartsKh(data.date);
  const lunar = lunarParts(data.date);
  const b = data.boundaries;

  return (
    <A4Page
      mode={data.undividedCoOwnership ? "fixed" : "flow"}
      className={PAGE}
    >
      <KingdomHeader title="លិខិតជ្រើសតាំងអ្នកតំណាង" />

      <p className="mt-1 pl-[16mm]">
        យើងខ្ញុំទាំងអស់គ្នាដូចមានរាយឈ្មោះខាងក្រោម៖
      </p>

      <div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex gap-x-3">
            <OwnerCell o={cell(r)} n={r} on={data.date} />
            <OwnerCell o={cell(r + rows)} n={r + rows} on={data.date} />
          </div>
        ))}
      </div>

      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ជាកម្មសិទ្ធិករនៃក្បាលដីលេខ៖</L>
        <D v={kh(data.titleDeedNo)} grow={1.6} />
        <L>ដែលមានព្រំប្រទល់ ៖</L>
        <span className="flex-[0.4_1_0%]" />
      </div>
      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ខាងជើងទល់នឹង</L>
        <D v={kh(b.north)} grow={1} />
        <L>ខាងត្បូងទល់នឹង</L>
        <D v={kh(b.south)} grow={1} />
      </div>
      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ខាងកើតទល់នឹង</L>
        <D v={kh(b.east)} grow={1} />
        <L>ខាងលិចទល់នឹង</L>
        <D v={kh(b.west)} grow={1} />
      </div>
      <div className={ROW}>
        <L>ស្ថិតនៅក្នុងភូមិ</L>
        <D v={data.village} grow={1.3} />
        <L>ឃុំ-សង្កាត់</L>
        <D v={data.sangkat} grow={1.3} />
        <L>ក្រុង- ស្រុក-ខណ្ឌ</L>
        <D v={data.khan} grow={1.3} />
      </div>
      <div className={ROW}>
        <L>រាជធានី-ខេត្ត</L>
        <D
          v={cityLabel(data.city).replace(/^(រាជធានី|ខេត្ត)/, "")}
          grow={0.6}
        />
        <L>។</L>
        <span className="flex-[1.6_1_0%]" />
      </div>

      <p className="mt-1 text-justify indent-[16mm] leading-[1.5]">
        ដោយក្បាលដីខាងលើនេះមិនអាចពុះបំបែកជាចំណែក យើងខ្ញុំទាំងអស់បានព្រមព្រៀង
        និងឯកភាពគ្នារក្សាដីនេះទុកនៅជាកម្មសិទ្ធិអវិភាគ
        ហើយសូមជ្រើសតាំងកម្មសិទ្ធិករនៃទ្រព្យអវិភាគម្នាក់គឺឈ្មោះ
        <W v={rep?.name} w="44mm" />
        នៅចំពោះមុខរដ្ឋអំណាចមូលដ្ឋាន ធ្វើជាតំណាងដើម្បីគ្រប់គ្រងជំនួសកម្មសិទ្ធិករ
        នៃទ្រព្យអវិភាគទាំងអស់ចាប់ពីថ្ងៃទី
        <W v={date.day} w="14mm" /> ខែ <W v={date.month} w="18mm" /> ឆ្នាំ
        <W v={date.year} w="16mm" /> នេះតទៅ។
      </p>
      <p className="indent-[16mm]">
        ដើម្បីបញ្ជាក់នូវការពិត យើងទាំងអស់គ្នាសូមផ្តិតស្នាមមេដៃស្តាំទុកជាពិរុទ្ធ។
      </p>

      <div className="mt-1 flex justify-between pl-[4mm]">
        <span>
          ស្នាមមេដៃអ្នកទទួល
          <W v={rep?.name} w="60mm" />
        </span>
        <span>
          ស្នាមមេដៃអ្នកប្រគល់
          <W w="12mm" />
        </span>
      </div>

      {data.undividedCoOwnership ? (
        <OwnerThumbprints owners={owners} compact />
      ) : (
        <div className="h-[22mm]" />
      )}

      <div className={ROW}>
        <L>ឈ្មោះ</L>
        <D v={others.map((o) => o.name).join("   ")} grow={1} />
      </div>

      <div className="mt-2 text-center leading-[1.5]">
        <p className={cn("font-moul font-normal", TYPE.body)}>
          លេខ <W v={kh(data.certNo)} w="36mm" />
        </p>
        <p>ស្នាមមេដៃទាំងនេះ បានផ្តិតមេដៃនៅចំពោះមុខយើងក្រោយពីបាន</p>
        <p>ស្ដាប់សេចក្ដីខាងលើយ៉ាងច្បាស់លាស់ និងខ្លាំងៗអោយកម្មសិទ្ធិករ</p>
        <p>ទាំងអស់គ្នាស្ដាប់មុនពេលផ្តិតមេដៃដោយព្រមព្រៀង។</p>
        <p>
          ថ្ងៃ <W v={lunar.day} w="34mm" /> ខែ <W v={lunar.month} w="20mm" />{" "}
          ឆ្នាំ <W v={lunar.year} w="30mm" /> ព.ស. <W v={lunar.era} w="14mm" />
        </p>
        <p>
          <W v={cityLabel(data.city)} w="34mm" /> ថ្ងៃទី{" "}
          <W v={date.day} w="14mm" /> ខែ <W v={date.month} w="18mm" /> ឆ្នាំ{" "}
          <W v={date.year} w="16mm" />
        </p>
      </div>

      <OfficeTitle khan={data.khan} />
      <div className={data.undividedCoOwnership ? "h-[8mm]" : "h-[16mm]"} />
      {data.officialName && (
        <p className="text-center font-semibold">{data.officialName}</p>
      )}
    </A4Page>
  );
}
