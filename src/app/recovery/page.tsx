'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { RecoveryFlow, UiNodeInputAttributes } from '@ory/client'
import { createBrowserClient, getFlowInitUrl } from '@/lib/kratos'
import { config, isReturnUrlAllowed } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { FormField } from '@/components/FormField'
import { Messages } from '@/components/Messages'
import { Loading } from '@/components/Loading'

function RecoveryPageContent() {
  const [flow, setFlow] = useState<RecoveryFlow | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const searchParams = useSearchParams()

  const flowId = searchParams.get('flow')
  const returnTo = searchParams.get('return_to') || config.defaultReturnUrl

  useEffect(() => {
    if (!isReturnUrlAllowed(returnTo)) {
      console.warn('Invalid return_to URL, using default')
    }

    if (!flowId) {
      window.location.href = getFlowInitUrl('recovery', returnTo)
      return
    }

    const kratos = createBrowserClient()
    kratos
      .getRecoveryFlow({ id: flowId })
      .then(({ data }) => {
        setFlow(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch recovery flow:', err)
        window.location.href = getFlowInitUrl('recovery', returnTo)
      })
  }, [flowId, returnTo])

  if (loading || !flow) {
    return <Loading />
  }

  const formNodes = flow.ui.nodes.filter(
    (n) => n.group === 'default' || n.group === 'code' || n.group === 'link'
  )

  return (
    <AuthCard
      title={config.texts.recoveryTitle}
      subtitle={config.texts.recoverySubtitle}
      footer={
        <p className="text-gray-400">
          Remember your password?{' '}
          <a
            href={`/login?return_to=${encodeURIComponent(returnTo)}`}
            className="text-primary-400 hover:text-primary-300 font-medium"
          >
            Sign in
          </a>
        </p>
      }
    >
      <Messages messages={flow.ui.messages} />

      <form
        action={flow.ui.action}
        method={flow.ui.method}
        onSubmit={() => setSubmitting(true)}
        className="space-y-4"
      >
        {formNodes.map((node) => (
          <FormField
            key={(node.attributes as UiNodeInputAttributes).name}
            node={node}
            disabled={submitting}
          />
        ))}
      </form>
    </AuthCard>
  )
}

export default function RecoveryPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RecoveryPageContent />
    </Suspense>
  )
}
