'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { SettingsFlow, UiNodeInputAttributes } from '@ory/client'
import { createBrowserClient, getFlowInitUrl } from '@/lib/kratos'
import { config } from '@/lib/config'
import { AuthCard } from '@/components/AuthCard'
import { FormField } from '@/components/FormField'
import { Messages } from '@/components/Messages'
import { Loading } from '@/components/Loading'

function SettingsPageContent() {
  const [flow, setFlow] = useState<SettingsFlow | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const searchParams = useSearchParams()

  const flowId = searchParams.get('flow')
  const returnTo = searchParams.get('return_to') || config.defaultReturnUrl

  useEffect(() => {
    if (!flowId) {
      window.location.href = getFlowInitUrl('settings', returnTo)
      return
    }

    const kratos = createBrowserClient()
    kratos
      .getSettingsFlow({ id: flowId })
      .then(({ data }) => {
        setFlow(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Failed to fetch settings flow:', err)
        // User might not be logged in
        window.location.href = getFlowInitUrl('login', returnTo)
      })
  }, [flowId, returnTo])

  if (loading || !flow) {
    return <Loading />
  }

  // Group nodes by section
  const profileNodes = flow.ui.nodes.filter(
    (n) => n.group === 'profile' || n.group === 'default'
  )
  const passwordNodes = flow.ui.nodes.filter((n) => n.group === 'password')

  return (
    <AuthCard
      title="Account Settings"
      subtitle="Manage your account settings"
      footer={
        <a
          href={returnTo}
          className="text-primary-400 hover:text-primary-300 font-medium"
        >
          ← Back to application
        </a>
      }
    >
      <Messages messages={flow.ui.messages} />

      {/* Profile Section */}
      {profileNodes.length > 0 && (
        <div className="mb-8">
          <h3 className="text-lg font-medium text-white mb-4">Profile</h3>
          <form
            action={flow.ui.action}
            method={flow.ui.method}
            onSubmit={() => setSubmitting(true)}
            className="space-y-4"
          >
            {profileNodes.map((node) => (
              <FormField
                key={(node.attributes as UiNodeInputAttributes).name}
                node={node}
                disabled={submitting}
              />
            ))}
          </form>
        </div>
      )}

      {/* Password Section */}
      {passwordNodes.length > 0 && (
        <div>
          <h3 className="text-lg font-medium text-white mb-4">Change Password</h3>
          <form
            action={flow.ui.action}
            method={flow.ui.method}
            onSubmit={() => setSubmitting(true)}
            className="space-y-4"
          >
            {/* Include CSRF from profile nodes */}
            {profileNodes
              .filter((n) => (n.attributes as UiNodeInputAttributes).type === 'hidden')
              .map((node) => (
                <FormField
                  key={(node.attributes as UiNodeInputAttributes).name}
                  node={node}
                />
              ))}
            {passwordNodes.map((node) => (
              <FormField
                key={(node.attributes as UiNodeInputAttributes).name}
                node={node}
                disabled={submitting}
              />
            ))}
          </form>
        </div>
      )}
    </AuthCard>
  )
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SettingsPageContent />
    </Suspense>
  )
}
