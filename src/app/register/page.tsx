'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { RegistrationFlow, UiNodeInputAttributes } from '@ory/client'
import { createBrowserClient, getFlowInitUrl } from '@/lib/kratos'
import { config, isReturnUrlAllowed } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { OAuthButton } from '@/components/OAuthButton'
import { FormField } from '@/components/FormField'
import { Divider } from '@/components/Divider'
import { Messages } from '@/components/Messages'
import { Loading } from '@/components/Loading'

function RegisterPageContent() {
  const [flow, setFlow] = useState<RegistrationFlow | null>(null)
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
      window.location.href = getFlowInitUrl('registration', returnTo)
      return
    }

    const kratos = createBrowserClient()
    kratos
      .getRegistrationFlow({ id: flowId })
      .then(({ data }) => {
        setFlow(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch registration flow:', err)
        window.location.href = getFlowInitUrl('registration', returnTo)
      })
  }, [flowId, returnTo])

  if (loading || !flow) {
    return <Loading />
  }

  const csrfNode = flow.ui.nodes.find(
    (n) => (n.attributes as UiNodeInputAttributes).name === 'csrf_token'
  )
  const csrfToken = csrfNode
    ? ((csrfNode.attributes as UiNodeInputAttributes).value as string)
    : ''

  const oauthNodes = flow.ui.nodes.filter((n) => n.group === 'oidc')
  const passwordNodes = flow.ui.nodes.filter(
    (n) => n.group === 'password' || n.group === 'default'
  )
  const hasOAuth = oauthNodes.some(
    (n) => (n.attributes as UiNodeInputAttributes).type === 'submit'
  )
  const hasPassword = passwordNodes.some(
    (n) =>
      (n.attributes as UiNodeInputAttributes).type !== 'hidden' &&
      (n.attributes as UiNodeInputAttributes).type !== 'submit'
  )

  return (
    <AuthCard
      title={config.texts.registerTitle}
      subtitle={config.texts.registerSubtitle}
      footer={
        <p className="text-gray-400">
          Already have an account?{' '}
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

      {/* OAuth Buttons */}
      {hasOAuth && (
        <div className="space-y-3">
          {oauthNodes
            .filter((n) => (n.attributes as UiNodeInputAttributes).type === 'submit')
            .map((node) => (
              <OAuthButton
                key={(node.attributes as UiNodeInputAttributes).value as string}
                provider={(node.attributes as UiNodeInputAttributes).value as string}
                action={flow.ui.action}
                csrfToken={csrfToken}
              />
            ))}
        </div>
      )}

      {/* Divider */}
      {hasOAuth && hasPassword && <Divider text="or register with email" />}

      {/* Password Form */}
      {hasPassword && (
        <form
          action={flow.ui.action}
          method={flow.ui.method}
          onSubmit={() => setSubmitting(true)}
          className="space-y-4"
        >
          {passwordNodes.map((node) => (
            <FormField
              key={(node.attributes as UiNodeInputAttributes).name}
              node={node}
              disabled={submitting}
            />
          ))}
        </form>
      )}
    </AuthCard>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RegisterPageContent />
    </Suspense>
  )
}
