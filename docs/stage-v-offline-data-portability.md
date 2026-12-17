# Stage V — Offline App Shell & Data Portability

## What changed

Stage V adds an installable Progressive Web App shell, bounded same-origin static-resource caching, a network-status indicator, browser-storage diagnostics, a persistent-storage request, and a Data & Offline Center for exporting and restoring learner records.

The application still uses the existing `quantcamp.phase1.v1` localStorage key. No account system, remote database, synchronization service, or new runtime dependency was added.

## Verified backups

The Data & Offline Center exports a JSON envelope with:

- `format`: `quantcamp-full-backup`
- `formatVersion`: `1`
- `appVersion` and `exportedAt`
- `checksumAlgorithm`: `SHA-256`
- `checksum`: SHA-256 of canonicalized learner state
- `state`: the current learner state

Canonical JSON recursively sorts object keys before hashing. During restore, the app checks the envelope version, size, required profile and gamification sections, known collection limits, dangerous object keys, and checksum before showing the preview.

The import limit is 8 MB. The normalized state is conservatively limited to 2.2 million JavaScript characters (approximately 4.4 MB for UTF-16 storage). Actual browser quotas vary; the final `localStorage.setItem` is still treated as the authoritative capacity check, and a failed write leaves the current in-memory state unchanged. Older raw JSON exports from Stages A–U remain accepted as legacy backups, but they do not contain an integrity checksum and are labelled accordingly.

Restore is **replace-only**, not merge. The learner must explicitly tick the confirmation box. A failed validation or a localStorage write failure leaves the current in-memory state unchanged. It is strongly recommended to download a backup of the current browser before restoring another file.

The store continues to normalize older state fields and applies the existing Stage H evidence hydration after a restore. The original localStorage key and prior progress fields remain intact.

## PWA and offline behavior

`manifest.webmanifest` defines the installable application. `service-worker.js` precaches the app shell and offline fallback, then caches same-origin static resources as they are requested. The runtime cache is bounded to 240 entries; core shell entries are protected from runtime eviction. `/api/` responses and cross-origin requests are excluded.

The navigation strategy is network-first with the cached app shell as fallback. Static resources are also network-first with cached fallback so the app can receive updates while online. The service worker is registered only on HTTPS, localhost, or 127.0.0.1.

Offline support has limits:

- A first visit requires a connection to download the application and its modules.
- A service worker only controls pages after it activates; reload once while online after first installation to warm the runtime module cache.
- Only same-origin resources that have already been requested can be served offline. Untouched course modules might not be cached yet.
- AI Tutor, Crossref literature search, and other `/api/` calls require a network connection.
- Pyodide and MathJax dependencies served from third-party CDNs may not be available offline unless those providers and assets are separately cached.
- The cache stores application resources, not learner records. Learner records remain in localStorage and require a backup.

## Storage diagnostics

The Data & Offline Center reports approximate localStorage bytes and key count, and uses the browser Storage Manager API when available to show origin storage usage/quota and request persistent storage. Browser estimates are not guarantees; browsers can still clear data under certain conditions.

## Validation

Run:

```bash
npm test
npm run validate:courses
npm run test:python-stage-d
npm run test:python-stage-u
npm run validate:pwa
```

The PWA validator checks the manifest, entry-page link, offline files, icons, and service-worker cache safeguards.

## Security and deployment notes

Deploy over HTTPS in production. Keep `.env` and API credentials out of GitHub. A backup file contains personal learner information and should not be committed to a public repository. The checksum detects accidental corruption; it does not encrypt the file or protect against deliberate tampering by someone able to recompute the hash. Backups are not encrypted. The application still has no authentication, cloud sync, multi-device conflict resolution, or server-side account backup.
