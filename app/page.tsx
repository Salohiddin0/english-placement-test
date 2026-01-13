"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/lib/language-context"
import { LanguageSwitcher } from "@/components/language-switcher"
import { ThemeToggle } from "@/components/theme-toggle"
import { LevelSelector } from "@/components/student/level-selector"
import { StudentInfoForm } from "@/components/student/student-info-form"
import { createClient } from "@/lib/supabase/client"
import type { Level, StudentInfo } from "@/lib/types"
import { BookOpen } from "lucide-react"

export default function Home() {
  const { t } = useLanguage()
  const [levels, setLevels] = useState<Level[]>([])
  const [selectedLevel, setSelectedLevel] = useState<Level | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchLevels() {
      const supabase = createClient()
      const { data, error } = await supabase.from("levels").select("*").order("display_order", { ascending: true })

      if (!error && data) {
        setLevels(data)
      }
      setLoading(false)
    }
    fetchLevels()
  }, [])

  const handleStartTest = (studentInfo: StudentInfo) => {
    if (!selectedLevel) return

    // Store test data in sessionStorage for the test page
    sessionStorage.setItem(
      "testData",
      JSON.stringify({
        level: selectedLevel,
        studentInfo,
      }),
    )

    window.location.href = "/test"
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t("loading")}</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">{t("academyName")}</span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {!selectedLevel ? (
          <div className="mx-auto max-w-4xl">
            <div className="mb-12 text-center">
              <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">
                {t("welcome")} <span className="text-primary">{t("academyName")}</span>
              </h1>
              <p className="text-lg text-muted-foreground">{t("englishPlacementTest")}</p>
            </div>

            <div className="mb-8 text-center">
              <h2 className="text-2xl font-semibold text-foreground">{t("selectLevel")}</h2>
            </div>

            <LevelSelector levels={levels} onSelect={setSelectedLevel} />
          </div>
        ) : (
          <div className="mx-auto max-w-md">
            <StudentInfoForm level={selectedLevel} onBack={() => setSelectedLevel(null)} onSubmit={handleStartTest} />
          </div>
        )}
      </main>
    </div>
  )
}
