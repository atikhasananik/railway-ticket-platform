"use client"

import Link from "next/link"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
  isDashboardNavItemActive,
  type DashboardNavGroup,
} from "@/config/dashboard"
import { cn } from "@/lib/utils"

type DashboardNavProps = {
  nav: DashboardNavGroup[]
  pathname: string
}

const activeItemClasses =
  "data-active:bg-success-surface data-active:font-semibold data-active:text-on-success-surface data-active:hover:bg-success-surface data-active:hover:text-on-success-surface"

/** Role-aware sidebar navigation, rendered inside the shadcn sidebar. */
export function DashboardNav({ nav, pathname }: DashboardNavProps) {
  return (
    <nav aria-label="Dashboard navigation" className="flex flex-col">
      {nav.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel className="font-label text-[11px] tracking-wider uppercase">
            {group.label}
          </SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => {
                const Icon = item.icon
                const active = isDashboardNavItemActive(pathname, item)

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={active}
                      aria-current={active ? "page" : undefined}
                      tooltip={item.label}
                      className={cn(
                        "group-data-[collapsible=icon]:mx-auto",
                        activeItemClasses
                      )}
                    >
                      <Icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </nav>
  )
}
