import { createClient } from "@/lib/supabase/server"
import { ResultsTable } from "@/components/admin/results-table"

export default async function ResultsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("*, level:levels(*)").eq("id", user?.id).single()

  const isSuperAdmin = profile?.role === "super_admin"

  // Fetch results with level filter for teachers
  let query = supabase.from("results").select("*, level:levels(*)").order("created_at", { ascending: false })

  if (!isSuperAdmin && profile?.assigned_level_id) {
    query = query.eq("level_id", profile.assigned_level_id)
  }

  const { data: results } = await query

  // Fetch levels for filter
  const { data: levels } = await supabase.from("levels").select("*").order("display_order", { ascending: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Results</h1>
        <p className="text-muted-foreground">
          {isSuperAdmin ? "View all student test results" : `Results for ${profile?.level?.name || "your level"}`}
        </p>
      </div>

      <ResultsTable results={results || []} levels={levels || []} isSuperAdmin={isSuperAdmin} />
    </div>
  )
}
