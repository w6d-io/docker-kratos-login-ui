'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { createBrowserClient } from '@/lib/kratos'
import { config } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { Loading } from '@/components/Loading'

function LogoutPageContent() {
  const [logoutUrl, setLogoutUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()

  const returnTo = searchParams.get('return_to') || config.defaultReturnUrl

  useEffect(() => {
    const kratos = createBrowserClient()

    kratos
      .createBrowserLogoutFlow()
      .then(({ data }) => {
        setLogoutUrl(data.logout_url)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to create logout flow:', err)
        setError('You are not logged in')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <Loading />
  }

  if (error) {
    return (
      <AuthCard title="Logout" subtitle={error}>
        <div className="text-center">
          <a
            href={`/login?return_to=${encodeURIComponent(returnTo)}`}
            className="inline-block bg-primary-500 hover:bg-primary-600 text-white py-3 px-6 rounded-lg font-medium transition"
          >
            Go to Login
          </a>
        </div>
      </AuthCard>
    )
  }

  return (
    <AuthCard
      title="Sign Out"
      subtitle="Are you sure you want to sign out?"
    >
      <div className="flex gap-4">
        <a
          href={returnTo}
          className="flex-1 text-center bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          Cancel
        </a>
        <a
          href={logoutUrl || '#'}
          className="flex-1 text-center bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          Sign Out
        </a>
      </div>
    </AuthCard>
  )
}

export default function LogoutPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LogoutPageContent />
    </Suspense>
  )
}
