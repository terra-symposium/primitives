/**
 * packages/auth/src/docs-ui.mjs
 * Authentication package implementation and verification source.
 */
/*
 * packages/auth/src/docs-ui.mjs
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// COMPONENTS
import { AuthField, AuthForm, AuthCodeField, AuthLinkButton, AuthMessage, AuthSocialButtons, AuthSubmitButton } from '@terra-symposium/auth/ui';

/**
 * Renders the reusable staged email, password, OTP, and provider form.
 *
 * @param providers - External identity providers offered on the sign-in form.
 *
 * @returns Static HTML for the shared authentication form.
 */
export function renderAuthForm({ providers = [] } = {}) {
	const field = (id, label, props = {}) => createElement(AuthField, { id, label, ...props });
	return renderToStaticMarkup(
		createElement(
			AuthForm,
			{ className: 'auth-form', id: 'auth-form', 'data-mode': 'sign-in' },
			createElement(AuthMessage, { info: 'Sign in with your email and password, or create an account.' }),
			field('auth-first-name', 'First name', { containerClassName: 'auth-first-name-field', autoComplete: 'given-name' }),
			field('auth-last-name', 'Last name', { containerClassName: 'auth-last-name-field', autoComplete: 'family-name' }),
			field('auth-email', 'Email', { type: 'email', containerClassName: 'auth-email-field', autoComplete: 'username' }),
			field('auth-password', 'Password', { type: 'password', containerClassName: 'auth-password-field', autoComplete: 'current-password', minLength: 8 }),
			field('auth-confirm-password', 'Confirm password', { type: 'password', containerClassName: 'auth-confirm-password-field', autoComplete: 'new-password', minLength: 8 }),
			createElement(
				'div',
				{ id: 'auth-code-mount', className: 'auth-code-field' },
				createElement(AuthCodeField, { id: 'auth-code', label: 'Verification code', value: '', onChange: () => {}, containerClassName: 'mt-2 flex h-12 w-full justify-center' }),
			),
			createElement(AuthSubmitButton, { id: 'auth-submit', className: 'w-full' }, 'Sign in'),
			providers.length ? createElement('div', { id: 'auth-providers' }, createElement(AuthSocialButtons, { providers, onSelect: () => {} })) : null,
			createElement('div', { id: 'auth-flow-message', className: 'auth-flow-message', 'aria-live': 'polite', 'aria-atomic': 'true' }),
		),
	);
}

/**
 * Renders the registration link below the sign-in dialog when registration is enabled.
 *
 * @param registrationEnabled - Whether the consumer permits account registration.
 *
 * @returns Static footer HTML, or an empty string when registration is disabled.
 */
export function renderAuthFooter({ registrationEnabled = true } = {}) {
	if (!registrationEnabled) return '';
	return renderToStaticMarkup(createElement('footer', { className: 'auth-footer' }, createElement(AuthLinkButton, { id: 'auth-toggle', className: 'justify-center' }, 'Create an account')));
}

/**
 * Renders the shared accessible auth error alert.
 *
 * @returns HTML containing the replaceable error message placeholder.
 */
export function renderAuthError() {
	return renderToStaticMarkup(createElement(AuthMessage, { error: '__AUTH_ERROR_MESSAGE__' }));
}

/**
 * Escapes untrusted text before inserting it into rendered markup.
 *
 * @param val - Text or value inserted into the HTML.
 *
 * @returns Text with HTML-sensitive characters encoded.
 */
function html(val) {
	return String(val ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
}

/**
 * Renders the reusable full-page Docs authentication experience.
 *
 * @param {string} [appName] Product name shown in the sign-in heading.
 * @param {object} cfg Resolved package auth configuration.
 * @param {string[]} [stylesheetPaths] Stylesheet links included on the page.
 * @param {string} [themeStyle] Generated inline theme declarations.
 *
 * @returns {string} Complete HTML document for the auth page.
 */
export function renderDocsAuthPage({ appName = 'Docs', config: cfg, stylesheets: stylesheetPaths = [], themeStyle = '' } = {}) {
	if (cfg.workflow === 'api') throw new Error('Docs auth is configured for API-only integration.');
	const enabledProviders = [...(cfg.google ? ['google'] : []), ...(cfg.microsoft ? ['microsoft'] : [])];
	const form = renderAuthForm({ providers: enabledProviders });
	const errTemplate = JSON.stringify(renderAuthError());
	const footer = renderAuthFooter({ registrationEnabled: cfg.registrationEnabled });
	const stylesheets = stylesheetPaths.map(p => `<link rel="stylesheet" href="${html(p)}">`).join('');
	return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in · ${html(appName)}</title>${stylesheets}<style>
    html,body{min-height:100%;margin:0}.auth-gate{min-height:100vh;display:grid;place-items:center;padding:1.5rem;box-sizing:border-box}.auth-dialog{box-sizing:border-box;width:min(100%,28rem);padding:2rem;border:1px solid rgb(var(--primary-6));border-radius:1.25rem;background:rgb(var(--primary-1));color:rgb(var(--primary-12));box-shadow:0 1rem 3rem rgba(25,40,28,.16)}.auth-dialog h1{margin:0 0 .5rem;font-size:1.75rem;font-weight:650}.auth-dialog p{line-height:1.5}.auth-form{gap:1rem}.auth-name-field,.auth-code-field{display:none}.auth-form[data-mode="sign-up"] .auth-name-field,.auth-form[data-mode="verify"] .auth-code-field{display:block}.auth-form[data-mode="verify"] .auth-name-field,.auth-form[data-mode="verify"] .auth-password-field,.auth-form[data-mode="verify"] #auth-toggle{display:none}#auth-providers button{width:100%}.auth-flow-message{min-height:1.5rem;margin:.5rem 0 0;color:rgb(var(--primary-11));font-size:.9rem}

    .auth-form .auth-first-name-field,.auth-form .auth-last-name-field,.auth-form .auth-confirm-password-field,.auth-form .auth-code-field{display:none}
    .auth-form[data-mode="sign-up-identity"] .auth-first-name-field,.auth-form[data-mode="sign-up-identity"] .auth-last-name-field{display:block}
    .auth-form[data-mode="sign-up-identity"] .auth-password-field{display:none}
    .auth-form[data-mode="sign-up-password"] .auth-password-field,.auth-form[data-mode="sign-up-password"] .auth-confirm-password-field{display:block}
    .auth-form[data-mode="sign-up-password"] .auth-email-field,.auth-form[data-mode="verify"] .auth-email-field{display:none}
    .auth-form[data-mode="verify"] .auth-first-name-field,.auth-form[data-mode="verify"] .auth-last-name-field,.auth-form[data-mode="verify"] .auth-password-field,.auth-form[data-mode="verify"] .auth-confirm-password-field{display:none}
    .auth-form[data-mode="verify"] .auth-code-field{display:block}
    .auth-form[data-mode^="sign-up"] #auth-providers,.auth-form[data-mode="verify"] #auth-providers{display:none}
    .auth-form[data-mode="sign-in"] #auth-providers{display:block}
    .auth-stack{width:min(100%,28rem);min-width:0;display:grid;justify-items:stretch}.auth-dialog{width:100%;min-width:0}.auth-footer{box-sizing:border-box;width:100%;text-align:center;margin-top:1rem;color:rgb(var(--primary-11))}
  </style></head><body><main class="theme-scope min-h-screen bg-primary-1 text-primary-12 auth-gate" style="${html(themeStyle)}"><div class="auth-stack"><section class="auth-dialog" role="dialog" aria-modal="true" aria-labelledby="auth-title"><h1 id="auth-title">Sign in to ${html(appName)}</h1>${form}</section>${footer}</div></main><script>
    const form = document.getElementById("auth-form");
    const status = document.getElementById("auth-flow-message");
    const authErrorTemplate = ${errTemplate};
    const submit = document.getElementById("auth-submit");
    const title = document.getElementById("auth-title");
    const toggle = document.getElementById("auth-toggle");
    const firstName = document.getElementById("auth-first-name");
    const lastName = document.getElementById("auth-last-name");
    const email = document.getElementById("auth-email");
    const password = document.getElementById("auth-password");
    const confirmPassword = document.getElementById("auth-confirm-password");
    let mode = "sign-in";
    const returnTo = new URLSearchParams(location.search).get("referer") || "/";
    function showAuthError(message) {
      const template = document.createElement("template");
      template.innerHTML = authErrorTemplate;
      const alert = template.content.firstElementChild;
      if (!alert) return;
      const description = alert.querySelector("[data-slot='alert-description']") || alert.querySelector("h5")?.nextElementSibling;
      if (description) {
        description.id = "auth-flow-error-message";
        description.textContent = message;
      }
      status.replaceChildren(alert);
    }
    const safeReturn = (() => {
      const target = new URL(returnTo, location.origin);
      return target.origin === location.origin ? target.pathname + target.search + target.hash : "/";
    })();
    async function request(path, body) {
      const response = await fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || result.error || "Authentication failed.");
      return result;
    }
    function setMode(nextMode) {
      mode = nextMode;
      form.dataset.mode = mode;
      title.textContent = mode === "sign-in" ? ${JSON.stringify(`Sign in to ${appName}`)} : mode === "sign-up-identity" ? "Create your account" : mode === "sign-up-password" ? "Choose a password" : "Verify your email";
      submit.textContent = mode === "sign-in" ? "Sign in" : mode === "sign-up-identity" ? "Continue" : mode === "sign-up-password" ? "Create account" : "Verify email";
      if (toggle) toggle.textContent = mode === "sign-in" ? "Create an account" : "Already have an account? Sign in";
      password.autocomplete = mode === "sign-in" ? "current-password" : "new-password";
      status.replaceChildren();
    }
    toggle?.addEventListener("click", () => setMode(mode === "sign-in" ? "sign-up-identity" : "sign-in"));
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      submit.disabled = true;
      status.replaceChildren();
      try {
        if (mode === "verify") {
          await request("/api/auth/email-otp/verify-email", { email: email.value, otp: window.getTerraAuthCode?.() || "" });
          setMode("sign-in");
          password.value = "";
          confirmPassword.value = "";
          status.replaceChildren(document.createTextNode("Email verified. Sign in with your password."));
          return;
        }
        if (mode === "sign-up-identity") {
          if (!${cfg.registrationEnabled}) throw new Error("Account registration is disabled.");
          if (!firstName.value.trim() || !lastName.value.trim() || !email.value.trim()) throw new Error("Enter your first name, last name, and email.");
          setMode("sign-up-password");
          password.focus();
          return;
        }
        if (mode === "sign-up-password") {
          if (password.value.length < 8) throw new Error("Choose a password with at least 8 characters.");
          if (password.value !== confirmPassword.value) throw new Error("Passwords do not match.");
          const firstNameValue = firstName.value.trim();
          const lastNameValue = lastName.value.trim();
          const displayName = firstNameValue + " " + lastNameValue;
          await request("/api/auth/sign-up/email", {
            name: displayName,
            firstName: firstNameValue,
            lastName: lastNameValue,
            email: email.value,
            password: password.value,
          });
          await request("/api/auth/email-otp/send-verification-otp", { email: email.value, type: "email-verification" });
          setMode("verify");
          status.replaceChildren(document.createTextNode("Enter the verification code sent to your email."));
          return;
        }
        await request("/api/auth/sign-in/email", { email: email.value, password: password.value });
        location.assign(safeReturn);
      } catch (error) {
        showAuthError(error instanceof Error ? error.message : "Authentication failed.");
      } finally {
        submit.disabled = false;
      }
    });
    for (const button of document.querySelectorAll("#auth-providers button")) {
      button.addEventListener("click", async () => {
        button.disabled = true;
        status.replaceChildren(document.createTextNode("Connecting to provider…"));
        try {
          const provider = button.textContent.includes("Google") ? "google" : "microsoft";
          const result = await request("/api/auth/sign-in/social", { provider, callbackURL: safeReturn });
          if (typeof result.url !== "string") throw new Error("Provider sign-in did not return a redirect URL.");
          location.assign(result.url);
        } catch (error) {
          showAuthError(error instanceof Error ? error.message : "Sign in failed.");
          button.disabled = false;
        }
      });
    }
    for (const button of document.querySelectorAll('.auth-dialog button[aria-label="Show password"], .auth-dialog button[aria-label="Hide password"]')) {
      button.addEventListener("click", () => {
        const input = button.parentElement?.querySelector("input");
        if (!(input instanceof HTMLInputElement)) return;
        const visible = input.type === "password";
        input.type = visible ? "text" : "password";
        const label = visible ? "Hide password" : "Show password";
        button.setAttribute("aria-label", label);
        button.setAttribute("title", label);
        button.setAttribute("aria-pressed", String(visible));
        button.querySelectorAll(".sr-only").forEach((node) => { node.textContent = label; });
      });
    }
  </script><script type="module" src="/auth-code-client.js"></script></body></html>`;
}
