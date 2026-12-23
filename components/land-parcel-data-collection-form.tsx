"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import { sections, Item } from "@/components/land-parcel-data-collection-sections";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const codeParts = [
  ["រាជធានី-ខេត្ត", 2],
  ["ក្រុង-ស្រុក-ខណ្ឌ", 2],
  ["ឃុំ-សង្កាត់", 2],
  ["ភូមិ", 2],
  ["លេខក្បាលដី", 4],
] as const;

const ownerRows = [
  "អត្តសញ្ញាណបណ្ណ/សំបុត្រកំណើត",
  "ឈ្មោះ",
  "ថ្ងៃ ខែ ឆ្នាំកំណើត",
  "ទីកន្លែងកំណើត",
  "សញ្ជាតិ",
  "ឈ្មោះឪពុក",
  "ឈ្មោះម្ដាយ",
  "ទីលំនៅបច្ចុប្បន្ន",
];

function pickOne(event: ChangeEvent<HTMLInputElement>) {
  const box = event.target;
  if (!box.checked) return;
  box.form?.querySelectorAll<HTMLInputElement>(`input[name="${box.name}"]`).forEach((item) => {
    item.checked = item === box;
  });
}

function Row({
  item,
  sectionId,
  itemIndex,
}: {
  item: Item;
  sectionId: string;
  itemIndex: number;
}) {
  switch (item.kind) {
    case "heading":
      return (
        <h3
          id={`${sectionId}-heading-${itemIndex}`}
          className="md:col-span-2 mt-2 scroll-mt-4 text-sm font-bold"
        >
          {item.label}
        </h3>
      );
    case "text":
      return (
        <div
          id={`${sectionId}-heading-${itemIndex}`}
          className="scroll-mt-4 space-y-1.5"
        >
          {item.label && <Label htmlFor={item.name}>{item.label}</Label>}
          <Input id={item.name} name={item.name} type={item.type ?? "text"} />
        </div>
      );
    case "check":
      return (
        <fieldset
          id={`${sectionId}-heading-${itemIndex}`}
          className="scroll-mt-4 md:col-span-2 space-y-2 rounded-xl border border-border/70 p-3"
        >
          {item.label && <legend className="px-1 text-sm font-semibold">{item.label}</legend>}
          <div className="grid gap-2 sm:grid-cols-2">
            {item.options.map((option) => (
              <label key={option} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name={item.name}
                  value={option}
                  onChange={item.multi ? undefined : pickOne}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      );
    case "code":
      return (
        <div className="md:col-span-2 grid gap-3 sm:grid-cols-5">
          {codeParts.map(([label, size], partIndex) => (
            <div key={label} className="space-y-1.5">
              <Label htmlFor={`code${partIndex}`}>{label}</Label>
              <Input
                id={`code${partIndex}`}
                name={`code${partIndex}`}
                inputMode="numeric"
                maxLength={size}
                pattern={`[0-9]{${size}}`}
              />
            </div>
          ))}
        </div>
      );
    case "owners":
      return (
        <div className="md:col-span-2 overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full min-w-[620px] border-collapse text-sm">
            <thead>
              <tr className="bg-muted/40">
                <th className="border-b p-2 text-left" />
                <th className="border-b p-2">ប្ដី</th>
                <th className="border-b p-2">ប្រពន្ធ</th>
              </tr>
            </thead>
            <tbody>
              {ownerRows.map((row, rowIndex) => (
                <tr key={row}>
                  <th scope="row" className="border-b p-2 text-left font-medium">{row}</th>
                  {["husband", "wife"].map((who) => (
                    <td key={who} className="border-b p-2">
                      <Input name={`${who}${rowIndex}`} aria-label={`${row} ${who}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "neighbors":
      return (
        <div className="md:col-span-2 grid gap-2 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, neighborIndex) => (
            <div key={neighborIndex} className="grid grid-cols-[1fr_1.4fr] gap-2">
              <Input name={`neighborNo${neighborIndex}`} placeholder="ក្បាលដី លេខ" aria-label="ក្បាលដី លេខ" />
              <Input name={`neighborName${neighborIndex}`} placeholder="ឈ្មោះ" aria-label="ឈ្មោះ" />
            </div>
          ))}
        </div>
      );
  }
}

export function LandParcelDataCollectionForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log(Array.from(new FormData(event.currentTarget).entries()));
    setMessage("បានពិនិត្យក្នុង console (មិនទាន់រក្សាទុកក្នុង server ទេ)");
  }

  return (
    <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="h-fit rounded-[2rem] border-border/60 shadow-lg lg:sticky lg:top-4 lg:order-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">មាតិកា</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 px-5 pb-5">
          {sections.map((section) => {
            const subheadings: { label: string; itemIndex: number }[] = [];
            section.items.forEach((item, itemIndex) => {
              if ("label" in item && /^[១២៣៤៥៦៧៨]/.test(item.label)) {
                subheadings.push({ label: item.label, itemIndex });
              }
            });

            return (
              <div key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-lg px-1 py-1.5 text-sm leading-5 text-foreground/90 hover:bg-muted/60 hover:text-primary"
                >
                  {section.title}
                </a>
                {subheadings.map(({ label, itemIndex }) => (
                  <a
                    key={`${section.id}-${itemIndex}`}
                    href={`#${section.id}-heading-${itemIndex}`}
                    className="block py-1 pl-5 text-sm leading-5 text-foreground/75 hover:text-primary"
                  >
                    {label}
                  </a>
                ))}
              </div>
            );
          })}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="min-w-0 space-y-4 lg:order-1">
        <h1 className="text-xl font-bold">ទម្រង់បែបបទនៃការប្រមូលទិន្នន័យក្បាលដី</h1>
        {sections.map((section) => (
          <Card key={section.id} id={section.id} className="scroll-mt-4">
            <CardHeader><CardTitle>{section.title}</CardTitle></CardHeader>
            <Separator />
            <CardContent className="grid gap-4 md:grid-cols-2">
              {section.items.map((item, index) => (
                <Row
                  key={`${section.id}-${index}`}
                  item={item}
                  sectionId={section.id}
                  itemIndex={index}
                />
              ))}
            </CardContent>
          </Card>
        ))}
        <div className="flex items-center gap-3">
          <Button type="submit">រក្សាទុក</Button>
          <p role="status" className="text-sm text-muted-foreground">{message}</p>
        </div>
      </form>
    </section>
  );
}
