# EZR-008 — PENCIL PUSHER™ (v1.3.0 candidate)

Original fictional arcade content. No real people, archive files, repository moderation or actual file operations.

## Original conditions

Move a pencil horizontally along a stamp line across three conveyor lanes. A/D or arrows move, Space or the on-screen Stamp button stamps; held input and quick taps are supported. ZIP cards enter on a deterministic schedule; stamping one replaces its visible ZIP card with a green Markdown card and counts one conversion. Converted cards cannot be stamped again. A missed ZIP or stamping an existing Markdown card increments errors. Untouched Markdown exits safely. Eight conversions unlock the final boss: a ZIP containing exclusively Markdown. Three stamps at the centre before the 240-tick timer expires win. Four errors or exhausting the conveyor without meeting the goal loses. No real files are involved. No random spawns. EZR-010 adds separate local original-rules and rewritten victory rankings.

Movement uses pinned VANILLAJS integer motion2d (256 subunits/pixel, +Y up), inclusive range2d stamp checks, frame-gate presentation and audio2d optional sounds. Fixed 60 Hz, six-step bounded catch-up; focus loss/hidden page/context loss pauses and clears input. Explicit resume required. Terminal states do not advance. Canvas is 480 × 270 logical pixels.

## Executive Override™

Only the paused state permits rewriting. The editor changes required conversions (0–12), starting credit (0–12), error allowance (1–99), base conveyor speed (1–4) and boss preapproval. A valid rewrite creates a new paused shift at tick zero with the chosen settings and increments a rewrite counter. Invalid input leaves state unchanged. Settings do not apply just by editing fields.

Guaranteed Victory™ applies goal=0, credit=0, error allowance=99, speed=1 and preapproved boss. It does not unpause. On explicit resume, the first simulation tick wins without a conversion or stamp. Any rewritten victory is labelled EXECUTIVE VICTORY™ rather than an original-rules win; starting credit is displayed separately from actual conversions. Reset original rules starts a fresh original-rules shift. No scores are submitted anywhere; EZR-010 stores anonymous local victory tuples.

## Verification

```sh
bun test
uv run --no-project python scripts/verify_arcade_vendor.py
uv run --no-project python -m http.server 8000 --bind 127.0.0.1
```

Open arcade/ and select PENCIL PUSHER™. Test original win, loss and reset; pause and edit invalid/valid conditions; use Guaranteed Victory™, confirm no progress while paused, resume and observe rewritten victory. Test quick taps, held touch controls, blur, explicit resume and audio. Check both original cartridges and Pages-relative navigation. Automated browser and native Bun evidence must be distinguished from model execution.

Authoring-time executed model checks: original-rules route wins at tick 1322 with eight conversions, three errors, eleven stamps and zero boss HP; repeated route matches. No-input route loses at tick 494 with four errors. Guaranteed Victory™ wins on the first resumed tick, zero conversions. Executed in JS isolate with pinned engine source and import/export wrappers; not native Bun or browser.

No new dependencies, real reports, filesystem actions, remote services or release/tag changes.

### Review-head evidence

Runtime source head: `ab7d0f8be0398402dec208c8f93b5e8e8b43be68`; tree `7e5b74731073c5f3ea67b86a3603fa3132c16e52`.

- All 37 committed test cases / 218 assertions executed successfully in a JS isolate using exact committed source, pinned engine modules, import/export wrappers and an assertion shim. Not native Bun.
- 37 simulated DOM checks passed (23 element IDs plus UI/lifecycle checks): start, quick movement, pause, freeze, invalid input rejection, custom rewrite, guaranteed rewrite, explicit resume/win, reset, blur and context restoration. Not Chromium or actual Web Audio playback.
- 29/29 existing engine, enterprise, calibration and robot game blobs preserved exactly.
- Native Bun, offline Python verifier and physical browser playthrough remain NOT RUN here. No release qualification or tag change.
