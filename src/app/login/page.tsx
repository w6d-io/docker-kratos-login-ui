'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { LoginFlow, UiNodeInputAttributes } from '@ory/client'
import { createBrowserClient, getFlowInitUrl } from '@/lib/kratos'
import { config, isReturnUrlAllowed } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { OAuthButton } from '@/components/OAuthButton'
import { FormField } from '@/components/FormField'
import { Divider } from '@/components/Divider'
import { Messages } from '@/components/Messages'
import { Loading } from '@/components/Loading'

function LoginPageContent() {
  const [flow, setFlow] = useState<LoginFlow | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const searchParams = useSearchParams()

  const flowId = searchParams.get('flow')
  const returnTo = searchParams.get('return_to') || config.defaultReturnUrl

  useEffect(() => {
    // Validate return URL
    if (!isReturnUrlAllowed(returnTo)) {
      console.warn('Invalid return_to URL, using default')
    }

    if (!flowId) {
      // No flow ID, redirect to Kratos to create one
      window.location.href = getFlowInitUrl('login', returnTo)
      return
    }

    // Fetch flow details
    const kratos = createBrowserClient()
    kratos
      .getLoginFlow({ id: flowId })
      .then(({ data }) => {
        setFlow(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch login flow:', err)
        // Flow might be expired, create a new one
        window.location.href = getFlowInitUrl('login', returnTo)
      })
  }, [flowId, returnTo])

  if (loading || !flow) {
    return <Loading />
  }

  // Separate nodes by group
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
      title={config.texts.loginTitle}
      subtitle={config.texts.loginSubtitle}
      footer={
        <p className="text-gray-400">
          Don&apos;t have an account?{' '}
          <a
            href={`/register?return_to=${encodeURIComponent(returnTo)}`}
            className="text-primary-400 hover:text-primary-300 font-medium"
          >
            Sign up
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
      {hasOAuth && hasPassword && <Divider text="or continue with email" />}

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

      {/* Forgot Password Link */}
      <div className="mt-4 text-center">
        <a
          href={`/recovery?return_to=${encodeURIComponent(returnTo)}`}
          className="text-sm text-gray-400 hover:text-white"
        >
          Forgot your password?
        </a>
      </div>
    </AuthCard>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Loading />}>
      <LoginPageContent />
    </Suspense>
  )
}
