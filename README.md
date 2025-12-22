# Kratos Login W6D

Interface d'authentification custom et réutilisable pour Ory Kratos. Déployez une fois, utilisez partout avec différents brandings.

![Login Preview](https://via.placeholder.com/800x500/111827/3B82F6?text=Kratos+Login+W6D)

## Fonctionnalités

- **Login** avec email/password et OAuth (GitHub, Google, GitLab, Microsoft)
- **Inscription** avec vérification email
- **Récupération de mot de passe** par email
- **Paramètres du compte** (profil, changement de mot de passe)
- **Entièrement configurable** via variables d'environnement
- **Dark mode** par défaut
- **Design responsive**
- **Docker** ready avec build multi-stage
- **Helm chart** pour déploiement Kubernetes

---

## Table des matières

- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Déploiement](#déploiement)
- [Configuration Kratos](#configuration-kratos)
- [Multi-tenant](#multi-tenant)

---

## Quick Start

### Développement local

```bash
# Cloner et installer
cd kratos-auth-poc/kratos/kratos-login-w6d
npm install

# Configurer l'environnement
cp .env.example .env.local

# Éditer .env.local avec vos URLs Kratos
# KRATOS_BROWSER_URL=http://localhost:4433

# Lancer le serveur de développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

### Docker (rapide)

```bash
docker build -t kratos-login-w6d .

docker run -p 3000:3000 \
  -e APP_NAME="Kuma" \
  -e KRATOS_BROWSER_URL="https://auth.dev.w6d.io" \
  -e DEFAULT_RETURN_URL="https://kuma.dev.w6d.io" \
  kratos-login-w6d
```

---

## Configuration

Toute la configuration se fait via **variables d'environnement**.

### Branding

| Variable | Description | Défaut | Exemple |
|----------|-------------|--------|---------|
| `APP_NAME` | Nom de l'application affiché dans l'UI | `Auth` | `Kuma` |
| `LOGO_URL` | URL du logo (local ou externe) | `/logo.svg` | `https://cdn.w6d.io/logos/kuma.svg` |
| `FAVICON_URL` | URL du favicon | `/favicon.ico` | `https://cdn.w6d.io/favicons/kuma.ico` |

### Thème

| Variable | Description | Défaut | Exemple |
|----------|-------------|--------|---------|
| `THEME_PRIMARY_COLOR` | Couleur primaire (hex sans #) | `3B82F6` (bleu) | `10B981` (vert) |
| `THEME_DARK_MODE` | Activer le mode sombre | `true` | `false` |
| `THEME_BACKGROUND_COLOR` | Couleur de fond (hex sans #) | `111827` | `1F2937` |

### Kratos

| Variable | Description | Défaut | Exemple |
|----------|-------------|--------|---------|
| `KRATOS_BROWSER_URL` | URL Kratos accessible depuis le navigateur | **Requis** | `https://auth.dev.w6d.io` |
| `KRATOS_PUBLIC_URL` | URL Kratos pour appels serveur (interne K8s) | = KRATOS_BROWSER_URL | `http://kratos:4433` |

### Redirections

| Variable | Description | Défaut | Exemple |
|----------|-------------|--------|---------|
| `DEFAULT_RETURN_URL` | URL de redirection après login | `/` | `https://kuma.dev.w6d.io` |
| `ALLOWED_RETURN_URLS` | URLs autorisées (comma-separated, supporte wildcards) | `*` | `https://*.dev.w6d.io,https://*.stradatms.net` |

### Textes personnalisés

| Variable | Description | Défaut |
|----------|-------------|--------|
| `LOGIN_TITLE` | Titre page login | `Welcome back` |
| `LOGIN_SUBTITLE` | Sous-titre page login | `Sign in to your account` |
| `REGISTER_TITLE` | Titre page inscription | `Create account` |
| `REGISTER_SUBTITLE` | Sous-titre page inscription | `Get started with your account` |
| `RECOVERY_TITLE` | Titre page récupération | `Reset password` |
| `RECOVERY_SUBTITLE` | Sous-titre page récupération | `Enter your email to reset your password` |

### Footer

| Variable | Description | Défaut | Exemple |
|----------|-------------|--------|---------|
| `FOOTER_TEXT` | Texte copyright | `` | `© 2024 W6D. All rights reserved.` |
| `FOOTER_LINKS` | Liens JSON array | `[]` | `[{"label":"Privacy","url":"/privacy"},{"label":"Terms","url":"/terms"}]` |

---

## Déploiement

### Docker

```bash
# Build
docker build -t registry.w6d.io/kratos-login-w6d:latest .

# Push
docker push registry.w6d.io/kratos-login-w6d:latest

# Run avec configuration complète
docker run -p 3000:3000 \
  -e APP_NAME="Kuma" \
  -e LOGO_URL="https://cdn.w6d.io/logos/kuma.svg" \
  -e THEME_PRIMARY_COLOR="3B82F6" \
  -e THEME_DARK_MODE="true" \
  -e KRATOS_BROWSER_URL="https://auth.dev.w6d.io" \
  -e KRATOS_PUBLIC_URL="http://kratos:4433" \
  -e DEFAULT_RETURN_URL="https://kuma.dev.w6d.io" \
  -e ALLOWED_RETURN_URLS="https://*.dev.w6d.io" \
  -e LOGIN_TITLE="Bienvenue sur Kuma" \
  -e FOOTER_TEXT="© 2024 W6D" \
  registry.w6d.io/kratos-login-w6d:latest
```

### Kubernetes (Helm)

```bash
# Installation simple
helm install kratos-login ./helm \
  --namespace auth \
  --set branding.appName="Kuma" \
  --set kratos.browserUrl="https://auth.dev.w6d.io" \
  --set redirects.defaultReturnUrl="https://kuma.dev.w6d.io"

# Installation avec fichier values
helm install kratos-login ./helm -f values-kuma.yaml
```

#### Exemple values-kuma.yaml

```yaml
replicaCount: 2

image:
  repository: registry.w6d.io/kratos-login-w6d
  tag: "1.0.0"

branding:
  appName: "Kuma"
  logoUrl: "https://cdn.w6d.io/logos/kuma.svg"

theme:
  primaryColor: "3B82F6"
  darkMode: true

kratos:
  browserUrl: "https://auth.dev.w6d.io"
  publicUrl: "http://kratos:4433"

redirects:
  defaultReturnUrl: "https://kuma.dev.w6d.io"
  allowedReturnUrls: "https://*.dev.w6d.io"

texts:
  loginTitle: "Bienvenue sur Kuma"
  loginSubtitle: "Connectez-vous pour continuer"

footer:
  text: "© 2024 W6D. Tous droits réservés."
  links:
    - label: "Confidentialité"
      url: "https://w6d.io/privacy"
    - label: "CGU"
      url: "https://w6d.io/terms"

ingress:
  enabled: true
  className: "ing-w6d"
  hosts:
    - host: auth.dev.w6d.io
      paths:
        - path: /
          pathType: Prefix
  tls:
    - hosts:
        - auth.dev.w6d.io

resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 200m
    memory: 256Mi
```

### Helm Values Reference

| Paramètre | Description | Défaut |
|-----------|-------------|--------|
| `replicaCount` | Nombre de réplicas | `1` |
| `image.repository` | Image Docker | `registry.w6d.io/kratos-login-w6d` |
| `image.tag` | Tag de l'image | `Chart.appVersion` |
| `branding.appName` | Nom de l'app | `Kuma` |
| `branding.logoUrl` | URL du logo | `/logo.svg` |
| `theme.primaryColor` | Couleur primaire | `3B82F6` |
| `theme.darkMode` | Mode sombre | `true` |
| `kratos.browserUrl` | URL Kratos (browser) | `https://auth.dev.w6d.io` |
| `kratos.publicUrl` | URL Kratos (interne) | `http://kratos:4433` |
| `redirects.defaultReturnUrl` | URL retour par défaut | `https://kuma.dev.w6d.io` |
| `redirects.allowedReturnUrls` | URLs autorisées | `https://*.dev.w6d.io` |
| `ingress.enabled` | Activer Ingress | `true` |
| `ingress.className` | Classe Ingress | `ing-w6d` |
| `ingress.hosts[].host` | Hostname | `auth.dev.w6d.io` |

---

## Configuration Kratos

Mettez à jour votre configuration Kratos pour utiliser cette UI custom :

```yaml
# kratos.yaml
selfservice:
  default_browser_return_url: https://kuma.dev.w6d.io/

  flows:
    login:
      ui_url: https://auth.dev.w6d.io/login
      
    registration:
      ui_url: https://auth.dev.w6d.io/register
      
    recovery:
      ui_url: https://auth.dev.w6d.io/recovery
      
    settings:
      ui_url: https://auth.dev.w6d.io/settings
      
    error:
      ui_url: https://auth.dev.w6d.io/error
      
    logout:
      after:
        default_browser_return_url: https://auth.dev.w6d.io/login
```

### OAuth (GitHub exemple)

```yaml
# kratos.yaml
selfservice:
  methods:
    oidc:
      enabled: true
      config:
        providers:
          - id: github
            provider: github
            client_id: YOUR_CLIENT_ID
            client_secret: YOUR_CLIENT_SECRET
            mapper_url: file:///etc/config/kratos/github.jsonnet
            scope:
              - user:email
```

---

## Multi-tenant

Déployez la même image avec différentes configurations pour chaque application :

### Kuma (bleu)

```yaml
# values-kuma.yaml
branding:
  appName: "Kuma"
  logoUrl: "https://cdn.w6d.io/logos/kuma.svg"
theme:
  primaryColor: "3B82F6"  # Bleu
ingress:
  hosts:
    - host: auth.dev.w6d.io
redirects:
  defaultReturnUrl: "https://kuma.dev.w6d.io"
```

### Strada (vert)

```yaml
# values-strada.yaml
branding:
  appName: "Strada"
  logoUrl: "https://cdn.w6d.io/logos/strada.svg"
theme:
  primaryColor: "10B981"  # Vert
ingress:
  hosts:
    - host: auth.stradatms.net
redirects:
  defaultReturnUrl: "https://app.stradatms.net"
```

### Déploiement multi-tenant

```bash
# Kuma
helm install kratos-login-kuma ./helm -f values-kuma.yaml -n kuma

# Strada
helm install kratos-login-strada ./helm -f values-strada.yaml -n strada
```

---

## Développement

```bash
# Installer les dépendances
npm install

# Lancer en dev
npm run dev

# Linter
npm run lint

# Build production
npm run build

# Lancer en production
npm run start
```

### Structure du projet

```
src/
├── app/
│   ├── layout.tsx          # Layout principal + theme
│   ├── globals.css         # Styles Tailwind
│   ├── page.tsx            # Redirect vers /login
│   ├── login/page.tsx      # Page de connexion
│   ├── register/page.tsx   # Page d'inscription
│   ├── recovery/page.tsx   # Récupération mot de passe
│   ├── settings/page.tsx   # Paramètres compte
│   ├── logout/page.tsx     # Confirmation déconnexion
│   └── error/page.tsx      # Page d'erreur
├── components/
│   ├── AuthCard.tsx        # Wrapper card
│   ├── Logo.tsx            # Logo dynamique
│   ├── OAuthButton.tsx     # Boutons OAuth
│   ├── FormField.tsx       # Champs de formulaire
│   ├── Messages.tsx        # Messages erreur/succès
│   ├── Divider.tsx         # Séparateur "ou"
│   └── Loading.tsx         # Spinner
└── lib/
    ├── config.ts           # Configuration env vars
    └── kratos.ts           # Client Kratos
```

---

## Couleurs populaires

| Couleur | Hex | Usage |
|---------|-----|-------|
| Bleu | `3B82F6` | Tech, SaaS |
| Vert | `10B981` | Écologie, Finance |
| Violet | `8B5CF6` | Créatif |
| Rouge | `EF4444` | Urgence, Alerte |
| Orange | `F97316` | Énergie |
| Rose | `EC4899` | Mode, Beauté |
| Cyan | `06B6D4` | Cloud, Data |

---

## License

MIT

---

## Support

- Issues: [GitLab Issues](https://gitlab.w6d.io/...)
- Documentation Kratos: [Ory Kratos Docs](https://www.ory.sh/docs/kratos)
