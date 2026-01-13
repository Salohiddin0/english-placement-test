"use client"

import { useLanguage } from "@/lib/language-context"
import { Button } from "@/components/ui/button"
import { Globe } from "lucide-react"

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <Button variant="outline" size="sm" onClick={() => setLanguage(language === "en" ? "uz" : "en")} className="gap-2">
      <Globe className="h-4 w-4" />
      {language === "en" ? "UZ" : "EN"}
    </Button>
  )
}
