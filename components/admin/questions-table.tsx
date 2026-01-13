"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/lib/language-context"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Question, Level } from "@/lib/types"
import { Plus, Pencil, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react"
import { ConfirmDialog } from "@/components/confirm-dialog"

interface QuestionsTableProps {
  questions: Question[]
  levels: Level[]
  isSuperAdmin: boolean
  assignedLevelId: string | null
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

const ITEMS_PER_PAGE = 10

export function QuestionsTable({
  questions: initialQuestions,
  levels,
  isSuperAdmin,
  assignedLevelId,
}: QuestionsTableProps) {
  const router = useRouter()
  const { t } = useLanguage()
  const [questions, setQuestions] = useState(initialQuestions)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [currentPage, setCurrentPage] = useState(1)

  // Form state
  const [questionText, setQuestionText] = useState("")
  const [optionA, setOptionA] = useState("")
  const [optionB, setOptionB] = useState("")
  const [optionC, setOptionC] = useState("")
  const [optionD, setOptionD] = useState("")
  const [correctOption, setCorrectOption] = useState<"a" | "b" | "c" | "d">("a")
  const [levelId, setLevelId] = useState("")

  // Filter questions
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = search === "" || q.question.toLowerCase().includes(search.toLowerCase())
    const matchesLevel = levelFilter === "all" || q.level_id === levelFilter
    return matchesSearch && matchesLevel
  })

  // Pagination
  const totalPages = Math.ceil(filteredQuestions.length / ITEMS_PER_PAGE)
  const paginatedQuestions = filteredQuestions.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  const resetForm = () => {
    setQuestionText("")
    setOptionA("")
    setOptionB("")
    setOptionC("")
    setOptionD("")
    setCorrectOption("a")
    setLevelId(assignedLevelId || levels[0]?.id || "")
    setSelectedQuestion(null)
    setError(null)
  }

  const openAddDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (question: Question) => {
    setSelectedQuestion(question)
    setQuestionText(question.question)
    setOptionA(question.option_a)
    setOptionB(question.option_b)
    setOptionC(question.option_c)
    setOptionD(question.option_d)
    setCorrectOption(question.correct_option)
    setLevelId(question.level_id)
    setIsDialogOpen(true)
  }

  const openDeleteDialog = (question: Question) => {
    setSelectedQuestion(question)
    setIsDeleteOpen(true)
  }

  const handleSubmit = async () => {
    if (!questionText || !optionA || !optionB || !optionC || !optionD || !levelId) {
      setError("Please fill in all required fields")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      const questionData = {
        question: questionText,
        option_a: optionA,
        option_b: optionB,
        option_c: optionC,
        option_d: optionD,
        correct_option: correctOption,
        level_id: levelId,
        updated_at: new Date().toISOString(),
      }

      if (selectedQuestion) {
        // Update existing question
        const { error: updateError } = await supabase
          .from("questions")
          .update(questionData)
          .eq("id", selectedQuestion.id)

        if (updateError) throw updateError

        setQuestions((prev) =>
          prev.map((q) =>
            q.id === selectedQuestion.id
              ? {
                  ...q,
                  ...questionData,
                  level: levels.find((l) => l.id === levelId),
                }
              : q,
          ),
        )
      } else {
        // Create new question
        const { data, error: insertError } = await supabase
          .from("questions")
          .insert(questionData)
          .select("*, level:levels(*)")
          .single()

        if (insertError) throw insertError

        setQuestions((prev) => [data, ...prev])
      }

      setIsDialogOpen(false)
      resetForm()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedQuestion) return

    setIsLoading(true)

    try {
      const supabase = createClient()
      const { error } = await supabase.from("questions").delete().eq("id", selectedQuestion.id)

      if (error) throw error

      setQuestions((prev) => prev.filter((q) => q.id !== selectedQuestion.id))
      setIsDeleteOpen(false)
      setSelectedQuestion(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <CardTitle>{t("questions")}</CardTitle>
            <span className="text-sm text-muted-foreground">({filteredQuestions.length} total)</span>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search questions..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-9 w-full sm:w-[200px]"
              />
            </div>
            {isSuperAdmin && (
              <Select
                value={levelFilter}
                onValueChange={(v) => {
                  setLevelFilter(v)
                  setCurrentPage(1)
                }}
              >
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Filter by level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  {levels.map((level) => (
                    <SelectItem key={level.id} value={level.id}>
                      {t(levelKeys[level.name] || level.name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button onClick={openAddDialog} className="gap-2">
              <Plus className="h-4 w-4" />
              {t("addQuestion")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {paginatedQuestions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">{t("noQuestions")}</p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50%]">{t("questionText")}</TableHead>
                      <TableHead>{t("level")}</TableHead>
                      <TableHead>{t("correctOption")}</TableHead>
                      <TableHead className="text-right">{t("actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedQuestions.map((question) => (
                      <TableRow key={question.id}>
                        <TableCell className="font-medium">
                          <p className="line-clamp-2">{question.question}</p>
                        </TableCell>
                        <TableCell>{t(levelKeys[question.level?.name || ""] || question.level?.name || "")}</TableCell>
                        <TableCell>
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary uppercase">
                            {question.correct_option}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => openEditDialog(question)}>
                              <Pencil className="h-4 w-4" />
                              <span className="sr-only">{t("edit")}</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive"
                              onClick={() => openDeleteDialog(question)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span className="sr-only">{t("delete")}</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedQuestion ? t("edit") : t("addQuestion")}</DialogTitle>
            <DialogDescription>
              {selectedQuestion ? "Update question details" : "Create a new question for the test"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {levels.length > 1 && (
              <div className="space-y-2">
                <Label htmlFor="level">{t("level")} *</Label>
                <Select value={levelId} onValueChange={setLevelId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a level" />
                  </SelectTrigger>
                  <SelectContent>
                    {levels.map((level) => (
                      <SelectItem key={level.id} value={level.id}>
                        {t(levelKeys[level.name] || level.name)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="question">{t("questionText")} *</Label>
              <Textarea
                id="question"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Enter the question..."
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="optionA">{t("optionA")} *</Label>
                <Input
                  id="optionA"
                  value={optionA}
                  onChange={(e) => setOptionA(e.target.value)}
                  placeholder="Option A"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="optionB">{t("optionB")} *</Label>
                <Input
                  id="optionB"
                  value={optionB}
                  onChange={(e) => setOptionB(e.target.value)}
                  placeholder="Option B"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="optionC">{t("optionC")} *</Label>
                <Input
                  id="optionC"
                  value={optionC}
                  onChange={(e) => setOptionC(e.target.value)}
                  placeholder="Option C"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="optionD">{t("optionD")} *</Label>
                <Input
                  id="optionD"
                  value={optionD}
                  onChange={(e) => setOptionD(e.target.value)}
                  placeholder="Option D"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>{t("correctOption")} *</Label>
              <div className="flex gap-2">
                {(["a", "b", "c", "d"] as const).map((option) => (
                  <Button
                    key={option}
                    type="button"
                    variant={correctOption === option ? "default" : "outline"}
                    className="h-10 w-10 uppercase"
                    onClick={() => setCorrectOption(option)}
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isLoading}>
              {t("cancel")}
            </Button>
            <Button onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? t("loading") : t("save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={`${t("delete")} question?`}
        description="This action cannot be undone. The question will be permanently removed."
        onConfirm={handleDelete}
        isLoading={isLoading}
      />
    </>
  )
}
