"use client"

import type React from "react"

import { useLanguage } from "@/lib/language-context"
import { Card, CardContent } from "@/components/ui/card"
import type { Level } from "@/lib/types"
import { BookOpen, GraduationCap, Award, Trophy, Star } from "lucide-react"

interface LevelSelectorProps {
  levels: Level[]
  onSelect: (level: Level) => void
}

const levelIcons: Record<string, React.ReactNode> = {
  Elementary: <BookOpen className="h-8 w-8" />,
  "Pre-Intermediate": <GraduationCap className="h-8 w-8" />,
  Intermediate: <Award className="h-8 w-8" />,
  "Upper-Intermediate": <Trophy className="h-8 w-8" />,
  Advanced: <Star className="h-8 w-8" />,
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export function LevelSelector({ levels, onSelect }: LevelSelectorProps) {
  const { t } = useLanguage()

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {levels.map((level, index) => (
        <Card
          key={level.id}
          className="group cursor-pointer transition-all duration-200 hover:border-primary hover:shadow-lg"
          onClick={() => onSelect(level)}
        >
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              {levelIcons[level.name] || <BookOpen className="h-8 w-8" />}
            </div>
            <div>
              <h3 className="text-xl font-semibold text-foreground">{t(levelKeys[level.name] || level.name)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {level.time_limit_minutes} {t("timeRemaining").toLowerCase().includes("vaqt") ? "daqiqa" : "minutes"}
              </p>
            </div>
            <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="bg-primary transition-all duration-300 group-hover:bg-primary"
                style={{ width: `${((index + 1) / levels.length) * 100}%` }}
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
