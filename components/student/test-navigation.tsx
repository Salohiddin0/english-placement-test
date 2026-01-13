"use client"

import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"
import type { TestAnswer } from "@/lib/types"
import { ChevronLeft, ChevronRight, Send } from "lucide-react"
import { cn } from "@/lib/utils"

interface TestNavigationProps {
  currentIndex: number
  totalQuestions: number
  answers: TestAnswer[]
  onPrevious: () => void
  onNext: () => void
  onJump: (index: number) => void
  onSubmit: () => void
}

export function TestNavigation({
  currentIndex,
  totalQuestions,
  answers,
  onPrevious,
  onNext,
  onJump,
  onSubmit,
}: TestNavigationProps) {
  const { t } = useLanguage()
  const isFirst = currentIndex === 0
  const isLast = currentIndex === totalQuestions - 1

  return (
    <div className="space-y-6">
      {/* Question Grid */}
      <div className="flex flex-wrap gap-2 justify-center">
        {answers.map((answer, index) => (
          <button
            key={index}
            onClick={() => onJump(index)}
            className={cn(
              "h-9 w-9 rounded-lg text-sm font-medium transition-all",
              index === currentIndex
                ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2"
                : answer.selectedOption
                  ? "bg-primary/20 text-primary hover:bg-primary/30"
                  : "bg-muted text-muted-foreground hover:bg-muted/80",
            )}
          >
            {index + 1}
          </button>
        ))}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4">
        <Button variant="outline" onClick={onPrevious} disabled={isFirst} className="gap-2 bg-transparent">
          <ChevronLeft className="h-4 w-4" />
          {t("previous")}
        </Button>

        {isLast ? (
          <Button onClick={onSubmit} className="gap-2">
            <Send className="h-4 w-4" />
            {t("submitTest")}
          </Button>
        ) : (
          <Button onClick={onNext} className="gap-2">
            {t("next")}
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  )
}
