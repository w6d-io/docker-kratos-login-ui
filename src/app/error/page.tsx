'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FlowError } from '@ory/client'
import { createBrowserClient } from '@/lib/kratos'
import { config } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { Loading } from '@/components/Loading'

function ErrorPageContent() {
  const [error, setError] = useState<FlowError | null>(null)
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()

  const errorId = searchParams.get('id')
  const returnTo = searchParams.get('return_to') || config.defaultReturnUrl

  useEffect(() => {
    if (!errorId) {
      setError({ id: 'unknown', error: { message: 'Unknown error occurred' } })
      setLoading(false)
      return
    }

    const kratos = createBrowserClient()
    kratos
      .getFlowError({ id: errorId })
      .then(({ data }) => {
        setError(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch error:', err)
        setError({ id: errorId, error: { message: 'Failed to load error details' } })
        setLoading(false)
      })
  }, [errorId])

  if (loading) {
    return <Loading />
  }

  const errorData = error?.error as { message?: string; reason?: string } | undefined
  const errorMessage = errorData?.message || 'An unexpected error occurred'
  const errorReason = errorData?.reason

  return (
    <AuthCard
      title="Something went wrong"
      subtitle="We encountered an error processing your request"
    >
      <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-6">
        <p className="text-red-200 font-medium">{errorMessage}</p>
        {errorReason && (
          <p className="text-red-300 text-sm mt-2">{errorReason}</p>
        )}
      </div>

      <div className="flex gap-4">
        <a
          href={`/login?return_to=${encodeURIComponent(returnTo)}`}
          className="flex-1 text-center bg-primary-500 hover:bg-primary-600 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          Try Again
        </a>
        <a
          href={returnTo}
          className="flex-1 text-center bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-lg font-medium transition"
        >
          Go Back
        </a>
      </div>
    </AuthCard>
  )
}

export default function ErrorPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ErrorPageContent />
    </Suspense>
  )
}
