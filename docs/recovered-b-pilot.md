# Notebook B recovery checkpoint

The ephemeral prior B checkout and its latest patch disappeared after host restart. This is a source reconstruction on exact deployed Git commit feda3d00cb8117ad05b1d2da936cb3e5556df54b, not a bit-for-bit recovered copy. No repository publication, credentials, signup, account migration, provider registration or hosted deployment is part of this recovery.

Run local acceptance with `node build.js --pages --local-cloud-migration-e2e`; output is a separate ignored `dist-notebook-local-e2e` tree and the special flag is rejected under CI. Production/default Pages does not package the Workspace, Release Onboarding, typed merge controllers, or synthetic fixtures. A deliberately supplied compatible adapter is still mandatory even within the local output. Recovery keeps provider OIDC/native auth, the key vault and the original private Sites reference separate; this patch does not implement them or mount any test endpoint in the public build.

- Onboarding offers register, login, and continue using the current browser; close/Escape do not contact authentication. The marker is browser-local and per explicitly authorized rollout. Already signed in profiles skip the offer. Existing local data stays in place until authenticated metadata preview and independent confirmation; target is empty-only, and only allowlisted learning fields are serialized. Existing local authoritative state is never passed to Cloud Workspace as a fallback.
- Workspace loads an authoritative cloud snapshot only after activation. It provides bounded editors for wrong-entry summary/add, knowledge note title/Markdown, and non-choice text answers in an unexpired active mock. Edits retain stored attachments, drawings and unrelated fields, and show “saved” only with operation ID and next revision ack. A conflict keeps the cloud current version and local draft distinct and exportable.
- Revision controller verifies matching ack and reuses exact operation ID after ambiguous failure; if another device has since committed, it reconstructs requested stable-ID changes and recognizes those already present without another write. Notes, exam answers, stable attachment IDs and supported non-overlapping changes can merge; same-field, deletion-versus-edit, ambiguous identity, timer/submit/structure actions fail closed. This is not a full ordinary-editor integration. Knowledge canvas thumbnails, exam submission/grade transitions, and record-wide true live acceptance still require explicit work.
- Reconstructed unit tests: `node --test infrastructure/notebook-oidc/recovered.test.mjs`. Synthetic real Chromium/D1/R2 test harness: `MINIFLARE_MODULE=/absolute/path/to/miniflare/dist/src/index.js CHROMIUM_PATH=/absolute/path/to/chromium PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs node tests/fixtures/recovered-cloud-acceptance.mjs`. Synthetic gateway does not count as actual OIDC/login/Cloudflare production validation.

The separate `pages-adapter.mjs` recovery checks the production frontend origin and exact configured HTTPS native authorization endpoint; it has no third-party Access dependency. Onboarding still depends on a separately verified enabled registration service. Native auth currently routes to its own login path; public sign-up is not proven, and Access is unrelated to public login. Only the one-use browser PKCE verifier/intent stays in sessionStorage while redirecting; the return fragment is scrubbed before redemption, and the app bearer stays in memory. The module is not imported into the default build.

### Fresh real Worker integration

The adapter was aligned with the first-party native gateway's exact request body: `POST /v1/auth/start` sends only the PKCE challenge, not a registration mode or notebook data. Only the native account login path on the approved backend is accepted; cross-origin Access/IdP/other redirects are refused. The recovered native gateway does not implement open registration, so this adapter holds the onboarding release capability off and rejects a raw register action before network activity. The optional onboarding UI remains code-gated; no unrelated existing share or public deployment route was changed.

Run reconstructed integration suite with `node --test tests/fixtures/native-pages-workerd-acceptance.mjs tests/fixtures/native-legacy-pages-acceptance.mjs` using the sibling `native-auth` recovered toolchain/source and standard linkedom, or set `NOTEBOOK_NATIVE_FIXTURE_DIR`, `NOTEBOOK_MINIFLARE_MODULE`, `NOTEBOOK_ESBUILD_BIN`, and `LINKEDOM_MODULE` explicitly. Bundled real Workerd runs native synthetic password/account ownership verification and D1/R2; frontend browser mechanics, CORS preflight and DOM are approximated in the fixture, not Chromium. The old-account fixture used a synthetic private-ingress identity callback and a real seeded legacy session/password, then real signed ownership proof/claim; original username and old notebook preserved under the new password. Credential linking alone does not grant B admission: the fixture then performs a separate authorized synthetic allowlist insertion. This manual admission gate is real and must not be removed or conflated with live open registration. No learning content moves from old server or local browser until separate user import confirmation.

### Account privacy boundary

No app-level administrator role grants authority over other notebooks. The admitted account behind the short-lived app bearer supplies the account scope; a caller cannot select an account through request headers, URL query, or write body. Giving a person administration duties outside this gateway does not add them to another person's notebook or grant a roster/export command. Ordinary callers may read their own content and narrowly scoped notebook metadata (their own admission display label and revision/no-record indication), and no directory/profile/contact/account listing, cross-account export, individual analytics, debug/log or metrics API is routed. No notebook bodies or credential values are emitted by application logging in the inspected Worker/auth route files. Public short links/shares are a separate product surface and are unchanged here; signed-in status or an admin designation is not authorization to expose a private notebook.

This is application-level authorization, not end-to-end encryption. Cloudflare control-plane roles, use of Worker deployment capabilities, direct D1/R2 permissions, platform logs/observability settings and backups are an independent protection boundary. The isolated app database has necessary account/session/receipt metadata and the private R2 snapshot is readable by sufficiently privileged infrastructure operators. Separate infrastructure roles and bindings, use least privilege/auditing, and never give normal app admins database, bucket or deployment access. Live Cloudflare configuration was not changed or verified.

### Browser sequencing and account continuity

An isolated candidate can explicitly enable the cloud introduction with `NOTEBOOK_PREVIEW_ONBOARDING=1`; the ordinary Pages artifact does not include the upgrade UI. The default offers sign-in or local use. In an exact isolated frontend with both invitation gates enabled, registration is also offered; the public Pages build does not advertise it. The introduction wins over the AI welcome until the visitor has made a choice; the existing AI welcome can appear afterward. An authenticated import preview still does not upload anything before the separate confirmation.

Run the full Chromium test against the isolated build:

```sh
NOTEBOOK_PREVIEW_FRONTEND=https://notebook-front.test \
NOTEBOOK_PREVIEW_BACKEND=https://notebook-auth.test \
NOTEBOOK_PREVIEW_ONBOARDING=1 node build.js --pages --isolated-notebook-preview
CHROMIUM_PATH=/path/to/test/chromium node --test tests/fixtures/isolated-full-browser-acceptance.mjs
```

It uses loopback transport, Chromium on three separate logical HTTPS origins, bundled Workerd, and two isolated in-memory D1 bindings for the new app/auth plus one D1 for a synthetic old account. No production resources or real data participate. The old account identity is supplied by a local-only fixture after existing-session and password verification; app admission is still a separate synthetic administrative grant, not a public or production registration workflow. Password-bearing forms retain a strict same-origin form policy; validated browser handoffs use a nonce, exact destination and no-referrer rather than relaxing the form policy. The source is not a deployment. Public registration, live legacy trust wiring, production attachments and vault still require separate acceptance.

### Opt-in automatic backup and recovery (isolated acceptance)

Enable this candidate only with `NOTEBOOK_PREVIEW_AUTOSYNC=1` in the isolated Pages build and `NOTEBOOK_AUTOSYNC_ENABLED=1` in the matched private app Worker. Default Builds and standard hosted configurations remain off. During an explicitly confirmed first import, the accepted snapshot becomes the anchor; future edits through the regular app save path are batched, checked for a real change, and sent without a second per-edit prompt. An empty device with an existing cloud notebook may opt in to download the current copy. A different account cannot inherit the local opt-in, and existing differing local data is not overwritten at activation. Supported learning documents and limited non-secret preferences are synchronized; no credentials or API keys are in the learning snapshot. Logout/session expiry keeps local changes; the same account may resume using the stored consent after logging in again. The trial's current revision payload limit is 500 KiB; this is not final attachment support.

The sync write compares the latest known cloud revision. Offline work remains in local storage; temporary failures retry the same operation. Simultaneous incompatible changes pause and preserve both copies. An incoming version is only applied while the local snapshot has no unsent edits and the user is not editing (including an active exam or unfinished notes). The settings panel previews the retained previous cloud revision; only Confirm can restore it, and successful restoration updates both cloud and local copies. A write or revision change between preview and restore cancels or blocks the apply; the prior current cloud copy becomes the next recovery point. This does not promise an unlimited archive.

For local integrated acceptance, use the above isolated build with `NOTEBOOK_PREVIEW_AUTOSYNC=1`, then add `NOTEBOOK_TEST_AUTOSYNC=1` to the full-browser test command. The automated test uses the real entry editor, reads the change in a separately signed-in browser, and restores through Settings. It is a locally hosted Workerd/D1 fixture, not production or remote Cloudflare evidence for this change.

### Unsubmitted editor recovery

The standard wrong-entry editor now keeps an independent, browser-local recovery draft for text fields, raw Markdown/LaTeX blocks, variations, and edits to embedded figures. It writes on input and editor changes without waiting for the network, and never adds the draft to app state or to cloud sync. Reopening the matching editor after interruption offers recovery instead of replacing the record silently. If the original has changed, the matching old draft remains available for manual export but cannot replace it automatically. A successful local commit clears only its own draft after the local mirror or IndexedDB write is confirmed. Drafts beyond 384 KiB and storage errors are reported rather than treated as saved; arbitrary large attachments are not covered by this text-draft mechanism. The editor does not silently send the draft to an account; once the user submits the actual entry, normal cloud opt-in rules govern that entry.

Existing notebook/knowledge-note local save timers now attempt to write any pending work when the browser page closes or becomes hidden; a failed knowledge-note save is not labeled complete. Browser eviction, device loss, or a page that has never been loaded while offline are not covered.

Run the full Chromium acceptance with `NOTEBOOK_TEST_DRAFTS=1 NOTEBOOK_TEST_AUTOSYNC=1` to test interrupted editing, raw Markdown/LaTeX recovery, zero draft cloud writes, discard, and ordinary save/auto-sync with a separate second browser.

### Public repository and private synchronized attachments

The public GitHub repository remains the source for the app, intentionally shared question bank, shared templates, and public defaults. “Every user has this category” does not make an individual's data public. User-authored entries, notes, personalized templates, progress and attachments do not get committed to GitHub; they go to the account-scoped Cloudflare data plane. Credentials and vault data are separated from learning records. This candidate does not provision R2 or modify the main hostname or deployment.

With `NOTEBOOK_PREVIEW_ATTACHMENTS=1` in a private frontend and the matching pilot Worker feature and rate limit enabled, supported large JPEG/PNG/WebP/GIF image fields are sent as up to 256 KiB chunks of a bounded file. D1 stores the chunks separately; the notebook revision has a reference, never the duplicated binary. The service verifies contiguous parts and whole-file SHA-256 before making the file readable or accepting a revision that references it. An interrupted upload reuses matching parts; incomplete uploads expire, and old in-flight generations cannot attach to a replacement. The image is verified again before a browser applies a revision. Ordinary text, small embedded files, geometry and formulas retain their existing layouts.

This pilot caps a single file at 8 MiB, 16 references per snapshot, and 32 MiB of uploaded plus pending attachment allocations per account (these are application guards, not Cloudflare plan limits). Incomplete uploads can be removed automatically after expiry; completed files remain available to current/previous versions. Completed-file reclamation must be reachability-aware before wider rollout. No Cloudflare migration, new resource, or rollout is performed by the local tests.

Build with `NOTEBOOK_PREVIEW_ATTACHMENTS=1` and run the full Chromium acceptance with `NOTEBOOK_TEST_ATTACHMENTS=1 NOTEBOOK_TEST_AUTOSYNC=1 NOTEBOOK_TEST_DRAFTS=1`. `node --test attachment-chunks-workerd.test.mjs` from the local gateway covers D1 BLOB byte equality across a >2 MiB file, resumed parts, duplicate parts, read isolation, and stale upload generation in Workerd. The frontend unit test covers a network failure, exact resumption and corrupt-download rejection.

### API key cross-device acceptance (isolated only)

The key settings are separate from onboarding, imports and ordinary notebook synchronization. A freshly authenticated browser enables key sync explicitly, then submits a generated test key. A second, separately authenticated browser uses AI 智能录入 → 用云端密钥解答文字题. The question is not sent until confirmation. Both contexts must observe revocation: turning sync off removes the active ciphertext and the stale browser's next call fails. This is not end-to-end encryption against a Worker deployer: the restricted Vault Worker must decrypt to call the selected provider. The application never gives even the owner a plaintext read interface.

Use the adjacent recovered gateway and vault source directories, bundled Miniflare, and local Chromium. Run this fixture separately from the autosync/drafts/attachment flags:

```sh
NOTEBOOK_PREVIEW_FRONTEND=https://notebook-front.test \
NOTEBOOK_PREVIEW_BACKEND=https://notebook-auth.test \
NOTEBOOK_PREVIEW_VAULT=https://notebook-broker.test \
NOTEBOOK_PREVIEW_ONBOARDING=1 node build.js --pages --isolated-notebook-preview
CHROMIUM_PATH=/path/to/test/chromium NOTEBOOK_TEST_VAULT_BROWSER=1 \
  node --test tests/fixtures/isolated-full-browser-acceptance.mjs
```

The test routes only those logical HTTPS origins to local transport, uses a separate Vault D1, simulates the external provider without a network call, and verifies the actual browser interface plus database and reply bodies. It does not verify hosted Cloudflare bindings. Before enabling a hosted vault, verify that the Vault Worker has no public or preview route, install the temporary service credential and wrapping key as versioned Worker Secrets (not configuration vars), test with a synthetic provider, and check that all temporary DB rows and versions have been closed or removed. For production, require an approved endpoint design, confidentiality limits, an operational key rotation plan, and separately verified account continuity.

### Safe reclamation of completed images (private D1 only)

The candidate protects both the active revision and the one retained rollback revision. A completed file first observed outside both versions is staged for cleanup after a 48-hour grace period, not deleted based on upload age. A later owner-scoped sweep rechecks both saved snapshots and their database pointers. If either snapshot is missing, malformed or unreadable, or those pointers change, that sweep deletes nothing. Saving a reference validates the exact completed file generation during the same D1 commit as the new version and receipt, so a cleanup that wins the race cannot create a broken reference. If the save wins, the stale cleanup cannot remove its reference.

The opt-in Worker variable is `NOTEBOOK_ATTACHMENT_GC_ENABLED=1`. It has no effect unless the existing private D1 attachment gate is active. The check runs on the same owner's next upload reservation under the existing rate limit; it does not run globally or on reads. An account that does not return to upload need not be cleaned until a later deliberate policy change. Expired incomplete transfers still follow their separate resumable-upload policy. No public release or live D1 records are changed by these tests.

Run `node --test attachment-retention-workerd.test.mjs` from the recovered gateway package's parent to simulate both save/cleanup orderings, 48-hour expiry, missing snapshot, unchanged recovery bytes, account isolation and removal of expired orphan chunks. The existing full Chromium attachment acceptance also exercises the enabled private sweep via the ordinary upload path.

### Legacy v10 account continuity check

Set `NOTEBOOK_LEGACY_V10_SOURCE` to a checkout of the deployed legacy Sites source at
`5c7ac4b4fc192a45640c43f93986fb2d06ea1692` when running the full Chromium
fixture. The test uses that version's schema and HTTP registration handler
to create both initial and additional accounts in a local D1 fixture. The
browser receives the handler's actual session cookie, then follows the
ordinary reauthentication and handoff screens. The synthetic platform
identity is supplied only by the local fixture and is not read from the
browser. The initial account keeps its username; no old notebook data is
changed or implicitly imported. The additional account is denied in the
browser before any destination account can be created. The separate v10
ownership test exercises the shared-member case.

This is not hosted acceptance. Keep the old site and main Pages deployment
unchanged unless an isolated hosted test identity is available and the
scope is confirmed. Never infer original ownership from password-based
membership; a separate trusted ownership record is needed for that case.


### Invited first registration through the main frontend flow (isolated only)

The opt-in preview build switch `NOTEBOOK_PREVIEW_REGISTRATION=1` works only with the independently gated native Worker flag `NOTEBOOK_PASSWORD_REGISTRATION_ENABLED=1`, exact nonproduction frontend, and configured registration limits. A verified, unexpired test invitation binds the allowed username. The registration form keeps the browser flow through sign-in. Correct sign-in grants the account access to its own notebook, without a manual database edit per new account; protected old accounts still have a separate route and require separate admission. Neither registering nor signing in uploads learning records. Old-site origin is not required when legacy enrollment is disabled; enabling enrollment still requires verified issuer and public key.

Run the isolated Chromium test with `NOTEBOOK_TEST_REGISTRATION=1` and the isolated build flags above. The registration test uses synthetic invitations and in-memory D1; it is not evidence of a production registration endpoint. A private workspace owner role is not a site administrator role.

### Changing cloud accounts on a shared browser profile

In preview Settings, “切换云端账号” pauses this tab’s automatic sync and requires
another login, even if automatic sync was on. Consent and checkpoint are retained
for the original account; they never enable sync for a different account. The cloud workspace reads only the newly authenticated notebook.
The local working copy has a separate ownership marker: disabling automatic
sync does not remove that marker; a different account cannot import or enable
automatic synchronization of the existing records. An intentional, successful
local reset can remove the marker; the reset itself never touches cloud data.
When storage cannot confirm the marker, fail closed without sending the local
copy. The marker is not included in the learning snapshot or backup.

The local working copy remains on this browser profile. This switch is not a
private browsing mode and does not hide those local records from someone who
can use the same browser profile. Use separate browser profiles for that use
case. This preview does not yet maintain independent local working copies for
each account or provide a list of linked notebooks.
