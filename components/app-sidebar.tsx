"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { NavDocuments } from "@/components/nav-documents";
import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  LayoutDashboardIcon,
  ChartBarIcon,
  UsersIcon,
  FileTextIcon,
  Settings2Icon,
  CircleHelpIcon,
  SearchIcon,
  DatabaseIcon,
  FileChartColumnIcon,
  FileIcon,
  FileCheck2Icon,
  CommandIcon,
} from "lucide-react";

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "Land Declarations",
      url: "/declarations",
      icon: <FileTextIcon />,
    },
    {
      title: "Transfer Application",
      url: "/transfer-application",
      icon: <FileTextIcon />,
      items: [
        {
          title: "ពាក្យសុំផ្ទេរកម្មសិទ្ធិ",
          url: "/transfer-application",
        },
        {
          title: "លក់ផ្តាច់",
          url: "/transfer-application?doc=final-sale-deed",
        },
        {
          title: "ចំណែកទ្រព្យអវិភាគ",
          url: "/transfer-application?doc=co-ownership",
        },
      ],
    },
    {
      title: "Transfer of Perpetual Lease",
      url: "/perpetual-lease-transfer",
      icon: <FileTextIcon />,
    },
    {
      title: "Land Parcel Data Collection",
      url: "/land-parcel-data-collection-form",
      icon: <FileTextIcon />,
    },
    {
      title: "Cadastral Information System",
      url: "/cis",
      icon: <FileTextIcon />,
    },
    {
      title: "Bulk Parcel Update",
      url: "/parcels",
      icon: <DatabaseIcon />,
    },
    {
      title: "Inheritance",
      url: "/inheritance",
      icon: <ChartBarIcon />,
    },
    {
      title: "Required Documents",
      url: "/required-document",
      icon: <FileCheck2Icon />,
    },
    {
      title: "Users",
      url: "/team",
      icon: <UsersIcon />,
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
    },
    {
      title: "Get Help",
      url: "#",
      icon: <CircleHelpIcon />,
    },
    {
      title: "Search",
      url: "#",
      icon: <SearchIcon />,
    },
  ],
  documents: [
    {
      name: "Reports",
      url: "#",
      icon: <FileChartColumnIcon />,
    },
    {
      name: "Word Assistant",
      url: "#",
      icon: <FileIcon />,
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="data-[slot=sidebar-menu-button]:p-1.5!"
              render={<Link href="/dashboard" />}
            >
              <CommandIcon className="size-5!" />
              <span className="text-base font-semibold">Acme Inc.</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} currentPath={pathname} />
        <NavDocuments items={data.documents} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
