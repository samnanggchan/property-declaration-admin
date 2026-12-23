import { SidebarPageLayout } from "@/components/sidebar-page-layout";

export default function LandParcelDataCollectionFormLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarPageLayout>{children}</SidebarPageLayout>;
}
