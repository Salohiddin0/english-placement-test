"use client"

import { useLanguage } from "@/lib/language-context"
import { Clock, BookOpen } from "lucide-react"
import { Progress } from "@/components/ui/progress"

interface TestHeaderProps {
  currentQuestion: number
  totalQuestions: number
  timeLeft: number
  levelName: string
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export function TestHeader({ currentQuestion, totalQuestions, timeLeft, levelName }: TestHeaderProps) {
  const { t } = useLanguage()

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = (currentQuestion / totalQuestions) * 100
  const isLowTime = timeLeft < 300 // Less than 5 minutes

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium">{t(levelKeys[levelName] || levelName)}</p>
              <p className="text-xs text-muted-foreground">
                {t("question")} {currentQuestion} {t("of")} {totalQuestions}
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-lg px-4 py-2 ${isLowTime ? "bg-destructive/10 text-destructive" : "bg-muted"}`}
          >
            <Clock className="h-4 w-4" />
            <span className="font-mono text-lg font-semibold">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </span>
          </div>
        </div>

        <Progress value={progress} className="h-1" />
      </div>
    </header>
  )
}
