import type { Metadata } from "next";
import { PerpetualLeaseTransferForm } from "@/components/perpetual-lease-transfer-form";

export const metadata: Metadata = {
  title:
    "ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរសិទ្ធិជួលអចិន្រ្តៃយ៍ | Application for Registration of Transfer of Perpetual Lease",
  description:
    "ទម្រង់ពាក្យសុំចុះបញ្ជីអំពីការផ្ទេរសិទ្ធិជួលអចិន្រ្តៃយ៍ (១-១០ នាក់)",
};

export default function PerpetualLeaseTransferPage() {
  return (
    <div className="p-4 print:p-0 print:m-0">
      <PerpetualLeaseTransferForm />
    </div>
  );
}
