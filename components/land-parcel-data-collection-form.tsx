"use client";

import * as React from "react";
import { PrinterIcon, RotateCcwIcon } from "lucide-react";
import { A4Page } from "@/components/a4-page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { printCleanDocument } from "@/lib/print-service";

type Party = {
  name: string;
  dob: string;
  pob: string;
  father: string;
  mother: string;
  address: string;
  idNumber: string;
};

type FormData = {
  purpose: string;
  coOwnerName: string;
  coOwnerNumber: string;
  cause: string;
  causeDate: string;
  causeOther: string;
  buyer: Party;
  seller: Party;
  newCoOwnerShare: string;
  location: string;
  parcelNumber: string;
  applicationDate: string;
  witness1: Party;
  witness2: Party;
  attachments: string;
};

const emptyParty: Party = {
  name: "",
  dob: "",
  pob: "",
  father: "",
  mother: "",
  address: "",
  idNumber: "",
};

const emptyData: FormData = {
  purpose: "",
  coOwnerName: "",
  coOwnerNumber: "",
  cause: "",
  causeDate: "",
  causeOther: "",
  buyer: { ...emptyParty },
  seller: { ...emptyParty },
  newCoOwnerShare: "",
  location: "",
  parcelNumber: "",
  applicationDate: "",
  witness1: { ...emptyParty },
  witness2: { ...emptyParty },
  attachments: "",
};

const purposes = [
  "ការផ្ទេរកម្មសិទ្ធិទាំងមូល",
  "ការផ្ទេរកម្មសិទ្ធិមួយផ្នែក",
  "ការផ្ទេរចំណែកកម្មសិទ្ធិអវិភាគទាំងមូលរបស់ម្ចាស់កម្មសិទ្ធិអវិភាគ",
  "ការផ្ទេរចំណែកកម្មសិទ្ធិអវិភាគមួយផ្នែករបស់ម្ចាស់កម្មសិទ្ធិអវិភាគ",
];

const causes = [
  "ការលក់ទិញ",
  "ប្រទានកម្ម",
  "ការដូរ",
  "សន្តតិកម្ម",
  "ការបែងចែកមរតក",
  "អច្ច័យទាន",
  "សាលក្រម/សាលដីកា",
  "ការបែងចែកកម្មសិទ្ធិអវិភាគ",
  "ការលះបង់ចំណែកកម្មសិទ្ធិអវិភាគ",
  "មូលហេតុផ្សេងទៀត",
];

type SectionKey = "purpose" | "cause" | "parties" | "other" | "property";

const sections: { key: SectionKey; letter: string; title: string }[] = [
  { key: "purpose", letter: "ក", title: "គោលបំណងនៃការចុះបញ្ជី" },
  { key: "cause", letter: "ខ", title: "មូលហេតុ" },
  { key: "parties", letter: "គ", title: "បុគ្គលមានសិទ្ធិ / កាតព្វកិច្ច" },
  { key: "other", letter: "ឃ", title: "ចំណុចផ្សេងៗ" },
  { key: "property", letter: "ង", title: "អត្តសញ្ញាណអចលនវត្ថុ" },
];

function Field({
  label,
  value,
  onChange,
  placeholder,
  className,
}: {
  label: React.ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`space-y-1 ${className || ""}`}>
      <Label className="text-[11px] font-medium text-foreground/80">{label}</Label>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-8 rounded-md text-xs"
      />
    </div>
  );
}

function PartyEditor({
  title,
  party,
  onChange,
  compact = false,
}: {
  title: string;
  party: Party;
  onChange: (party: Party) => void;
  compact?: boolean;
}) {
  const patch = (key: keyof Party, value: string) =>
    onChange({ ...party, [key]: value });

  return (
    <div className="space-y-2 rounded-lg border border-border/70 p-3">
      <h3 className="text-xs font-semibold">{title}</h3>
      <div className={`grid gap-2 ${compact ? "grid-cols-2" : "grid-cols-1 sm:grid-cols-2"}`}>
        <Field label="ឈ្មោះ" value={party.name} onChange={(v) => patch("name", v)} />
        <Field label="លេខអត្តសញ្ញាណប័ណ្ណ" value={party.idNumber} onChange={(v) => patch("idNumber", v)} />
        <Field label="ថ្ងៃខែឆ្នាំកំណើត" value={party.dob} onChange={(v) => patch("dob", v)} />
        <Field label="ទីកន្លែងកំណើត" value={party.pob} onChange={(v) => patch("pob", v)} />
        <Field label="ឈ្មោះឪពុក" value={party.father} onChange={(v) => patch("father", v)} />
        <Field label="ឈ្មោះម្តាយ" value={party.mother} onChange={(v) => patch("mother", v)} />
        <Field label="អាសយដ្ឋាន" value={party.address} onChange={(v) => patch("address", v)} className="sm:col-span-2" />
      </div>
    </div>
  );
}

function Line({ value, width = "min-w-24" }: { value: string; width?: string }) {
  return (
    <span className={`inline-block ${width} border-b border-dotted border-neutral-700 px-1 text-center font-semibold`}>
      {value || "\u00a0"}
    </span>
  );
}

function Check({ checked }: { checked: boolean }) {
  return <span className="inline-block w-4 font-bold">{checked ? "✓" : "–"}</span>;
}

export function LandParcelDataCollectionForm() {
  const [data, setData] = React.useState<FormData>(emptyData);
  const [activeSection, setActiveSection] =
    React.useState<SectionKey | null>(null);

  const patch = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setData((previous) => ({ ...previous, [key]: value }));

  const print = () =>
    printCleanDocument(
      "land-parcel-print",
      "ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ",
    );

  return (
    <div className="space-y-3">
      <header className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-card p-3">
        <div>
          <h1 className="text-base font-semibold">ទម្រង់បែបបទនៃការប្រមូលទិន្ន័យក្បាលដី</h1>
          <p className="text-xs text-muted-foreground">Land Parcel Data Collection Form</p>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => setData(emptyData)}>
            <RotateCcwIcon className="mr-1 size-4" /> ថ្មី
          </Button>
          <Button type="button" size="sm" onClick={print}>
            <PrinterIcon className="mr-1 size-4" /> បោះពុម្ព
          </Button>
        </div>
      </header>

      <div className="grid items-start gap-4 lg:grid-cols-12">
        <aside className="no-print lg:col-span-4 lg:order-2">
          <div className="rounded-xl border border-border/70 bg-card shadow-sm">
            <nav
              className="border-b border-border/70 py-1"
              aria-label="Document sections"
            >
              {sections.map((section) => (
                <button
                  key={section.key}
                  type="button"
                  title={section.title}
                  onClick={() =>
                    setActiveSection((current) =>
                      current === section.key ? null : section.key,
                    )
                  }
                  className={`block w-full border-l-2 px-3 py-1.5 text-left text-xs leading-5 ${
                    activeSection === section.key
                      ? "border-primary bg-primary/10 font-semibold text-primary"
                      : "border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  <span className="mr-2 inline-block w-5">
                    {section.letter || "ស"}
                  </span>
                  {section.title}
                </button>
              ))}
            </nav>

            {activeSection && (
              <div className="max-h-[calc(100vh-180px)] overflow-y-auto border-t border-border/70 p-3">
                <h2 className="mb-3 text-sm font-semibold">
                  {sections.find((section) => section.key === activeSection)
                    ?.letter
                    ? `${sections.find((section) => section.key === activeSection)?.letter}- `
                    : ""}
                  {
                    sections.find((section) => section.key === activeSection)
                      ?.title
                  }
                </h2>

                {activeSection === "purpose" && (
                <div className="space-y-2">
                  {purposes.map((purpose) => (
                    <label key={purpose} className="flex cursor-pointer items-start gap-2 rounded-md border border-border/70 p-2 text-xs">
                      <input type="radio" name="purpose" checked={data.purpose === purpose} onChange={() => patch("purpose", purpose)} className="mt-0.5" />
                      <span>{purpose}</span>
                    </label>
                  ))}
                  {data.purpose.includes("កម្មសិទ្ធិអវិភាគ") && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <Field label="ឈ្មោះម្ចាស់កម្មសិទ្ធិអវិភាគ" value={data.coOwnerName} onChange={(v) => patch("coOwnerName", v)} />
                      <Field label="នៃលេខ" value={data.coOwnerNumber} onChange={(v) => patch("coOwnerNumber", v)} />
                    </div>
                  )}
                </div>
              )}

                {activeSection === "cause" && (
                <div className="space-y-2">
                  <div className="space-y-1">
                    {causes.map((cause) => (
                      <label
                        key={cause}
                        className="flex cursor-pointer items-start gap-2 py-1.5 text-xs"
                      >
                        <input type="radio" name="cause" checked={data.cause === cause} onChange={() => patch("cause", cause)} className="mt-0.5" />
                        <span>{cause}</span>
                      </label>
                    ))}
                  </div>
                  {data.cause === "មូលហេតុផ្សេងទៀត" && (
                    <Field label="បញ្ជាក់មូលហេតុផ្សេងទៀត" value={data.causeOther} onChange={(v) => patch("causeOther", v)} />
                  )}
                  <Field label="ចុះថ្ងៃទី (dd.mm.yyyy)" value={data.causeDate} onChange={(v) => patch("causeDate", v)} />
                </div>
              )}

                {activeSection === "parties" && (
                <div className="space-y-3">
                  <PartyEditor title="បុគ្គលមានសិទ្ធិចុះបញ្ជី" party={data.buyer} onChange={(buyer) => patch("buyer", buyer)} />
                  <PartyEditor title="បុគ្គលមានកាតព្វកិច្ចចុះបញ្ជី" party={data.seller} onChange={(seller) => patch("seller", seller)} />
                </div>
              )}

                {activeSection === "other" && (
                <div className="space-y-3">
                  <Field
                    label="ចំណែករបស់អ្នកសុំសិទ្ធិអវិភាគថ្មី"
                    value={data.newCoOwnerShare}
                    onChange={(v) => patch("newCoOwnerShare", v)}
                  />
                  <Field
                    label="កាលបរិច្ឆេទពាក្យសុំ"
                    value={data.applicationDate}
                    onChange={(v) => patch("applicationDate", v)}
                    placeholder="dd.mm.yyyy"
                  />
                </div>
              )}

                {activeSection === "property" && (
                <div className="space-y-3">
                  <Field label="ទីតាំងដី" value={data.location} onChange={(v) => patch("location", v)} />
                  <Field label="លេខក្បាលដី ឬលេខប័ណ្ណ" value={data.parcelNumber} onChange={(v) => patch("parcelNumber", v)} />
                  <PartyEditor title="សាក្សីទី ១" party={data.witness1} onChange={(witness1) => patch("witness1", witness1)} compact />
                  <PartyEditor title="សាក្សីទី ២" party={data.witness2} onChange={(witness2) => patch("witness2", witness2)} compact />
                  <Field label="ឯកសារភ្ជាប់" value={data.attachments} onChange={(v) => patch("attachments", v)} />
                </div>
                )}
              </div>
            )}
          </div>
        </aside>

        <main className="min-w-0 lg:col-span-8 lg:order-1">
          <div id="land-parcel-print" className="overflow-x-auto space-y-6 pb-6">
            <A4Page mode="fixed" className="min-w-[794px] bg-white px-12 py-8 font-battambang text-[13px] text-black">
              <div className="text-center leading-5">
                <p className="font-semibold">ព្រះរាជាណាចក្រកម្ពុជា</p>
                <p>ជាតិ សាសនា ព្រះមហាក្សត្រ</p>
                <p className="mt-4 font-bold">ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ</p>
                <p className="text-[11px]">(២)</p>
              </div>

              <p className="mt-5 indent-8 leading-6">
                តាមកម្មវត្ថុ និងយោងខាងលើ យើងខ្ញុំសូមស្នើសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិដូចខាងក្រោម ៖
              </p>

              <h3 className="mt-3 font-bold">ក- គោលបំណងនៃការចុះបញ្ជី ៖</h3>
              <div className="ml-6 space-y-1 leading-5">
                {purposes.map((purpose) => (
                  <p key={purpose}><Check checked={data.purpose === purpose} />{purpose}</p>
                ))}
                {data.purpose.includes("កម្មសិទ្ធិអវិភាគ") && (
                  <p>ឈ្មោះ <Line value={data.coOwnerName} /> នៃលេខ <Line value={data.coOwnerNumber} /></p>
                )}
              </div>

              <h3 className="mt-3 font-bold">ខ- មូលហេតុ ៖</h3>
              <div className="ml-6 space-y-1 leading-5">
                {causes.slice(0, 3).map((cause) => (
                  <p key={cause}><Check checked={data.cause === cause} />{cause} ចុះថ្ងៃទី <Line value={data.cause === cause ? data.causeDate : ""} /> ខែ <Line value="" /> ឆ្នាំ <Line value="" /></p>
                ))}
              </div>

              <div className="mt-6 border-t border-black pt-2 text-[10px] leading-4">
                <p>– (១) និង (២) ក្នុងករណីបុគ្គលមានសិទ្ធិចុះបញ្ជី ឬបុគ្គលមានកាតព្វកិច្ចចុះបញ្ជីជានីតិបុគ្គល ត្រូវសរសេរនាមករណ៍ និងអាសយដ្ឋានដែលជាទីស្នាក់ការរបស់នីតិបុគ្គលនោះ។</p>
                <p>– (៣) ក្នុងករណីពាក្យសុំចុះបញ្ជីដាក់នៅរដ្ឋបាលសុរិយោដី ក្រុង/ស្រុក/ខណ្ឌ ត្រូវសរសេរបន្ថែមថា ...</p>
              </div>
            </A4Page>

            <A4Page mode="fixed" className="min-w-[794px] bg-white px-12 py-8 font-battambang text-[13px] text-black">
              <div className="ml-6 space-y-1 leading-5">
                {causes.slice(3).map((cause) => (
                  <p key={cause}><Check checked={data.cause === cause} />{cause} ចុះថ្ងៃទី <Line value={data.cause === cause ? data.causeDate : ""} /> ខែ <Line value="" /> ឆ្នាំ <Line value="" /></p>
                ))}
              </div>

              <h3 className="mt-4 font-bold">គ- បុគ្គលមានសិទ្ធិចុះបញ្ជី</h3>
              <div className="ml-6 space-y-1 leading-5">
                <p>- ឈ្មោះ <Line value={data.buyer.name} /></p>
                <p>- ថ្ងៃ ខែ ឆ្នាំកំណើត និងទីកន្លែងកំណើត <Line value={`${data.buyer.dob} ${data.buyer.pob}`.trim()} /></p>
                <p>- ឈ្មោះឪពុក <Line value={data.buyer.father} /> ឈ្មោះម្តាយ <Line value={data.buyer.mother} /></p>
                <p>- អាសយដ្ឋាន <Line value={data.buyer.address} /></p>
              </div>

              <h3 className="mt-3 font-bold">– បុគ្គលមានកាតព្វកិច្ចចុះបញ្ជី</h3>
              <div className="ml-6 space-y-1 leading-5">
                <p>- ឈ្មោះ <Line value={data.seller.name} /></p>
                <p>- ថ្ងៃ ខែ ឆ្នាំកំណើត និងទីកន្លែងកំណើត <Line value={`${data.seller.dob} ${data.seller.pob}`.trim()} /></p>
                <p>- ឈ្មោះឪពុក <Line value={data.seller.father} /> ឈ្មោះម្តាយ <Line value={data.seller.mother} /></p>
                <p>- អាសយដ្ឋាន <Line value={data.seller.address} /></p>
              </div>

              <h3 className="mt-3 font-bold">ឃ- ចំណុចផ្សេងៗទៀតដែលត្រូវចុះបញ្ជី</h3>
              <p className="ml-6">- ចំណែករបស់អ្នកសុំសិទ្ធិអវិភាគថ្មី <Line value={data.newCoOwnerShare} /></p>

              <h3 className="mt-3 font-bold">ង- អត្តសញ្ញាណ នៃអចលនវត្ថុ</h3>
              <p className="ml-6">- ទីតាំងដី <Line value={data.location} /></p>
              <p className="ml-6">- លេខក្បាលដី ឬលេខប័ណ្ណ <Line value={data.parcelNumber} /></p>

              <p className="mt-5 indent-8 leading-6">អាស្រ័យហេតុនេះ សូមលោក/លោកស្រីប្រធានមន្ទីរ មេត្តាពិនិត្យ និងសម្រេចអនុញ្ញាតឱ្យចុះបញ្ជីតាមសំណើខាងលើ។</p>
              <p className="mt-5 text-right">ថ្ងៃ <Line value={data.applicationDate} /></p>
              <div className="mt-8 grid grid-cols-2 text-center">
                <div>អ្នកមានសិទ្ធិចុះបញ្ជី</div>
                <div>អ្នកមានកាតព្វកិច្ចចុះបញ្ជី</div>
              </div>
              <p className="mt-8">សាក្សី៖ <Line value={data.witness1.name} /> / <Line value={data.witness2.name} /></p>
              <p>ឯកសារភ្ជាប់៖ <Line value={data.attachments} /></p>
            </A4Page>
          </div>
        </main>
      </div>
    </div>
  );
}
