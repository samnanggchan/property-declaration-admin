import type { Metadata } from "next";
import { LandParcelDataCollectionForm } from "@/components/land-parcel-data-collection-form";

export const metadata: Metadata = {
  title:
    " Land Parcel Data Collection Form | ទម្រង់បែបបទនៃការប្រមូលទិន្ន័យក្បាលដី ",
};

export default function LandParcelDataCollectionFormPage() {
  return (
    <div className="p-4 print:p-0 print:m-0">
      <LandParcelDataCollectionForm />
    </div>
  );
}
