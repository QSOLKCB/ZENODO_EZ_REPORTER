# EZR-010 — THE UNPRODUCTIVITY REVOLUTION™ (v2.0.0 candidate)

NETFLUKS™ collection polish. Original fictional entertainment, no representation of actual people, moderation or file operations.

## Presentation and audio

The arcade cabinet displays original SVG artwork for all three cartridges and a new collection banner. The attract animation can be switched off and honours reduced-motion preferences. The two games retain the existing three display modes. Tick-derived particles follow game events without changing model state, use a bounded 192-particle pool and freeze with simulation time. Reset and Executive Override clear them. Terminal particles may remain frozen in the retained final frame.

Each game has an original four-second, three-lane PCM16 chip loop composed through pinned VANILLAJS audio2d. Music has an independent opt-in control; no automatic audio, extra fetches or independent scheduler. Pause, focus loss, context loss, page exit and terminal states stop its loop. Resume starts the track again if enabled; sound effects are independent. No claim of audible output from simulated tests.

## Rankings and certificates

Only wins are recorded, once per shift. The three categories are robot, empirical (Pencil Pusher under exact original starting conditions with zero rewrites) and executive (one or more rewrites). Fastest tick count first, then fewer errors/damage, more completed work, fewer rewrites. Store up to five distinct result tuples per category; identical tuples deduplicate. No timestamps, names or user-entered identities. Rewritten victories cannot enter empirical rankings through the game interface. Local records are untrusted and editable; these are not cryptographic attestations or global scores.

The single namespaced localStorage key is zenodo-ez-reporter.arcade.v2.scores. Invalid or misplaced records are rejected; reads and writes are bounded. If storage is denied or throws, continue using page-session memory. Clear rankings removes only this key. No storage for calibration results, no network, telemetry or accounts. Separate tabs are best-effort, not transactional.

A current victory exposes a printable fictional certificate including category, ticks, work, errors and rewrites. Reset hides the certificate; clearing rankings does not invalidate a current run's certificate. Print styling isolates the certificate. No genuine credential or independent verification is implied.

## Release qualification

Run from a clean merged checkout and again from the extracted release archive:

```sh
bun test
uv run --no-project python scripts/verify_arcade_vendor.py
uv run --no-project python -m http.server 8000 --bind 127.0.0.1
```

Open arcade/ and exercise cabinet artwork and motion toggle, both full games, all CRT modes, keyboard/touch, opt-in music and mute/pause/resume, original win and loss, guaranteed override, separate rankings, reload persistence, clear rankings and print preview. Check reduced motion and blocked storage; verify project-relative Pages navigation. Release archive testing and actual browser/audio/print output are owner-side requirements. No release or deployment approval is implied by this PR.

## Review evidence

Runtime head `4dee45e731faf708e2c9de23c2dbb679700886a0`; tree `98e9773de61e67dffaca247254a15d5df8afb937`.

- Executed all 58 committed test cases / 377 assertions in two JS isolate batches (37/218 and 21/159). Exact fetched source with import/export wrappers, Bun-style assertion shim, and simulated DOM, Three, AudioContext and filesystem where needed. Both batches PASS; not a native Bun execution.
- 31 unique DOM ID checks passed for the cabinet and two games.
- 44/44 baseline blobs outside the intentional changes preserved, including all vendored modules, core simulation models and CRT shader.
- Native Bun, actual browser/graphics/audio/print, offline Python vendor verifier and extracted release archive testing NOT RUN in this session. Owner qualification remains required. No release or tag was created.
