# Security Policy — NexaStream

## Reporting a vulnerability

Please report security issues **privately** through GitHub's private
vulnerability reporting for this repository:

**https://github.com/Railancosta/nexastream/security/advisories/new**

Do not open a public issue for a security problem, and please do not post
exploit details publicly before we have had a reasonable chance to fix them.

A good report includes: the affected component/URL, steps to reproduce with
your own test account, the impact you believe it has, and any proof-of-concept
output (with secrets and other people's data redacted).

## Scope

In scope:

- https://nexastream.org/ and this repository (`Railancosta/nexastream`)
- The NexaStream API/worker code and services in this repo
- The NexaStream Chain (NXST) code and validator materials published by the project

Out of scope:

- Third-party services we merely link to or embed (ad networks, trackers,
  public RPCs, exchanges, wallet apps) — report those to their owners
- Social engineering, phishing of users/staff, physical attacks
- Denial-of-service / volumetric flooding, spam, and automated scanning that
  degrades the service for others
- Issues that require a compromised device, a stolen private key/seed, or
  physical access to someone else's machine

## Safe harbor for good-faith research

We will not pursue or support legal action against researchers who, in good
faith:

- test only against accounts and data they own,
- avoid accessing, modifying, or deleting other people's data,
- avoid degrading the service (no DoS, no mass account creation, no spam),
- stop and report as soon as they have confirmed an issue, and
- give us a reasonable time to fix it before public disclosure.

This safe harbor covers research on the in-scope targets above only. It does
not authorize testing against third-party infrastructure.

## What to expect from us

- NexaStream is a small, founder-led project. We read every report, but we
  cannot promise a fixed response time; critical issues affecting funds or
  accounts are prioritized first.
- There is **no bug bounty program and no payment promised** for reports at
  this time. With your permission, we are happy to credit you in the fix
  commit / release notes.
- If a report is valid, we will work on a fix and let you know when it ships.

## Leaked JWT secret — rotation / mitigation

A `JWT_SECRET` value was exposed in this repository's history. Treat
that value as **permanently compromised**:

- **Never reuse it** — not in production, staging, or any environment
  that touches real accounts or data. Removing it from the current
  tree does not un-leak it; anyone with the history has it.
- At the first deploy of any backend that signs tokens, generate a
  **brand-new secret outside the repository** (provider secret
  generator / secret manager), and inject it only through the
  provider's secret store or environment variables. Never commit it,
  never paste it into chat, issues, or logs.
- If any running service was ever started with the leaked value,
  rotate immediately: set a fresh secret, restart/redeploy so old
  tokens signed with the leaked value stop validating, and expect
  existing sessions to be invalidated (users sign in again).
- The same rule applies to any other credential found in history:
  rotate first, then clean up — history rewriting alone is not
  mitigation.

## Never send us secrets

Never include private keys, seed phrases, passwords, or API tokens in a
report — yours or anyone else's. If you believe a project secret has leaked,
tell us where you saw it (without copying the value) so we can rotate it.
