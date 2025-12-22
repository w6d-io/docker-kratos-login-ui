'use client'

import { oauthProviderIcons, getProviderDisplayName } from '@/lib/kratos'

interface OAuthButtonProps {
  provider: string
  action: string
  csrfToken: string
}

export function OAuthButton({ provider, action, csrfToken }: OAuthButtonProps) {
  const icon = oauthProviderIcons[provider.toLowerCase()]
  const displayName = getProviderDisplayName(provider)

  return (
    <form action={action} method="POST">
      <input type="hidden" name="csrf_token" value={csrfToken} />
      <input type="hidden" name="provider" value={provider} />
      
      <button
        type="submit"
        className="w-full flex items-center justify-center gap-3 bg-gray-700 hover:bg-gray-600 text-white py-3 px-4 rounded-lg transition font-medium"
      >
        {icon && (
          <span dangerouslySetInnerHTML={{ __html: icon }} />
        )}
        Continue with {displayName}
      </button>
    </form>
  )
}
