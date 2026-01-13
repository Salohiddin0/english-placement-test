"use client"

import { useLanguage } from "@/lib/language-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, HelpCircle, TrendingUp } from "lucide-react"

interface DashboardStatsProps {
  totalStudents: number
  totalQuestions: number
  averageScore: number
}

export function DashboardStats({ totalStudents, totalQuestions, averageScore }: DashboardStatsProps) {
  const { t } = useLanguage()

  const stats = [
    {
      title: t("totalStudents"),
      value: totalStudents,
      icon: Users,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: t("totalQuestions"),
      value: totalQuestions,
      icon: HelpCircle,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
    },
    {
      title: t("averageScore"),
      value: `${averageScore}%`,
      icon: TrendingUp,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={`rounded-lg p-2 ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stat.value}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
