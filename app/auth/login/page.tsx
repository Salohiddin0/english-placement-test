'use client'

import type React from 'react'

import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { BookOpen, LogIn } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { LanguageSwitcher } from '@/components/language-switcher'
import { ThemeToggle } from '@/components/theme-toggle'

export default function LoginPage () {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { t } = useLanguage()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()
    setIsLoading(true)
    setError(null)

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      console.log('[v0] Login result:', { data, error })

      if (error) throw error

      // Check if user has admin profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single()

      console.log('[v0] Profile query result:', {
        profile,
        profileError,
        userId: data.user.id
      })

      if (profileError || !profile) {
        console.log('[v0] Profile not found, signing out')
        await supabase.auth.signOut()
        throw new Error(
          'Access denied. No admin profile found. User ID: ' + data.user.id
        )
      }

      router.push('/admin')
      router.refresh()
    } catch (error: unknown) {
      console.log('[v0] Login error:', error)
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-background'>
      {/* Header */}
      <header className='sticky top-0 z-50 border-b bg-card/80 backdrop-blur-sm'>
        <div className='container mx-auto flex h-16 items-center justify-between px-4'>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground'>
              <BookOpen className='h-5 w-5' />
            </div>
            <span className='text-lg font-semibold'>{t('academyName')}</span>
          </div>
          <div className='flex items-center gap-2'>
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className='flex min-h-[calc(100vh-4rem)] items-center justify-center p-6'>
        <div className='w-full max-w-sm'>
          <Card>
            <CardHeader className='text-center'>
              <CardTitle className='text-2xl'>{t('adminPanel')}</CardTitle>
              <CardDescription>{t('login')}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin}>
                <div className='flex flex-col gap-6'>
                  <div className='grid gap-2'>
                    <Label htmlFor='email'>{t('email')}</Label>
                    <Input
                      id='email'
                      type='email'
                      placeholder='admin@example.com'
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      autoComplete='email'
                    />
                  </div>
                  <div className='grid gap-2'>
                    <Label htmlFor='password'>{t('password')}</Label>
                    <Input
                      id='password'
                      type='password'
                      required
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      autoComplete='current-password'
                    />
                  </div>
                  {error && <p className='text-sm text-destructive'>{error}</p>}
                  <Button
                    type='submit'
                    className='w-full gap-2'
                    disabled={isLoading}
                  >
                    <LogIn className='h-4 w-4' />
                    {isLoading ? t('loading') : t('loginButton')}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
