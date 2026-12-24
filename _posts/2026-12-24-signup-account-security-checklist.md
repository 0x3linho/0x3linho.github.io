---
title: "Signup & Account Security Testing Checklist"
date: 2026-12-24 18:00:00 +0200
categories: [Cybersecurity, Web Security]
tags: [authentication, signup, account-takeover, email-verification, security-testing]
description: "A defensive checklist for reviewing registration, identity verification, and account-linking security in web applications."
---

# Signup & Account Security Testing Checklist

This checklist helps security testers and developers review the registration and account-management features of web applications. Perform testing only on systems you own or have explicit permission to assess.

## 1. Duplicate Registration and Account Integrity

- [ ] Confirm that an email address can belong to only one account, according to the application's identity policy.
- [ ] Verify that email comparisons are handled consistently, including case normalization.
- [ ] Confirm that whitespace and unexpected control characters are rejected or safely normalized.
- [ ] Verify that registration cannot overwrite an existing user's credentials or profile.
- [ ] Confirm that password-reset flows cannot affect a different account.
- [ ] Check that account creation, email changes, and account linking are recorded in audit logs.
- [ ] Confirm that duplicate-account handling does not disclose sensitive account information.

**Expected secure behavior:** A registration attempt for an existing identity must not replace, modify, or grant access to the existing account.

## 2. Input Length Limits and Denial-of-Service Resistance

- [ ] Apply reasonable maximum lengths to name, email, username, and password fields.
- [ ] Reject oversized input before expensive processing.
- [ ] Ensure validation errors do not expose stack traces, database details, or internal paths.
- [ ] Test that malformed input is handled gracefully.
- [ ] Monitor resource usage during authorized boundary testing.

**Expected secure behavior:** Invalid or oversized input should produce a controlled validation response without exhausting application resources.

## 3. Rate Limiting and Abuse Prevention

- [ ] Apply rate limits to registration attempts.
- [ ] Apply appropriate limits to verification-code requests and password-reset requests.
- [ ] Use progressive delays or other abuse controls where appropriate.
- [ ] Ensure rate limits cannot be trivially bypassed by changing harmless request attributes.
- [ ] Monitor repeated failures and suspicious registration patterns.
- [ ] Avoid account lockout policies that allow attackers to deny service to legitimate users.

## 4. Email Verification

- [ ] Require verification before granting privileges that depend on control of an email address.
- [ ] Bind each verification token to the correct user, email address, and pending action.
- [ ] Make verification tokens single-use and expire them after a limited period.
- [ ] Invalidate old tokens when the email address changes or a new verification is requested.
- [ ] Ensure a token issued for one account cannot verify another account.
- [ ] Verify that changing an email address requires confirmation of the new address.
- [ ] Confirm that verification state is determined server-side.
- [ ] Test that direct navigation to post-verification pages does not bypass server-side checks.

**Expected secure behavior:** Verification must prove control of the exact email address associated with the pending account action.

## 5. Username and Path Handling

- [ ] Reserve application routes and system-reserved names.
- [ ] Prevent usernames from shadowing login, registration, administrative, or static-resource paths.
- [ ] Normalize usernames consistently.
- [ ] Reject path separators and unexpected control characters where they are not valid.
- [ ] Ensure user-generated profile routes cannot overwrite application resources.

## 6. Organization and Domain-Based Registration

- [ ] Do not grant organizational privileges based only on the text of an email address.
- [ ] Verify domain ownership or use a trusted organization identity provider.
- [ ] Ensure administrative roles require explicit authorization.
- [ ] Treat unverified email addresses as untrusted.
- [ ] Validate proxy and forwarded-host configuration using trusted proxy allowlists.
- [ ] Ensure email-domain parsing follows a consistent, standards-aware implementation.

## 7. Injection and Unsafe Input Handling

Review all user-controlled fields, including:

- Email address
- Username
- First and last name
- Profile fields
- Request headers that are stored or displayed

For each field:

- [ ] Validate input on the server.
- [ ] Use context-aware output encoding.
- [ ] Use parameterized database queries.
- [ ] Avoid evaluating user input as a template or expression.
- [ ] Sanitize data before rendering it in HTML.
- [ ] Ensure logs and administrative dashboards safely display untrusted values.
- [ ] Avoid exposing internal errors to end users.

**Expected secure behavior:** User input must remain data and must never be interpreted as executable code or a database command.

## 8. Third-Party Login and Account Linking

- [ ] Verify OAuth/OIDC identity tokens correctly.
- [ ] Validate issuer, audience, signature, expiry, and nonce where applicable.
- [ ] Link accounts using a stable provider subject identifier, not email alone.
- [ ] Require proof of control before linking a provider to an existing account.
- [ ] Define safe behavior when a provider does not return an email address.
- [ ] Prevent unverified identities from receiving privileges.
- [ ] Notify users when a new login method is linked.
- [ ] Provide a secure way to review and unlink connected login methods.

## 9. Account Recovery and Password Security

- [ ] Use single-use, time-limited password-reset tokens.
- [ ] Invalidate reset tokens after a successful password change.
- [ ] Do not reveal whether an email address is registered through recovery responses.
- [ ] Require appropriate re-authentication for sensitive account changes.
- [ ] Notify users about password changes and recovery events.
- [ ] Apply secure password storage using a modern password-hashing algorithm.
- [ ] Offer multi-factor authentication for sensitive accounts.

## 10. Recommended Security Review Evidence

For every test, record:

| Field | What to document |
|---|---|
| Feature | Registration, verification, recovery, or account linking |
| Preconditions | Test account and required state |
| Test performed | High-level description of the authorized test |
| Expected result | Secure application behavior |
| Actual result | What the application did |
| Evidence | Redacted request, response, screenshot, or log |
| Severity | Risk based on impact and exploitability |
| Recommendation | Specific remediation |

## Final Review

- [ ] Existing accounts cannot be overwritten through registration.
- [ ] Verification tokens are scoped, expiring, and single-use.
- [ ] Registration and recovery endpoints have abuse controls.
- [ ] User input is validated and safely rendered.
- [ ] OAuth account linking requires reliable identity proof.
- [ ] Sensitive changes require re-authentication where appropriate.
- [ ] Security events are logged without storing secrets.
- [ ] All tests were performed within the authorized scope.

---

*Use this checklist only for authorized security assessments and defensive application reviews.*
