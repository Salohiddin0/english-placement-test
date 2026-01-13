import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AdminSidebar } from "@/components/admin/admin-sidebar"
import { AdminHeader } from "@/components/admin/admin-header"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const { data: profile } = await supabase.from("profiles").select("*, level:levels(*)").eq("id", user.id).single()

  if (!profile || !["super_admin", "teacher"].includes(profile.role)) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader profile={profile} />
      <div className="flex">
        <AdminSidebar profile={profile} />
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
