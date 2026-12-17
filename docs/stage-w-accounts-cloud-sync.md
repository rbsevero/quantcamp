# Stage W — Accounts & Cloud Sync

## Scope

Stage W adds an account foundation and explicit, revision-controlled learner-state snapshots to the existing QuantCamp Node server. Existing localStorage remains the active working copy. Nothing is uploaded automatically.

## Authentication

- Registration normalizes email addresses and requires passwords from 12 to 128 characters.
- Passwords are stored as salted scrypt hashes (N=32768, r=8, p=1, 64-byte derived key); plaintext passwords are never written to the account file.
- Sessions use 256-bit random tokens. The database stores SHA-256 token hashes, not the raw cookie value.
- Session cookies are HttpOnly and SameSite=Lax. They receive Secure when `NODE_ENV=production` or `AUTH_COOKIE_SECURE=true`.
- Session lifetime is 30 days. Logout revokes the server-side session.
- Auth writes and sync writes require a same-origin `Origin` header. In production, set `PUBLIC_ORIGIN` to the exact public HTTPS origin; writes fail closed without it.
- Authenticated writes require a CSRF token returned by `/api/auth/me` and sent in `X-CSRF-Token`.
- Registration and login have in-process IP/email throttles.

## Cloud data and conflict handling

The `/api/sync/state` endpoint stores one complete QuantCamp learner-state snapshot per account. Each accepted write increments a monotonically increasing revision. Clients submit `baseRevision` and a unique `mutationId`:

- A matching revision is accepted.
- A stale revision returns HTTP 409 and the current cloud revision without changing data.
- Repeated mutation IDs are idempotent only when the payload digest is identical; reusing an ID with a different payload is rejected as a conflict.
- The learner explicitly chooses to upload the current device snapshot or download the cloud snapshot. There is no silent field-level merge.
- Before a cloud download replaces local data, the client creates and downloads a verified local backup. If backup creation or localStorage restore fails, the current local state remains untouched.

## Storage

The server writes `accounts.json` by atomic temp-file rename and attempts directory/file permissions of 0700/0600. By default, the private data directory is outside the application web root (`../quantcamp-private-data`). Configure `QUANTCAMP_DATA_DIR` for a persistent private volume. Static serving also explicitly blocks the configured private data directory if it is mistakenly placed under the web root, including symlink paths, and does not serve the server-only account module.

The current repository is deliberately a single-process, file-backed implementation. It is suitable as a development/small deployment foundation, not a horizontally scaled production database. Multiple Node processes or multiple server instances must not share this JSON file. Use a transactional database (such as PostgreSQL) and distributed rate limiting before scaling out.

Cloud learner snapshots are **not encrypted at the application layer at rest**. Protect the host volume with provider-level disk encryption, restrict filesystem access, enforce HTTPS, back up the data directory securely, and never expose it as a static asset. Backups and cloud snapshots contain personal learner and research data.

## Setup

Configure `.env` or deployment environment variables:

```dotenv
PUBLIC_ORIGIN=https://your-quantcamp-domain.example
AUTH_COOKIE_SECURE=true
QUANTCAMP_DATA_DIR=./data
```

For local development, `PUBLIC_ORIGIN` may be omitted and same-origin validation compares the request Origin host with the Host header. In production, writes fail closed unless `PUBLIC_ORIGIN` is configured. In container hosting, bind the server to the platform interface (commonly `HOST=0.0.0.0`) and set `QUANTCAMP_DATA_DIR` to a persistent private volume. Do not rely on an ephemeral container filesystem for account data. Run `npm start` and open the application from that same origin; account API calls are same-origin and are not intended for static-only hosting such as GitHub Pages.

## Limitations

- At the Stage W release there was no email verification, password reset, OAuth, MFA, account deletion, or administrator console. Stage X later adds an administrator console using the server-side immutable user-ID allowlist described in `stage-x-platform-administration-learning-analytics.md`; email verification and the other account lifecycle features remain outstanding.
- No automatic background sync, field-level merge, multi-region replication, or end-to-end encryption.
- One JSON database file and in-process throttling; a single server process only.
- Cloud sync has a 2.2-million-character and 8 MiB payload ceiling.
- This implementation has automated integration tests but still requires deployment-specific HTTPS, backup/restore, operational, and independent security review before public production use.
