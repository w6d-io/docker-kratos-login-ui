// Configuration loaded from environment variables
// All values have sensible defaults for development

export const config = {
  // Branding
  appName: process.env.APP_NAME || 'Auth',
  logoUrl: process.env.LOGO_URL || '/logo.svg',
  faviconUrl: process.env.FAVICON_URL || '/favicon.ico',

  // Theme
  theme: {
    primaryColor: process.env.THEME_PRIMARY_COLOR || '3B82F6',
    darkMode: process.env.THEME_DARK_MODE !== 'false',
    backgroundColor: process.env.THEME_BACKGROUND_COLOR || '111827',
  },

  // Kratos URLs
  kratos: {
    // URL for browser requests (must be publicly accessible)
    browserUrl: process.env.KRATOS_BROWSER_URL || 'http://kratos:4433',
    // URL for server-side requests (can be internal k8s service)
    publicUrl: process.env.KRATOS_PUBLIC_URL || process.env.KRATOS_BROWSER_URL || 'http://kratos:4433',
  },

  // Redirects
  defaultReturnUrl: process.env.DEFAULT_RETURN_URL || '/',
  allowedReturnUrls: (process.env.ALLOWED_RETURN_URLS || '*').split(',').map(s => s.trim()),

  // Custom texts
  texts: {
    loginTitle: process.env.LOGIN_TITLE || 'Welcome back',
    loginSubtitle: process.env.LOGIN_SUBTITLE || 'Sign in to your account',
    registerTitle: process.env.REGISTER_TITLE || 'Create account',
    registerSubtitle: process.env.REGISTER_SUBTITLE || 'Get started with your account',
    recoveryTitle: process.env.RECOVERY_TITLE || 'Reset password',
    recoverySubtitle: process.env.RECOVERY_SUBTITLE || 'Enter your email to reset your password',
  },

  // Footer
  footer: {
    text: process.env.FOOTER_TEXT || '',
    links: parseJsonSafe<Array<{ label: string; url: string }>>(process.env.FOOTER_LINKS, []),
  },
}

function parseJsonSafe<T>(value: string | undefined, defaultValue: T): T {
  if (!value) return defaultValue
  try {
    return JSON.parse(value) as T
  } catch {
    return defaultValue
  }
}

// Generate CSS variables for theming
export function getThemeCssVariables(): string {
  const primary = config.theme.primaryColor
  return `
    :root {
      --color-primary-50: #eff6ff;
      --color-primary-100: #dbeafe;
      --color-primary-200: #bfdbfe;
      --color-primary-300: #93c5fd;
      --color-primary-400: #60a5fa;
      --color-primary-500: #${primary};
      --color-primary-600: #2563eb;
      --color-primary-700: #1d4ed8;
      --color-primary-800: #1e40af;
      --color-primary-900: #1e3a8a;
    }
  `
}

// Validate return URL against allowed patterns
export function isReturnUrlAllowed(url: string): boolean {
  if (config.allowedReturnUrls.includes('*')) return true
  
  try {
    const parsed = new URL(url)
    return config.allowedReturnUrls.some(pattern => {
      if (pattern.includes('*')) {
        const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$')
        return regex.test(parsed.origin)
      }
      return parsed.origin === pattern
    })
  } catch {
    return false
  }
}
