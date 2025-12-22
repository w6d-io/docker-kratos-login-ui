'use client'

import { UiNode, UiNodeInputAttributes } from '@ory/client'
import clsx from 'clsx'

interface FormFieldProps {
  node: UiNode
  disabled?: boolean
}

export function FormField({ node, disabled }: FormFieldProps) {
  const attrs = node.attributes as UiNodeInputAttributes
  const label = node.meta?.label?.text || attrs.name
  const hasError = node.messages?.some(m => m.type === 'error')
  const errorMessage = node.messages?.find(m => m.type === 'error')?.text

  // Hidden fields
  if (attrs.type === 'hidden') {
    return (
      <input
        type="hidden"
        name={attrs.name}
        value={attrs.value as string || ''}
      />
    )
  }

  // Submit button
  if (attrs.type === 'submit') {
    return (
      <button
        type="submit"
        name={attrs.name}
        value={attrs.value as string || ''}
        disabled={disabled || attrs.disabled}
        className={clsx(
          'w-full py-3 px-4 rounded-lg font-medium transition',
          'bg-primary-500 hover:bg-primary-600 text-white',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        {label}
      </button>
    )
  }

  // Regular input fields
  return (
    <div className="space-y-1">
      <label 
        htmlFor={attrs.name}
        className="block text-sm font-medium text-gray-300"
      >
        {label}
        {attrs.required && <span className="text-red-400 ml-1">*</span>}
      </label>
      
      <input
        id={attrs.name}
        type={attrs.type}
        name={attrs.name}
        defaultValue={attrs.value as string || ''}
        placeholder={attrs.name === 'identifier' ? 'email@example.com' : ''}
        required={attrs.required}
        disabled={disabled || attrs.disabled}
        autoComplete={getAutoComplete(attrs.name, attrs.type)}
        className={clsx(
          'w-full px-4 py-3 rounded-lg transition',
          'bg-gray-700 text-white placeholder-gray-400',
          'border-2 outline-none',
          hasError 
            ? 'border-red-500 focus:border-red-400' 
            : 'border-transparent focus:border-primary-500',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      />
      
      {errorMessage && (
        <p className="text-sm text-red-400">{errorMessage}</p>
      )}
    </div>
  )
}

function getAutoComplete(name: string, type: string): string {
  if (name === 'identifier' || name === 'email') return 'email'
  if (name === 'password' && type === 'password') return 'current-password'
  if (name === 'password' && type === 'new-password') return 'new-password'
  if (name === 'totp_code') return 'one-time-code'
  return 'off'
}
