"use client"

import { useState } from "react"
import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import type { Result, Level } from "@/lib/types"
import { Download, Search } from "lucide-react"

interface ResultsTableProps {
  results: Result[]
  levels: Level[]
  isSuperAdmin: boolean
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export function ResultsTable({ results, levels, isSuperAdmin }: ResultsTableProps) {
  const { t } = useLanguage()
  const [search, setSearch] = useState("")
  const [levelFilter, setLevelFilter] = useState<string>("all")

  const filteredResults = results.filter((result) => {
    const matchesSearch =
      search === "" || `${result.student_name} ${result.student_surname}`.toLowerCase().includes(search.toLowerCase())
    const matchesLevel = levelFilter === "all" || result.level_id === levelFilter
    return matchesSearch && matchesLevel
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600 dark:text-green-400"
    if (percentage >= 60) return "text-primary"
    if (percentage >= 40) return "text-yellow-600 dark:text-yellow-400"
    return "text-destructive"
  }

  const exportToCSV = () => {
    const headers = ["Student Name", "Phone", "Level", "Score", "Percentage", "Recommended Level", "Date"]
    const rows = filteredResults.map((r) => [
      `${r.student_name} ${r.student_surname}`,
      r.student_phone || "",
      r.level?.name || "",
      `${r.score}/${r.total_questions}`,
      `${r.percentage}%`,
      r.recommended_level || "",
      formatDate(r.created_at),
    ])

    const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `test-results-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <CardTitle>{t("results")}</CardTitle>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-full sm:w-[200px]"
            />
          </div>
          {isSuperAdmin && (
            <Select value={levelFilter} onValueChange={setLevelFilter}>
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
          <Button onClick={exportToCSV} variant="outline" className="gap-2 bg-transparent">
            <Download className="h-4 w-4" />
            {t("exportExcel")}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {filteredResults.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{t("noResults")}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("student")}</TableHead>
                  <TableHead>{t("phone")}</TableHead>
                  <TableHead>{t("level")}</TableHead>
                  <TableHead className="text-right">{t("score")}</TableHead>
                  <TableHead>{t("recommendedLevel")}</TableHead>
                  <TableHead className="text-right">{t("date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResults.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell className="font-medium">
                      {result.student_name} {result.student_surname}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{result.student_phone || "-"}</TableCell>
                    <TableCell>{t(levelKeys[result.level?.name || ""] || result.level?.name || "")}</TableCell>
                    <TableCell className={`text-right font-semibold ${getScoreColor(result.percentage)}`}>
                      {result.score}/{result.total_questions} ({result.percentage}%)
                    </TableCell>
                    <TableCell>
                      {t(levelKeys[result.recommended_level || ""] || result.recommended_level || "")}
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground">{formatDate(result.created_at)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
