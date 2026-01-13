import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { TeachersTable } from "@/components/admin/teachers-table"

export default async function TeachersPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: currentProfile } = await supabase.from("profiles").select("role").eq("id", user?.id).single()

  // Only super admins can access this page
  if (currentProfile?.role !== "super_admin") {
    redirect("/admin")
  }

  // Fetch all teachers and levels
  const [{ data: teachers }, { data: levels }] = await Promise.all([
    supabase
      .from("profiles")
      .select("*, level:levels(*)")
      .eq("role", "teacher")
      .order("created_at", { ascending: false }),
    supabase.from("levels").select("*").order("display_order", { ascending: true }),
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Teachers</h1>
        <p className="text-muted-foreground">Manage teacher accounts and level assignments</p>
      </div>

      <TeachersTable teachers={teachers || []} levels={levels || []} />
    </div>
  )
}
