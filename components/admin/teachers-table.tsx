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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Profile, Level } from "@/lib/types"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { ConfirmDialog } from "@/components/confirm-dialog"

interface TeachersTableProps {
  teachers: Profile[]
  levels: Level[]
}

const levelKeys: Record<string, string> = {
  Elementary: "elementary",
  "Pre-Intermediate": "preIntermediate",
  Intermediate: "intermediate",
  "Upper-Intermediate": "upperIntermediate",
  Advanced: "advanced",
}

export function TeachersTable({ teachers: initialTeachers, levels }: TeachersTableProps) {
  const router = useRouter()
  const { t } = useLanguage()
  const [teachers, setTeachers] = useState(initialTeachers)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedTeacher, setSelectedTeacher] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [levelId, setLevelId] = useState("")

  const resetForm = () => {
    setName("")
    setEmail("")
    setPassword("")
    setLevelId("")
    setSelectedTeacher(null)
    setError(null)
  }

  const openAddDialog = () => {
    resetForm()
    setIsDialogOpen(true)
  }

  const openEditDialog = (teacher: Profile) => {
    setSelectedTeacher(teacher)
    setName(teacher.name)
    setEmail(teacher.email)
    setPassword("")
    setLevelId(teacher.assigned_level_id || "")
    setIsDialogOpen(true)
  }

  const openDeleteDialog = (teacher: Profile) => {
    setSelectedTeacher(teacher)
    setIsDeleteOpen(true)
  }

  const handleSubmit = async () => {
    if (!name || !email || !levelId || (!selectedTeacher && !password)) {
      setError("Please fill in all required fields")
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const supabase = createClient()

      if (selectedTeacher) {
        // Update existing teacher
        const { error: updateError } = await supabase
          .from("profiles")
          .update({
            name,
            email,
            assigned_level_id: levelId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", selectedTeacher.id)

        if (updateError) throw updateError

        setTeachers((prev) =>
          prev.map((t) =>
            t.id === selectedTeacher.id
              ? {
                  ...t,
                  name,
                  email,
                  assigned_level_id: levelId,
                  level: levels.find((l) => l.id === levelId),
                }
              : t,
          ),
        )
      } else {
        // Create new teacher via API route
        const response = await fetch("/api/admin/teachers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, levelId }),
        })

        const data = await response.json()

        if (!response.ok) throw new Error(data.error || "Failed to create teacher")

        // Refresh the page to get updated data
        router.refresh()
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
    if (!selectedTeacher) return

    setIsLoading(true)

    try {
      const response = await fetch(`/api/admin/teachers?id=${selectedTeacher.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || "Failed to delete teacher")
      }

      setTeachers((prev) => prev.filter((t) => t.id !== selectedTeacher.id))
      setIsDeleteOpen(false)
      setSelectedTeacher(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t("teachers")}</CardTitle>
          <Button onClick={openAddDialog} className="gap-2">
            <Plus className="h-4 w-4" />
            {t("addTeacher")}
          </Button>
        </CardHeader>
        <CardContent>
          {teachers.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">{t("noTeachers")}</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("name")}</TableHead>
                    <TableHead>{t("email")}</TableHead>
                    <TableHead>{t("assignedLevel")}</TableHead>
                    <TableHead className="text-right">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teachers.map((teacher) => (
                    <TableRow key={teacher.id}>
                      <TableCell className="font-medium">{teacher.name}</TableCell>
                      <TableCell>{teacher.email}</TableCell>
                      <TableCell>{t(levelKeys[teacher.level?.name || ""] || teacher.level?.name || "")}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(teacher)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">{t("edit")}</span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => openDeleteDialog(teacher)}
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
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedTeacher ? t("edit") : t("addTeacher")}</DialogTitle>
            <DialogDescription>
              {selectedTeacher ? "Update teacher information" : "Create a new teacher account"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t("name")} *</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t("email")} *</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@example.com"
                disabled={!!selectedTeacher}
              />
            </div>

            {!selectedTeacher && (
              <div className="space-y-2">
                <Label htmlFor="password">{t("password")} *</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="level">{t("assignedLevel")} *</Label>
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
        title={`${t("delete")} ${selectedTeacher?.name}?`}
        description="This action cannot be undone. The teacher will be permanently removed."
        onConfirm={handleDelete}
        isLoading={isLoading}
      />
    </>
  )
}
