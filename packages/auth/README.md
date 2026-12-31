# @terra-symposium/auth

## Shared application flow

`@terra-symposium/auth/astro-flow` exports the staged React workflow and its footer for applications that provide their own server actions. The package owns email and name collection, password confirmation and inspection, verification and MFA codes, password reset, social sign-in, validation, and error alerts. The host passes an `operations` adapter for `checkEmail`, `signIn`, `signUp`, `verifyEmail`, `verifyMfa`, `resetPassword`, `forgotPassword`, and `socialInit`; the adapter only forwards calls to the host's server API. Auth behavior tests belong in this package's Playwright suite.

Consumers can choose how much of the auth surface to use:

- **Functionality only:** use `@terra-symposium/auth/server` for shared auth setup and server behavior, or provide the `AuthOperations` contract to a host-owned UI.
- **Form only:** use `@terra-symposium/auth/astro-flow` inside the host's existing page or card. Its form uses shared Terra controls and does not add a page, modal, or background. Pass `providers={[]}` to omit social sign-in controls.
- **Full page or modal:** use the hosted Docs `AuthGate` from `@terra-symposium/auth/docs/gate`, or `AuthDialog` from `@terra-symposium/auth/docs/dialog` when the host needs an explicit modal/page presentation.

The full-page and modal surfaces are optional compositions; a host that selects the form-only surface keeps its own page shell and background.

The package also owns the reusable stages after the initial sign-in/sign-up form: `AuthProfileWizard`, `AuthLinkConfirmationForm`, `AuthPasswordSetupForm`, `AuthInvitationStage`, `AuthProvisionalProfile`, and `AuthProvisionalVerifyForm`. These components own the stage UI, validation, pending/error feedback, and transitions. Hosts provide field definitions and operation callbacks for their database, mail delivery, and product-specific setup. App repositories should keep only those adapters and configuration; they should not duplicate the stage forms.

```tsx
import AuthFlow, { AuthFooter } from '@terra-symposium/auth/astro-flow';

<AuthFlow mode="signUp" operations={hostAuthActions} />
<AuthFooter mode="signUp" />
```

The flow uses Styling's shared controls and OTP component. It does not own the host's provider credentials, database connection, server routes, logging, or post-auth destination; those remain host configuration and thin adapters.

## Docs authentication

The package owns Docs authentication configuration, Better Auth setup, access policy, reusable sign-in UI, OTP input, migration config, and browser tests. Each Docs project declares options in its root `package.json` and uses its own database. A host can supply its connection and email sender, or use the package's Docs service to open the configured database and SMTP transport. No separate identity database is used.

```json
{
	"docs": {
		"auth": {
			"enabled": true,
			"workflow": "form",
			"registration": { "enabled": true },
			"methods": { "emailPassword": true },
			"emailVerification": { "required": true },
			"database": {
				"provider": "sqlite",
				"pathEnv": "JULIANNA_DATABASE_FILE"
			},
			"warrants": { "enabled": false },
			"roles": {
				"reader": { "read": true, "write": false, "manageUsers": false },
				"editor": { "read": true, "write": true, "manageUsers": false },
				"owner": { "read": true, "write": true, "manageUsers": true }
			},
			"providers": {
				"google": { "enabled": false },
				"microsoft": { "enabled": false }
			}
		}
	}
}
```

`workflow` selects the included form (`form`, the default) or an API-only flow (`api`). The latter uses the same Better Auth endpoints, registration checks, sessions, roles, and warrants while the host renders its own interface. CI can set `DOCS_AUTH_WORKFLOW`.

The hosted Docs client can import `AuthDialog` from `@terra-symposium/auth/docs/dialog`. The shared package owns its staged email, password, OTP, reset, MFA, social handoff, and sign-out flows. Hosts supply `open`, `user`, `providers`, `onClose`, and `onChange`; the host provides the Docs API endpoints. Legacy hosted warrant parsing is exported from `@terra-symposium/auth/docs/legacy-warrants` for existing deployments while the role and path-warrant policy uses `@terra-symposium/auth/docs/access`. Hosted Docs servers can import `handleHostedDocsAuthRequest`, `checkHostedDocsEmail`, and `createHostedDocsOtpSender` from `@terra-symposium/auth/docs/hosted-server`. The OTP sender supports Brevo SMTP and optional Website-compatible DKIM. These functions use the host's Better Auth instance and project database; the host retains only its routing and database lifecycle. For hosted Docs deployments, `@terra-symposium/auth/docs/hosted-policy` merges `package.json` `docs.auth` with a hosted config file and checks read, write, and user-management permission. Existing hosted deployments without shared auth settings keep their legacy public or string-warrant behavior; setting `docs.auth.enabled`, `workflow`, `roles`, or `warrants` opts into the role policy. A hosted deployment uses PostgreSQL for both content and auth records.

The `@terra-symposium/auth/docs/service` entry owns the consumer database and SMTP adapter used by `@terra-symposium/docs/auth`. Its `resolveDocsServiceConfig`, `openDocsAuthService`, `ensureDocsServiceAccess`, and `resolveDocsServicePathAccess` functions keep policy, database opening, first-owner assignment, and path checks in this package. Docs retains a typed re-export for existing consumers.

Email/password registration is on by default and email verification is required by default. The first account to receive an access record becomes owner; later accounts become readers. Set `warrants.enabled` to `true` to require matching path warrants. Warrant objects use `{ "path": "guide/**", "permission": "read" }` or `write`; unmatched paths are denied. With warrants off, role permissions apply to all Docs paths. Role and warrant records live in `docs_auth_access` in the project database. Database access remains configurable as SQLite or PostgreSQL; `pathEnv` selects the SQLite file variable and `urlEnv` selects the PostgreSQL URL variable.

CI can override settings with `DOCS_AUTH_ENABLED`, `DOCS_AUTH_REGISTRATION_ENABLED`, `DOCS_AUTH_EMAIL_PASSWORD_ENABLED`, `DOCS_AUTH_REQUIRE_EMAIL_VERIFICATION`, `DOCS_AUTH_WARRANTS_ENABLED`, `DOCS_AUTH_DATABASE_PROVIDER`, `DOCS_AUTH_GOOGLE_ENABLED`, and `DOCS_AUTH_MICROSOFT_ENABLED`. `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` configure Better Auth. Provider secrets are read from `clientIdEnv` and `clientSecretEnv` (defaulting to `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and corresponding `MICROSOFT_*` names). Keep secrets in the host's secret manager.

Run `terra-docs-auth migrate --yes` from the consumer project before accepting registrations. The package invokes Better Auth's migration using the project's `docs.auth.database.pathEnv` or `urlEnv` setting. Set that environment variable to the existing project database. SQLite projects may instead set `docs.auth.database.path` to a nonsecret local file path; an environment value takes precedence. Migration fails when neither source supplies a database. A host can pass `sendVerificationOTP` to `createDocsAuth`, or use the Docs service SMTP adapter. See the [Docs auth mailer skill](../../.agents/skills/docs-auth-mailer/SKILL.md) for setup and delivery checks.

`pnpm --filter @terra-symposium/auth test` checks config defaults and overrides, guards, roles, and warrants. `pnpm --filter @terra-symposium/auth test:ui` runs the package-owned Playwright auth flow suite against `JULIANNA_TEST_URL`, defaulting to `http://127.0.0.1:37631`. Set that variable to a local compatible Docs host before running the suite; `pnpm --filter @terra-symposium/auth test:all` runs both suites.

Shared Better Auth setup for independent Terra applications. Each host supplies its own database, trusted origins, session secret, email delivery and OAuth client credentials. Google and Microsoft are discovered from the host's environment by default. Register the host's exact callback URLs with its identity providers. The shared library owns password hashing, sessions, account linking and MFA.

Existing Docs handoff functions remain available for deployments that explicitly choose the Website broker. Independent applications use local social mode and their own provider credentials. See the [independent social sign-in skill](../../docs/0-styling/3-components/6-authentication/_SKILL.md).

The `@terra-symposium/auth/ui` entry point exports the shared Terra form layout, feedback, stage links, fields, six-slot code input, social provider row, and submit button with the Styling package's loading indicator. Pass the active request state to `AuthSocialButtons` and `AuthSubmitButton` so provider redirects and form submissions show the same busy state in each app.

```js
import { createTerraAuth } from '@terra-symposium/auth/server';

const auth = createTerraAuth({
	baseURL,
	trustedOrigins,
	secret,
	database: pool,
	google: { clientId, clientSecret },
	microsoft: { clientId, clientSecret },
	github: { clientId, clientSecret }, // Optional project-local GitHub OAuth.
	sendVerificationOTP,
});
```

The shared factory also accepts `appName`, `advanced`, Google `scope` and `accessType`, and the `sendVerificationEmail` and `sendResetPassword` delivery callbacks. This lets apps retain their existing email and OAuth behavior while using the package's common Better Auth configuration.

```tsx
import { AUTH_SUBMIT_CLASS, AuthCodeField, AuthField, AuthForm, AuthLinkButton, AuthMessage, AuthSocialButtons, AuthSubmitButton } from '@terra-symposium/auth/ui';
```

The shared configuration enables verified email/password sign-in, Google and Microsoft account linking, email OTP, and two-factor authentication. Applications can enable the organization plugin and pass their own user-creation database hook.

### Full-page application gate

Import `AuthGate` from `@terra-symposium/auth/docs/gate` and import `@terra-symposium/auth/docs/dialog.css` once. Render application content with the gate's child function. It receives `user` and `signOut`.

```jsx
<AuthGate>{({ user, signOut }) => <Application user={user} signOut={signOut} />}</AuthGate>
```

The gate owns session loading, sign-in, registration, verification, sign-out, and the full-page presentation. Mount the shared auth handler at `/api/auth/[...all]` and the hosted email check at `/api/docs/auth/check-email`. Configure providers on the server and pass the enabled provider names to the gate. The dialog uses host primary palette tokens in light mode and supplies a dark page palette by default.

### Single sign-on defaults

Google and Microsoft are enabled automatically when their respective `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` and `MICROSOFT_CLIENT_ID` / `MICROSOFT_CLIENT_SECRET` are configured. Docs settings can explicitly disable a provider with `providers.google.enabled` or `providers.microsoft.enabled` set to false. The corresponding `DOCS_AUTH_GOOGLE_ENABLED` and `DOCS_AUTH_MICROSOFT_ENABLED` environment settings override package settings. The shared AuthGate discovers configured providers through `GET /api/auth/terra-providers`. The auth handler must be mounted at `/api/auth/[...all]`. Register each application's exact `/api/auth/callback/google` and `/api/auth/callback/microsoft` URLs with the respective identity provider. Supply credentials through the application's secret store. Providers without complete credentials are hidden by default.
