import { createClient } from "@/lib/supabase/server"
import { QuestionsTable } from "@/components/admin/questions-table"

export default async function QuestionsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("*, level:levels(*)").eq("id", user?.id).single()

  const isSuperAdmin = profile?.role === "super_admin"

  // Fetch questions with level filter for teachers
  let query = supabase.from("questions").select("*, level:levels(*)").order("created_at", { ascending: false })

  if (!isSuperAdmin && profile?.assigned_level_id) {
    query = query.eq("level_id", profile.assigned_level_id)
  }

  const { data: questions } = await query

  // Fetch levels
  let levelsQuery = supabase.from("levels").select("*").order("display_order", { ascending: true })

  // Teachers can only add questions to their assigned level
  if (!isSuperAdmin && profile?.assigned_level_id) {
    levelsQuery = levelsQuery.eq("id", profile.assigned_level_id)
  }

  const { data: levels } = await levelsQuery

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Questions</h1>
        <p className="text-muted-foreground">
          {isSuperAdmin
            ? "Manage questions for all levels"
            : `Manage questions for ${profile?.level?.name || "your level"}`}
        </p>
      </div>

      <QuestionsTable
        questions={questions || []}
        levels={levels || []}
        isSuperAdmin={isSuperAdmin}
        assignedLevelId={profile?.assigned_level_id}
      />
    </div>
  )
}
