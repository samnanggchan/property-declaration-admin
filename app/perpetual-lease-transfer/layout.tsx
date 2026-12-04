import { SidebarPageLayout } from "@/components/sidebar-page-layout";

export default function PerpetualLeaseTransferLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarPageLayout>{children}</SidebarPageLayout>;
}
