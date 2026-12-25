"use client";

import * as React from "react";
import { A4Page } from "@/components/a4-page";
import { TYPE } from "@/components/print-typography";
import { cn } from "@/lib/utils";
import {
  CoOwnership,
  PERSON_RULES,
  emptyPerson,
  OWNER_SLOTS,
  personForSlot,
  representativeOf,
  propertyTypeOwnerOf,
} from "@/lib/co-ownership-types";
import { toKhmerDigits as kh } from "@/lib/inheritance-request-types";
import { parseDatePartsKh } from "@/lib/transfer-to-final-sale-deed";
import {
  D,
  KingdomHeader,
  L,
  OfficeTitle,
  PAGE,
  ROW,
  W,
  ageKh,
  cityLabel,
  lunarParts,
} from "@/components/co-ownership-print-parts";
import { formatFraction, formatShare } from "@/lib/transfer-application-types";

/** page 3 – លិខិតបញ្ជាក់ប្រភេទទ្រព្យ */
function LegacyPropertyTypePage({
  data,
  propertyType,
}: {
  data: CoOwnership;
  propertyType: string;
}) {
  const owner = propertyTypeOwnerOf(data);
  const personRule = data.propertyType
    ? PERSON_RULES[data.propertyType]
    : undefined;
  const personSlots = personRule?.slots ?? [];
  const primarySlot = personRule?.owner ?? personSlots[0];
  const spouseSlot = primarySlot
    ? personSlots.find((slot) => slot !== primarySlot)
    : undefined;
  const declarer = spouseSlot
    ? personForSlot(data, spouseSlot)
    : primarySlot
      ? personForSlot(data, primarySlot)
      : owner?.spouse || emptyPerson();
  const date = parseDatePartsKh(data.date);
  const lunar = lunarParts(data.date);
  const deedDate = parseDatePartsKh(data.titleDeedDate);
  const deedDateText = data.titleDeedDate
    ? `${deedDate.day} ${deedDate.month} ${deedDate.year}`
    : "";
  const propertyCount = kh((data.propertyCount || "").padStart(2, "0"));

  return (
    <A4Page mode="fixed" className={PAGE}>
      <KingdomHeader title="លិខិតបញ្ជាក់ប្រភេទទ្រព្យ" />
      <div className="mt-2">
        <div className={cn(ROW, "pl-[16mm]")}>
          <L>ខ្ញុំបាទ/នាងខ្ញុំឈ្មោះ</L>
          <D v={declarer.name} grow={2.4} />
          <L>ភេទ</L>
          <D v={declarer.gender} grow={0.7} />
          <L>អាយុ</L>
          <D v={ageKh(declarer.birthYear, data.date)} grow={0.6} />
          <L>ឆ្នាំ សញ្ជាតិ</L>
          <D v={declarer.nationality} grow={0.8} />
        </div>
        <div className={ROW}>
          <L>ទីលំនៅបច្ចុប្បន្ន ផ្ទះលេខ</L>
          <D v={kh(declarer.houseNo)} grow={0.8} />
          <L>ផ្លូវលេខ</L>
          <D v={kh(declarer.streetNo)} grow={0.9} />
          <L>ភូមិ</L>
          <D v={declarer.village} grow={1.1} />
          <L>ឃុំ/សង្កាត់</L>
          <D v={declarer.sangkat} grow={1.2} />
        </div>
        <div className={ROW}>
          <L>ក្រុង/ស្រុក/ខណ្ឌ</L>
          <D v={declarer.khan} grow={1.6} />
          <L>រាជធានី/ខេត្ត</L>
          <D v={declarer.city} grow={1.4} />
          <L>។</L>
        </div>
      </div>
      <p
        className={cn(
          "mt-1 text-center font-moul font-normal underline underline-offset-[6px]",
          TYPE.body,
        )}
      >
        សូមបញ្ជាក់ថា៖
      </p>
      <div className="mt-1">
        <div className={cn(ROW, "pl-[16mm]")}>
          <L>
            {data.propertyKind} {propertyCount} កន្លែង ស្ថិតនៅផ្ទះលេខ
          </L>
          <D v={kh(data.propertyHouseNo)} grow={1} />
          <L>ផ្លូវលេខ</L>
          <D v={kh(data.propertyStreetNo)} grow={1} />
          <L>ភូមិ</L>
          <D v={data.village} grow={1.2} />
        </div>
        <div className={ROW}>
          <L>សង្កាត់</L>
          <D v={data.sangkat} grow={1.2} />
          <L>ខណ្ឌ</L>
          <D v={data.khan} grow={1.2} />
          <L>{cityLabel(data.city)} ដែលមានវិញ្ញាបនបត្រសម្គាល់ម្ចាស់</L>
        </div>
        <div className={ROW}>
          <L>អចលនវត្ថុលេខ</L>
          <D v={kh(data.titleDeedNo)} grow={1.5} />
          <L>ចុះថ្ងៃទី</L>
          <D v={deedDateText} grow={1.2} />
          <L>ដែលស្នើសុំទិញ</L>
        </div>
        <div className={ROW}>
          <L>ដោយឈ្មោះ</L>
          <D v={owner?.name} grow={2.4} />
          <L>ភេទ</L>
          <D v={owner?.gender} grow={0.6} />
          <L>អាយុ</L>
          <D v={ageKh(owner?.birthYear || "", data.date)} grow={0.6} />
          <L>ឆ្នាំ ពិតជា{propertyType.trim()}</L>
        </div>
        <div className={ROW}>
          <L>របស់ឈ្មោះ</L>
          <D v={owner?.name} grow={1.6} />
          <L>ពិតប្រាកដមែន ។</L>
          <span className="flex-[0.8_1_0%]" />
        </div>
      </div>
      <p className="mt-2 pl-[16mm]">
        ក្រែងពុំប្រាកដ យើងខ្ញុំសូមផ្តិតមេដៃស្តាំទុកជាភស្តុតាងនៅចំពោះមុខច្បាប់ ។
      </p>
      <div className="mt-2 flex flex-col items-end gap-1 leading-[1.5]">
        <p>
          ថ្ងៃ <W v={lunar.day} w="34mm" /> ខែ <W v={lunar.month} w="20mm" />{" "}
          ឆ្នាំ <W v={lunar.year} w="30mm" /> ព.ស. <W v={lunar.era} w="14mm" />
        </p>
        <p>
          {cityLabel(data.city)},ថ្ងៃទី <W v={date.day} w="14mm" /> ខែ{" "}
          <W v={date.month} w="20mm" /> ឆ្នាំ <W v={date.year} w="16mm" />
        </p>
      </div>
      {personSlots.length ? (
        <>
          <p
            className={cn(
              "mt-2 pr-[24mm] text-right font-moul font-normal",
              TYPE.thumbLabel,
            )}
          >
            ស្នាមមេដៃស្តាំ
          </p>
          <div
            className={cn(
              "mt-1 ml-auto flex w-[60mm] items-start justify-center gap-2 font-moul font-normal",
              TYPE.body,
            )}
          >
            {personSlots.map((slot) => (
              <div
                key={slot}
                className="flex w-[26mm] min-w-0 flex-col items-center text-center"
              >
                {personSlots.length === 2 && <span>{slot}</span>}
                <div className="h-[22mm] w-full" />
                <span className="w-full break-words font-semibold">
                  {personForSlot(data, slot).name}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="h-[22mm]" />
      )}
      <div className="flex">
        <div className="flex-1 leading-[1.5]">
          <p className="pl-[26mm]">
            លេខ <W v={kh(data.certNo)} w="34mm" />
          </p>
          <p className="pl-[30mm]">បានឃើញ និង បញ្ជាក់ថា៖</p>
          <p className="pl-[10mm]">
            ឈ្មោះ <W v={declarer.name} w="46mm" /> ពិតជាបានធ្វើការបញ្ជាក់
          </p>
          <p className="pl-[4mm]">
            ប្រភេទទ្រព្យឱ្យឈ្មោះ <W v={owner?.name} w="56mm" />
          </p>
          <p>
            លើប័ណ្ណដីលេខ <W v={kh(data.titleDeedNo)} w="60mm" /> ប្រាកដមែន។
          </p>
        </div>
      </div>
      <p className="mt-1">
        ថ្ងៃ <W v={lunar.day} w="34mm" /> ខែ <W v={lunar.month} w="20mm" />{" "}
        ឆ្នាំ <W v={lunar.year} w="30mm" /> ព.ស. <W v={lunar.era} w="14mm" />
      </p>
      <p className="pl-[12mm]">
        {cityLabel(data.city)} ថ្ងៃទី <W v={date.day} w="14mm" /> ខែ{" "}
        <W v={date.month} w="20mm" /> ឆ្នាំ <W v={date.year} w="16mm" />
      </p>
      <div className="w-[120mm]">
        <OfficeTitle khan={data.khan} />
        <div className="h-[16mm]" />
        {data.officialName && (
          <p className="text-center font-semibold">{data.officialName}</p>
        )}
      </div>
    </A4Page>
  );
}

export function PropertyTypePage({
  data,
  propertyType,
}: {
  data: CoOwnership;
  propertyType: string;
}) {
  const personSlots = data.propertyType
    ? (PERSON_RULES[data.propertyType]?.slots ?? [])
    : [];
  if (!data.undividedCoOwnership || personSlots.length > 0) {
    return <LegacyPropertyTypePage data={data} propertyType={propertyType} />;
  }
  const owners = data.owners.slice(0, OWNER_SLOTS);
  const declarer = representativeOf(data) || emptyPerson();
  const date = parseDatePartsKh(data.date);
  const lunar = lunarParts(data.date);
  const deedDate = parseDatePartsKh(data.titleDeedDate);
  const deedDateText = data.titleDeedDate
    ? `${deedDate.day} ${deedDate.month} ${deedDate.year}`
    : "";
  const propertyCount = kh((data.propertyCount || "").padStart(2, "0"));

  return (
    <A4Page mode="fixed" className={PAGE}>
      <KingdomHeader title="លិខិតបញ្ជាក់ប្រភេទទ្រព្យ" />

      <div className="mt-2">
        <div className={cn(ROW, "pl-[16mm]")}>
          <L>ខ្ញុំបាទ/នាងខ្ញុំឈ្មោះ</L>
          <D v={declarer.name} grow={2.4} />
          <L>ភេទ</L>
          <D v={declarer.gender} grow={0.7} />
          <L>អាយុ</L>
          <D v={ageKh(declarer.birthYear, data.date)} grow={0.6} />
          <L>ឆ្នាំ សញ្ជាតិ</L>
          <D v={declarer.nationality} grow={0.8} />
        </div>
        <div className={ROW}>
          <L>ទីលំនៅបច្ចុប្បន្ន ផ្ទះលេខ</L>
          <D v={kh(declarer.houseNo)} grow={0.8} />
          <L>ផ្លូវលេខ</L>
          <D v={kh(declarer.streetNo)} grow={0.9} />
          <L>ភូមិ</L>
          <D v={declarer.village} grow={1.1} />
          <L>ឃុំ/សង្កាត់</L>
          <D v={declarer.sangkat} grow={1.2} />
        </div>
        <div className={ROW}>
          <L>ក្រុង/ស្រុក/ខណ្ឌ</L>
          <D v={declarer.khan} grow={1.6} />
          <L>រាជធានី/ខេត្ត</L>
          <D v={declarer.city} grow={1.4} />
          <L>។</L>
        </div>
      </div>

      <p
        className={cn(
          "mt-1 text-center font-moul font-normal underline underline-offset-[6px]",
          TYPE.body,
        )}
      >
        សូមបញ្ជាក់ថា៖
      </p>

      <div className="mt-1">
        <div className={cn(ROW, "pl-[16mm]")}>
          <L>
            {data.propertyKind} {propertyCount} កន្លែង ស្ថិតនៅផ្ទះលេខ
          </L>
          <D v={kh(data.propertyHouseNo)} grow={1} />
          <L>ផ្លូវលេខ</L>
          <D v={kh(data.propertyStreetNo)} grow={1} />
          <L>ភូមិ</L>
          <D v={data.village} grow={1.2} />
        </div>
        <div className={ROW}>
          <L>សង្កាត់</L>
          <D v={data.sangkat} grow={1.2} />
          <L>ខណ្ឌ</L>
          <D v={data.khan} grow={1.2} />
          <L>{cityLabel(data.city)} ដែលមានវិញ្ញាបនបត្រសម្គាល់ម្ចាស់</L>
        </div>
        <div className={ROW}>
          <L>អចលនវត្ថុលេខ</L>
          <D v={kh(data.titleDeedNo)} grow={1.5} />
          <L>ចុះថ្ងៃទី</L>
          <D v={deedDateText} grow={1.2} />
          <L>ដែលស្នើសុំទិញ</L>
        </div>
        <div className="mt-1">
          <p>ពិតជាកម្មសិទ្ធិអវិភាគរបស់ឈ្មោះ:</p>
          <div className="grid grid-cols-2 gap-x-2">
            {owners.map((owner, index) => (
              <div key={index} className={cn(ROW, "min-w-0")}>
                <L>ម្ចាស់ទី{kh(String(index + 1))}</L>
                <D v={owner.name} grow={1.4} />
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
                  grow={0.6}
                />
              </div>
            ))}
          </div>
          <p>ពិតប្រាកដមែន ។</p>
        </div>
      </div>

      <p className="mt-2 pl-[16mm]">
        ក្រែងពុំប្រាកដ យើងខ្ញុំសូមផ្តិតមេដៃស្តាំទុកជាភស្តុតាងនៅចំពោះមុខច្បាប់ ។
      </p>

      <div className="mt-2 flex flex-col items-end gap-1 leading-[1.5]">
        <p>
          ថ្ងៃ <W v={lunar.day} w="34mm" /> ខែ <W v={lunar.month} w="20mm" />{" "}
          ឆ្នាំ <W v={lunar.year} w="30mm" /> ព.ស. <W v={lunar.era} w="14mm" />
        </p>
        <p>
          {cityLabel(data.city)},ថ្ងៃទី <W v={date.day} w="14mm" /> ខែ{" "}
          <W v={date.month} w="20mm" /> ឆ្នាំ <W v={date.year} w="16mm" />
        </p>
      </div>

      <div className="flex">
        <div className="flex-1 leading-[1.5]">
          <p className="pl-[26mm]">
            លេខ <W v={kh(data.certNo)} w="34mm" />
          </p>
          <p className="pl-[30mm]">បានឃើញ និង បញ្ជាក់ថា៖</p>
          <p className="pl-[10mm]">
            ឈ្មោះ <W v={declarer.name} w="46mm" /> ពិតជាបានធ្វើការបញ្ជាក់
          </p>
          <div className="mt-1 pl-[16mm] flex flex-wrap gap-x-6 font-semibold">
            {owners.map((owner, index) => (
              <span key={`${owner.name}-${index}`}>{owner.name}</span>
            ))}
          </div>
          <p className="pl-[4mm]">
            ប្រភេទទ្រព្យឱ្យឈ្មោះ <W v={declarer.name} w="56mm" />
          </p>
          <p>
            លើប័ណ្ណដីលេខ <W v={kh(data.titleDeedNo)} w="60mm" /> ប្រាកដមែន។
          </p>
        </div>
      </div>

      <p className="mt-1">
        ថ្ងៃ <W v={lunar.day} w="34mm" /> ខែ <W v={lunar.month} w="20mm" />{" "}
        ឆ្នាំ <W v={lunar.year} w="30mm" /> ព.ស. <W v={lunar.era} w="14mm" />
      </p>
      <p className="pl-[12mm]">
        {cityLabel(data.city)} ថ្ងៃទី <W v={date.day} w="14mm" /> ខែ{" "}
        <W v={date.month} w="20mm" /> ឆ្នាំ <W v={date.year} w="16mm" />
      </p>

      <div className="w-[120mm]">
        <OfficeTitle khan={data.khan} />
        <div className="h-[8mm]" />
        {data.officialName && (
          <p className="text-center font-semibold">{data.officialName}</p>
        )}
      </div>
    </A4Page>
  );
}
