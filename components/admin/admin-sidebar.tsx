"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import type { Profile } from "@/lib/types"
import { cn } from "@/lib/utils"
import { LayoutDashboard, Users, HelpCircle, ClipboardList } from "lucide-react"

interface AdminSidebarProps {
  profile: Profile
}

interface AdminSidebarContentProps {
  profile: Profile
  onNavigate?: () => void
}

export function AdminSidebarContent({ profile, onNavigate }: AdminSidebarContentProps) {
  const pathname = usePathname()
  const { t } = useLanguage()

  const isSuperAdmin = profile.role === "super_admin"

  const navItems = [
    {
      href: "/admin",
      label: t("dashboard"),
      icon: LayoutDashboard,
      show: true,
    },
    {
      href: "/admin/teachers",
      label: t("teachers"),
      icon: Users,
      show: isSuperAdmin,
    },
    {
      href: "/admin/questions",
      label: t("questions"),
      icon: HelpCircle,
      show: true,
    },
    {
      href: "/admin/results",
      label: t("results"),
      icon: ClipboardList,
      show: true,
    },
  ]

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="p-4 lg:hidden">
        <p className="font-semibold">{t("adminPanel")}</p>
        <p className="text-xs text-muted-foreground capitalize">
          {profile.role === "super_admin" ? t("superAdmin") : t("teacher")}
        </p>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <item.icon className="h-5 w-5" />
                {item.label}
              </Link>
            )
          })}
      </nav>
    </div>
  )
}

export function AdminSidebar({ profile }: AdminSidebarProps) {
  return (
    <aside className="hidden w-64 border-r bg-card lg:block">
      <AdminSidebarContent profile={profile} />
    </aside>
  )
}
