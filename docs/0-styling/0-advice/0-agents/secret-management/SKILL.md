---
name: terra-secret-management
description: Choose, scope, authenticate and operate secret managers safely across Terra projects.
metadata:
  related-files:
    - docs/0-styling/3-components/6-authentication.mdx
    - docs/0-styling/3-components/6-authentication/_SKILL.md
    - packages/auth/README.md
skill: true
---

# Manage application secrets

Use this skill when a local server, build, test, deployment, or developer tool needs credentials or private runtime values. First identify the owning application and its environment. Treat each secret manager project as an explicit boundary between applications and environments.

## Choose the source

1. Keep application secrets in the secret manager owned by that application or its team. Use the host's secret manager for hosted runtime values, and a developer's approved local credential context for local work.
2. Keep login credentials in the normal account store or provider sign-in flow. Never copy a human browser session, CLI cache, service token, or secret into source control, a task prompt, an issue, a build artifact, or a general-purpose environment file.
3. Do not bootstrap one application's configuration from another application's project. A shared organisation does not make projects interchangeable.
4. Use the least-privileged identity and secret path that can perform the required task. Keep machine identities and local developer identities separate; never use a developer's personal login as a production workload identity.

## Make project and environment selection explicit

For Infisical, store the intended project ID and default environment in the repository's `infisical.yaml` or its established configuration. If a wrapper accepts an explicit project ID, pass the resolved ID on every export or run command. Resolve configuration from the repository root, not from whichever project happens to be selected in a global CLI session.

Use separate local contexts per repository, project, and purpose when the CLI supports isolated profiles. Keep context storage outside the repository with user-only filesystem permissions. A project ID selects the project; it does not authenticate the caller or grant access. Diagnose these separately:

- **Wrong project:** compare the repository's configured ID with the intended project ID without printing secret values.
- **Missing project access:** verify that the authenticated identity has the required role on that exact project.
- **Missing or expired authentication:** renew the local credential through the supported sign-in method or replace it with an approved machine identity flow.
- **Missing environment value:** confirm the key exists in the selected environment and secret path, and that the runtime manifest permits it.

Do not treat an organisation shown by a global CLI status command as proof that a repository-scoped context targets the same project. Inspect and test the actual command and isolated context.

## Use credentials appropriate to the runtime

- Local interactive development can use a human sign-in when the CLI's session lifecycle and renewal behavior are acceptable. Do not claim that user tokens never expire; check the provider's current token policy.
- Persistent local services or unattended automation should use a project-scoped machine identity with a supported renewable authentication method. Prefer workload identity or OIDC where available. Otherwise store the machine identity credential in an approved local credential store or CI secret store, restrict its project/environment permissions, and set rotation and revocation ownership.
- Hosted builds and runtime deployments should receive credentials through the platform's managed secret integration or a short-lived workload identity. Do not copy a local developer token into deployment configuration.
- Short-lived access tokens can be renewed by authenticating again with a machine identity credential. Long-lived credentials still need least privilege, storage controls, monitoring, rotation, and revocation plans.

If a workflow requires creating an identity, granting project access, changing authentication policy, or provisioning a secret, have an authorized project administrator complete that provider-side action. Do not invent credentials or bypass access controls.

## Keep values out of diagnostics

Pass secrets to child processes through their environment or the provider's runtime injection mechanism. Allowlist the exact variables a command needs. Never print exported JSON, shell tracing with expanded variables, authorization headers, tokens, private keys, passwords, or database URLs. Error messages should report the provider, selected project/environment identifiers when safe, and the failure category without secret values.

Do not add secret values to test fixtures. Use explicit test-only values for local test doubles, or request scoped test credentials through the approved secret workflow. Do not fall back to another application's credentials when a value is absent.

## Verify the setup

1. Inspect the repository's project and environment configuration without reading or displaying secret values.
2. Confirm the wrapper passes the selected project and environment explicitly and applies the intended allowlist.
3. Check authentication using the same isolated context as the server command; distinguish an auth failure from a project permission failure and a missing key.
4. Start the actual command and verify its expected behavior. Do not report success based only on a successful CLI login or on a nonempty environment.
5. Verify that logs, process output, generated files, and version-control status contain no secret values or credential files.
6. Document which identity owns access, how it renews, and how an administrator can rotate or revoke it. State any manual provider setup that remains.

## Infisical references

Check the current [Infisical machine identity documentation](https://infisical.com/docs/documentation/platform/identities/overview) and the documentation for the chosen authentication method before setting token lifetimes or renewal behavior. Infisical machine identity access tokens are short-lived; a client can renew by authenticating again with its configured method. Do not assume a human CLI login or a static access token is permanent.
