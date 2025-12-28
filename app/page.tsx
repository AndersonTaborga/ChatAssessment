import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import { cookies } from 'next/headers'

export default async function Home() {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (user) {
      redirect('/chat')
    } else {
      redirect('/login')
    }
  } catch (error) {
    // If Supabase is not configured, redirect to login
    redirect('/login')
  }
}
