import type { Metadata } from "next";
import { TransferApplicationForm } from "@/components/transfer-application-form";
import { TransferFinalSaleDeedView } from "@/components/transfer-final-sale-deed-view";
import { CoOwnershipView } from "@/components/co-ownership-view";

export const metadata: Metadata = {
  title: "ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ | Transfer Application",
  description: "ទម្រង់ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរកម្មសិទ្ធិ (១-១០ នាក់)",
};

export default async function TransferApplicationPage({
  searchParams,
}: {
  searchParams: Promise<{ doc?: string }>;
}) {
  const params = await searchParams;

  if (params?.doc === "final-sale-deed") {
    return <TransferFinalSaleDeedView />;
  }

  if (params?.doc === "co-ownership") {
    return <CoOwnershipView />;
  }

  return (
    <div className="p-4 print:p-0 print:m-0">
      <TransferApplicationForm />
    </div>
  );
}
