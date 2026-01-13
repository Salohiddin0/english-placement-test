"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { createClient } from "@/lib/supabase/client"
import { TestQuestion } from "@/components/student/test-question"
import { TestHeader } from "@/components/student/test-header"
import { TestNavigation } from "@/components/student/test-navigation"
import { ConfirmDialog } from "@/components/confirm-dialog"
import type { Question, Level, StudentInfo, TestAnswer } from "@/lib/types"
import { AlertTriangle } from "lucide-react"

interface TestData {
  level: Level
  studentInfo: StudentInfo
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

export default function TestPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const [testData, setTestData] = useState<TestData | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<TestAnswer[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tabWarning, setTabWarning] = useState(false)
  const startTimeRef = useRef<number>(Date.now())
  const hasSubmittedRef = useRef(false)

  // Load test data and questions
  useEffect(() => {
    async function initTest() {
      const stored = sessionStorage.getItem("testData")
      if (!stored) {
        router.push("/")
        return
      }

      const data: TestData = JSON.parse(stored)
      setTestData(data)
      setTimeLeft(data.level.time_limit_minutes * 60)
      startTimeRef.current = Date.now()

      const supabase = createClient()
      const { data: questionsData, error } = await supabase.from("questions").select("*").eq("level_id", data.level.id)

      if (error) {
        setError(t("error"))
        setLoading(false)
        return
      }

      if (!questionsData || questionsData.length < 30) {
        setError(t("notEnoughQuestions"))
        setLoading(false)
        return
      }

      // Shuffle and take 30 questions
      const shuffled = shuffleArray(questionsData).slice(0, 30)
      setQuestions(shuffled)
      setAnswers(shuffled.map((q) => ({ questionId: q.id, selectedOption: null })))
      setLoading(false)
    }

    initTest()
  }, [router, t])

  // Timer countdown
  useEffect(() => {
    if (loading || timeLeft <= 0 || hasSubmittedRef.current) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          handleSubmit(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [loading])

  // Anti-cheat: detect tab switching
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !hasSubmittedRef.current) {
        setTabWarning(true)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [])

  // Prevent back navigation
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      e.preventDefault()
      window.history.pushState(null, "", window.location.href)
    }

    window.history.pushState(null, "", window.location.href)
    window.addEventListener("popstate", handlePopState)

    return () => window.removeEventListener("popstate", handlePopState)
  }, [])

  // Request fullscreen on start
  useEffect(() => {
    if (!loading && questions.length > 0) {
      try {
        document.documentElement.requestFullscreen?.()
      } catch {
        // Fullscreen not supported or denied
      }
    }
  }, [loading, questions.length])

  const handleAnswer = useCallback(
    (option: "a" | "b" | "c" | "d") => {
      setAnswers((prev) => prev.map((a, i) => (i === currentIndex ? { ...a, selectedOption: option } : a)))
    },
    [currentIndex],
  )

  const handleSubmit = useCallback(
    async (autoSubmit = false) => {
      if (hasSubmittedRef.current || isSubmitting) return
      hasSubmittedRef.current = true
      setIsSubmitting(true)

      try {
        document.exitFullscreen?.()
      } catch {
        // Ignore fullscreen exit errors
      }

      if (!testData) return

      // Calculate score
      let score = 0
      questions.forEach((q, i) => {
        if (answers[i]?.selectedOption === q.correct_option) {
          score++
        }
      })

      const percentage = Math.round((score / questions.length) * 100)
      const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000)

      // Determine recommended level
      let recommendedLevel = testData.level.name
      if (percentage >= 85) {
        const levels = ["Elementary", "Pre-Intermediate", "Intermediate", "Upper-Intermediate", "Advanced"]
        const currentIdx = levels.indexOf(testData.level.name)
        if (currentIdx < levels.length - 1) {
          recommendedLevel = levels[currentIdx + 1]
        }
      } else if (percentage < 50) {
        const levels = ["Elementary", "Pre-Intermediate", "Intermediate", "Upper-Intermediate", "Advanced"]
        const currentIdx = levels.indexOf(testData.level.name)
        if (currentIdx > 0) {
          recommendedLevel = levels[currentIdx - 1]
        }
      }

      // Save result
      const supabase = createClient()
      await supabase.from("results").insert({
        student_name: testData.studentInfo.firstName,
        student_surname: testData.studentInfo.lastName,
        student_phone: testData.studentInfo.phone || null,
        level_id: testData.level.id,
        score,
        total_questions: questions.length,
        percentage,
        recommended_level: recommendedLevel,
        time_taken_seconds: timeTaken,
      })

      // Store results for results page
      sessionStorage.setItem(
        "testResults",
        JSON.stringify({
          score,
          totalQuestions: questions.length,
          percentage,
          recommendedLevel,
          levelName: testData.level.name,
          studentName: `${testData.studentInfo.firstName} ${testData.studentInfo.lastName}`,
        }),
      )

      sessionStorage.removeItem("testData")
      router.push("/results")
    },
    [testData, questions, answers, router, isSubmitting],
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">{t("loading")}</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="max-w-md text-center">
          <AlertTriangle className="mx-auto h-12 w-12 text-destructive mb-4" />
          <h1 className="text-xl font-semibold mb-2">{t("error")}</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <button onClick={() => router.push("/")} className="text-primary hover:underline">
            {t("back")}
          </button>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentIndex]
  const unansweredCount = answers.filter((a) => !a.selectedOption).length

  return (
    <div className="min-h-screen bg-background">
      {/* Tab Warning Overlay */}
      {tabWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-sm">
          <div className="max-w-md p-6 text-center">
            <AlertTriangle className="mx-auto h-16 w-16 text-destructive mb-4" />
            <h2 className="text-2xl font-bold mb-2">Warning!</h2>
            <p className="text-muted-foreground mb-4">
              Tab switching detected. Please stay on the test page to avoid disqualification.
            </p>
            <button
              onClick={() => setTabWarning(false)}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
            >
              Continue Test
            </button>
          </div>
        </div>
      )}

      <TestHeader
        currentQuestion={currentIndex + 1}
        totalQuestions={questions.length}
        timeLeft={timeLeft}
        levelName={testData?.level.name || ""}
      />

      <main className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <TestQuestion
            question={currentQuestion}
            questionNumber={currentIndex + 1}
            selectedOption={answers[currentIndex]?.selectedOption}
            onSelect={handleAnswer}
          />

          <TestNavigation
            currentIndex={currentIndex}
            totalQuestions={questions.length}
            answers={answers}
            onPrevious={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            onNext={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
            onJump={setCurrentIndex}
            onSubmit={() => setShowSubmitDialog(true)}
          />
        </div>
      </main>

      <ConfirmDialog
        open={showSubmitDialog}
        onOpenChange={setShowSubmitDialog}
        title={t("confirmSubmit")}
        description={unansweredCount > 0 ? `${t("unansweredQuestions")}: ${unansweredCount}` : undefined}
        onConfirm={() => handleSubmit(false)}
        isLoading={isSubmitting}
      />
    </div>
  )
}
