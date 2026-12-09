"""Verify admitted upstream Git blob identities without network or dependencies."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VENDOR = ROOT / "vendor" / "vanillajs"
manifest = json.loads((VENDOR / "provenance.json").read_text(encoding="utf-8"))
expected = {
    "modules/motion2d/index.js": "56174c2bc135239ff8677bd337665df54f0df4e5",
    "modules/range2d/index.js": "3c57697b3f91b53c0bcd4d638c19c6798bf80db5",
    "modules/frame-gate/index.js": "3657ee3ce3eac5e6a46d5239a5070763c00c9121",
    "modules/audio2d/index.js": "0070317edcfdc63a314ebab0b29241f9cf315e36",
    "LICENSE": "261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64",
    "NOTICE": "ced2dc6add646224f2ba4b353963dc24476aa02a",
}
if manifest["commit"] != "a44fba969df9af058d778e92fea87824ffb574f8" or manifest["repository"] != "QSOLKCB/VANILLAJS":
    raise SystemExit("FAIL: engine pin")
if len(manifest["files"]) != len(expected):
    raise SystemExit("FAIL: manifest count")
seen = set()
for entry in manifest["files"]:
    upstream = entry["upstream"]
    if upstream in seen or upstream not in expected or entry["local"] != "vendor/vanillajs/" + upstream or entry["gitBlobSha1"] != expected[upstream]:
        raise SystemExit("FAIL: manifest entry " + upstream)
    seen.add(upstream)
    data = (VENDOR / upstream).read_bytes()
    digest = hashlib.sha1(f"blob {len(data)}\0".encode("ascii") + data).hexdigest()
    if digest != expected[upstream]:
        raise SystemExit("FAIL: " + upstream)
    print("PASS", upstream, digest)
if seen != set(expected):
    raise SystemExit("FAIL: manifest closure")
print("VANILLAJS_VENDOR_VERIFIED")
