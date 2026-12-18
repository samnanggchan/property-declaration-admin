"use client";

import * as React from "react";
import { A4Page } from "@/components/a4-page";
import { TYPE } from "@/components/print-typography";
import { cn } from "@/lib/utils";
import {
  CoOwner,
  CoOwnership,
  emptyOwner,
  filledOwners,
  OWNER_SLOTS,
  representativeOf,
} from "@/lib/co-ownership-types";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { parseDatePartsKh } from "@/lib/transfer-to-final-sale-deed";
import {
  D,
  DateLines,
  KH_INDEX,
  KingdomHeader,
  L,
  PAGE,
  ROW,
  SignatureFooter,
  THUMB,
  ThumbCell,
  W,
  ageKh,
  cityLabel,
} from "@/components/co-ownership-print-parts";

/* ───────── small local pieces ───────── */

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

/** heading → blank thumbprint space → name, per person */
function SignColumn({
  title,
  people,
  className,
}: {
  title: string;
  people: CoOwner[];
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <p className="whitespace-nowrap">{title}</p>
      <div className="flex gap-x-3">
        {people.map((o, i) => (
          <ThumbCell
            key={`${o.name}-${i}`}
            name={o.name}
            gap={THUMB.page2}
            className="flex-1"
          />
        ))}
      </div>
    </div>
  );
}

/* ───────── page 2 – លិខិតជ្រើសតាំងអ្នកតំណាង ───────── */

export function RepresentativePage({ data }: { data: CoOwnership }) {
  const fixed = data.undividedCoOwnership;
  const owners = fixed ? data.owners.slice(0, OWNER_SLOTS) : filledOwners(data);
  const rows = fixed ? OWNER_SLOTS / 2 : 4;
  const cell = (i: number) => owners[i] || emptyOwner();

  const rep = representativeOf(data);
  const date = parseDatePartsKh(data.date);
  const b = data.boundaries;

  // representative receives, everyone else hands over
  const signers = owners.filter((o) => o.name?.trim());
  const receiver = signers.find((o) => o === rep) ?? signers[0];
  const givers = signers.filter((o) => o !== receiver);

  return (
    <A4Page mode={fixed ? "fixed" : "flow"} className={PAGE}>
      <KingdomHeader title="លិខិតជ្រើសតាំងអ្នកតំណាង" />

      <p className="mt-1 pl-[16mm]">
        យើងខ្ញុំទាំងអស់គ្នាដូចមានរាយឈ្មោះខាងក្រោម៖
      </p>

      {/* owner list: 2 columns */}
      <div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex gap-x-3">
            <OwnerCell o={cell(r)} n={r} on={data.date} />
            <OwnerCell o={cell(r + rows)} n={r + rows} on={data.date} />
          </div>
        ))}
      </div>

      {/* land + boundaries */}
      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ជាកម្មសិទ្ធិករនៃក្បាលដីលេខ៖</L>
        <D v={kh(data.titleDeedNo)} grow={1.6} />
        <L>ដែលមានព្រំប្រទល់ ៖</L>
        <span className="flex-[0.4_1_0%]" />
      </div>
      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ខាងជើងទល់នឹង</L>
        <D v={kh(b.north)} />
        <L>ខាងត្បូងទល់នឹង</L>
        <D v={kh(b.south)} />
      </div>
      <div className={cn(ROW, "pl-[16mm]")}>
        <L>ខាងកើតទល់នឹង</L>
        <D v={kh(b.east)} />
        <L>ខាងលិចទល់នឹង</L>
        <D v={kh(b.west)} />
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

      {/* statement */}
      <p className="mt-1 text-justify indent-[16mm]">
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

      {/* thumbprints: receiver (left) / givers (right) */}
      <div className="mt-1 flex gap-x-4 pl-[4mm]">
        <SignColumn
          title="ស្នាមមេដៃអ្នកទទួល........."
          people={receiver ? [receiver] : []}
          className="w-[42%]"
        />
        <SignColumn
          title="ស្នាមមេដៃអ្នកប្រគល់........."
          people={givers}
          className="flex-1"
        />
      </div>

      {/* certification */}
      <div className="mt-2 text-center">
        <p className={cn("font-moul font-normal", TYPE.body)}>
          លេខ <W v={kh(data.certNo)} w="36mm" />
        </p>
        <p>ស្នាមមេដៃទាំងនេះ បានផ្តិតមេដៃនៅចំពោះមុខយើងក្រោយពីបាន</p>
        <p>ស្ដាប់សេចក្ដីខាងលើយ៉ាងច្បាស់លាស់ និងខ្លាំងៗអោយកម្មសិទ្ធិករ</p>
        <p>ទាំងអស់គ្នាស្ដាប់មុនពេលផ្តិតមេដៃដោយព្រមព្រៀង។</p>
        <DateLines date={data.date} city={data.city} />
      </div>

      <SignatureFooter
        khan={data.khan}
        officialName={data.officialName}
        space={fixed ? "h-[4mm]" : "h-[16mm]"}
      />
    </A4Page>
  );
}
