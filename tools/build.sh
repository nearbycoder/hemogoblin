#!/bin/sh
# Compile the Blood core to web/wasm/hemogoblin.wasm.
# Needs `blood` 0.0.25, Clang 16+ and wasm-ld (set BLOOD_CC and BLOOD_WASM_LD if they are not on PATH).
set -eu
cd "$(dirname "$0")/../core"
mkdir -p ../web/wasm
blood build hg.version -o ../web/wasm/hemogoblin.wasm --emit cdylib --target wasm32-unknown-unknown --release
chmod 644 ../web/wasm/hemogoblin.wasm
