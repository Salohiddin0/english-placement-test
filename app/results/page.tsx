"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { LanguageSwitcher } from "@/components/language-switcher"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, CheckCircle, Award, RotateCcw } from "lucide-react"

interface TestResults {
  score: number
  totalQuestions: number
  percentage: number
  recommendedLevel: string
  levelName: string
  studentName: string
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export default function ResultsPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [results, setResults] = useState<TestResults | null>(null)

  useEffect(() => {
    const stored = sessionStorage.getItem("testResults")
    if (!stored) {
      router.push("/")
      return
    }
    setResults(JSON.parse(stored))
  }, [router])

  const handleTakeAnother = () => {
    sessionStorage.removeItem("testResults")
    router.push("/")
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t("loading")}</div>
      </div>
    )
  }

  const getScoreColor = () => {
    if (results.percentage >= 80) return "text-green-600 dark:text-green-400"
    if (results.percentage >= 60) return "text-primary"
    if (results.percentage >= 40) return "text-yellow-600 dark:text-yellow-400"
    return "text-destructive"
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
        <div className="mx-auto max-w-lg">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle className="h-10 w-10 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground">{t("testCompleted")}</h1>
            <p className="mt-2 text-muted-foreground">{results.studentName}</p>
          </div>

          <Card className="mb-6">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-lg text-muted-foreground">{t("yourScore")}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className={`text-6xl font-bold ${getScoreColor()}`}>{results.percentage}%</div>
              <p className="mt-2 text-muted-foreground">
                {results.score} / {results.totalQuestions} {t("correctAnswers").toLowerCase()}
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader className="text-center pb-2">
              <CardTitle className="flex items-center justify-center gap-2 text-lg">
                <Award className="h-5 w-5 text-primary" />
                {t("recommendedLevel")}
              </CardTitle>
              <CardDescription>
                {t("level")}: {t(levelKeys[results.levelName] || results.levelName)}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-2xl font-bold text-primary">
                {t(levelKeys[results.recommendedLevel] || results.recommendedLevel)}
              </div>
            </CardContent>
          </Card>

          <p className="mb-6 text-center text-muted-foreground">{t("thankYou")}</p>

          <Button onClick={handleTakeAnother} className="w-full gap-2" size="lg">
            <RotateCcw className="h-4 w-4" />
            {t("takeAnotherTest")}
          </Button>
        </div>
      </main>
    </div>
  )
}
