import type { Metadata } from "next";
import { LandParcelDataCollectionForm } from "@/components/land-parcel-data-collection-form";

export const metadata: Metadata = {
  title: "Land Parcel Data Collection Form",
};

export default function LandParcelDataCollectionFormPage() {
  return (
    <main className="p-4 font-battambang">
      <LandParcelDataCollectionForm />
    </main>
  );
}
