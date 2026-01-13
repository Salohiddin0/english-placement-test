"use client"

import { useLanguage } from "@/lib/language-context"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import type { Question } from "@/lib/types"
import { cn } from "@/lib/utils"

interface TestQuestionProps {
  question: Question
  questionNumber: number
  selectedOption: "a" | "b" | "c" | "d" | null
  onSelect: (option: "a" | "b" | "c" | "d") => void
}

export function TestQuestion({ question, questionNumber, selectedOption, onSelect }: TestQuestionProps) {
  const { t } = useLanguage()

  const options = [
    { key: "a" as const, text: question.option_a },
    { key: "b" as const, text: question.option_b },
    { key: "c" as const, text: question.option_c },
    { key: "d" as const, text: question.option_d },
  ]

  return (
    <Card className="mb-6">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
            {questionNumber}
          </span>
          <p className="text-lg font-medium leading-relaxed pt-1">{question.question}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {options.map((option) => (
          <button
            key={option.key}
            onClick={() => onSelect(option.key)}
            className={cn(
              "w-full flex items-center gap-4 rounded-lg border p-4 text-left transition-all",
              selectedOption === option.key
                ? "border-primary bg-primary/5 ring-2 ring-primary"
                : "border-border hover:border-primary/50 hover:bg-muted/50",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-medium uppercase",
                selectedOption === option.key
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-muted-foreground/30",
              )}
            >
              {option.key}
            </span>
            <span className="text-foreground">{option.text}</span>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}
