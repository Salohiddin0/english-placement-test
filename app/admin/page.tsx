import { createClient } from "@/lib/supabase/server"
import { DashboardStats } from "@/components/admin/dashboard-stats"
import { RecentResults } from "@/components/admin/recent-results"

export default async function AdminDashboard() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("profiles").select("*, level:levels(*)").eq("id", user?.id).single()

  const isSuperAdmin = profile?.role === "super_admin"

  // Get stats
  let resultsQuery = supabase.from("results").select("*", { count: "exact" })
  let questionsQuery = supabase.from("questions").select("*", { count: "exact" })

  if (!isSuperAdmin && profile?.assigned_level_id) {
    resultsQuery = resultsQuery.eq("level_id", profile.assigned_level_id)
    questionsQuery = questionsQuery.eq("level_id", profile.assigned_level_id)
  }

  const [resultsData, questionsData] = await Promise.all([resultsQuery, questionsQuery])

  const totalStudents = resultsData.count || 0
  const totalQuestions = questionsData.count || 0

  // Calculate average score
  const results = resultsData.data || []
  const averageScore =
    results.length > 0 ? Math.round(results.reduce((acc, r) => acc + r.percentage, 0) / results.length) : 0

  // Get recent results
  let recentQuery = supabase
    .from("results")
    .select("*, level:levels(*)")
    .order("created_at", { ascending: false })
    .limit(10)

  if (!isSuperAdmin && profile?.assigned_level_id) {
    recentQuery = recentQuery.eq("level_id", profile.assigned_level_id)
  }

  const { data: recentResults } = await recentQuery

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          {isSuperAdmin ? "Overview of all levels" : `Managing ${profile?.level?.name || "your level"}`}
        </p>
      </div>

      <DashboardStats totalStudents={totalStudents} totalQuestions={totalQuestions} averageScore={averageScore} />

      <RecentResults results={recentResults || []} />
    </div>
  )
}
