#!/bin/sh
# Builds the KiruLabs Blood home page. Usage: kiru/build.sh <kirulabs-site>/public/b
# Run from the blood-web repository root (Blood 0.0.30, clang + wasm-ld on PATH).
set -e
OUT="${1:?usage: kiru/build.sh <out-dir>}"
blood check kiru/home
blood build kiru_home.bw_call -o target/kiru-home.wasm --emit cdylib --target wasm32-unknown-unknown --opt z --lto full
blood run kiru_site.main -- "$OUT"
rm -f "$OUT/.bw-manifest"
