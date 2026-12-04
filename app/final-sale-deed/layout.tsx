import { SidebarPageLayout } from "@/components/sidebar-page-layout";

export default function FinalSaleDeedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarPageLayout>{children}</SidebarPageLayout>;
}
