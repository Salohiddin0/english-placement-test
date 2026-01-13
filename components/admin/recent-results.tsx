"use client"

import { useLanguage } from "@/lib/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Result } from "@/lib/types"

interface RecentResultsProps {
  results: Result[]
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export function RecentResults({ results }: RecentResultsProps) {
  const { t } = useLanguage()

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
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

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("recentResults")}</CardTitle>
      </CardHeader>
      <CardContent>
        {results.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">{t("noResults")}</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("student")}</TableHead>
                  <TableHead>{t("level")}</TableHead>
                  <TableHead className="text-right">{t("score")}</TableHead>
                  <TableHead className="text-right">{t("date")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell className="font-medium">
                      {result.student_name} {result.student_surname}
                    </TableCell>
                    <TableCell>{t(levelKeys[result.level?.name || ""] || result.level?.name || "")}</TableCell>
                    <TableCell className={`text-right font-semibold ${getScoreColor(result.percentage)}`}>
                      {result.percentage}%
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
