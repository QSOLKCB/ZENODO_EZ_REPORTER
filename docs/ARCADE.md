# EZR-006 — Unproductive Productivity™ (v1.1.0 candidate)

## Contract

Seven activations of the decorative core's native button open the local arcade page. Pointer, keyboard (Enter/Space) and direct navigation to arcade/ are supported. No time window, persistent unlock or authentication. Reload resets the count. The report simulation, diplomacy and Three.js animation are unchanged. The arcade is an Easter egg, not a security boundary.

The cabinet has a playable engine calibration demo and the TEAM-KILLER™ fictional robot combat cartridge. PENCIL PUSHER™ is a playable fictional conveyor cartridge with a paused starting-condition editor. No real people, likenesses, archives or reporting services are represented. See [TEAM-KILLER™ contract](TEAM_KILLER.md).

## Engine admission

VANILLAJS commit `a44fba969df9af058d778e92fea87824ffb574f8` supplies four self-contained unmodified modules: motion2d (integer 256 subunits per pixel, +Y up), range2d (inclusive distance), frame-gate (complete presentation key plus dimensions/context epoch), audio2d (48 kHz deterministic PCM16). The cabinet owns its controls, game state, original artwork and Web Audio adapter. Simulation uses a 60 Hz fixed tick, bounded catch-up, and clears inputs on blur, hidden tabs and exit. Audio is opt-in. No network or external assets. EZR-010 adds local-only victory rankings for the two games; calibration remains nonpersistent. Canvas maps +Y up to screen +Y down. FrameGate skips identical retained frames. No actual performance claim.

Games2 and ARCADE were consulted only as architectural references; no code or art copied from either directly. Exact commit and Git blob SHA-1s and upstream notices are in [provenance](../vendor/vanillajs/provenance.json). Three.js remains separately licensed. No engine is fetched at runtime.

## Local acceptance

```sh
bun test
uv run --no-project python scripts/verify_arcade_vendor.py
uv run --no-project python -m http.server 8000 --bind 127.0.0.1
```

1. At the root, click the decorative core six times; stay on the root. Seventh activation opens arcade/. Repeat via keyboard and direct navigation. No network beyond local asset delivery.
2. Select Quantum Calibration. Collect five beacons with the cyan cursor, using WASD/arrows or held directional buttons. Status becomes CALIBRATION COMPLETE™. Restart returns to zero; exit returns to the cabinet; TEAM-KILLER™ and PENCIL PUSHER™ open their independent local pages.
3. Blur/restore, hide/show the tab, test pointer release/cancel, enable/disable audio, and test the GitHub Pages project-relative URL.
4. Confirm the root simulated report/appeal/restore, diplomacy console and theatre remain intact. Browser smoke is not established by unit tests.

## Roadmap

| Milestone | Target | Scope |
| --- | --- | --- |
| EZR-006 | v1.1.0 | Cabinet, engine pins, calibration |
| EZR-007 | v1.2.0 | Fictional robot combat cartridge (implemented candidate) |
| EZR-008 | v1.3.0 | Fictional archive conveyor cartridge (implemented candidate) |
| EZR-009 | v1.4.0 | Three.js CRT presentation polish (candidate); broader audio/attract/high-score work deferred |
| EZR-010 | v2.0.0 | Collection presentation, local rankings, soundtracks and certificates (candidate) |

Release and merge require owner approval. Browser and Bun execution must be recorded separately from static checks.
