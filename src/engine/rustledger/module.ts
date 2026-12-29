// src/engine/rustledger/module.ts
// Loads rustledger's WebAssembly build once, on first use.
//
// Obsidian plugins ship as a single main.js, so the .wasm file is embedded in
// it: esbuild's wasm-gzip plugin (esbuild.config.mjs) gzips the binary at
// build time and inlines it as base64. Decoding and compiling only happen when
// the rustledger engine runs its first query, so bean-query users pay nothing
// beyond the download size.

import { gunzipSync } from 'fflate';
import { base64ToArrayBuffer } from 'obsidian';
import * as rustledger from '@rustledger/wasm';
import wasmGzipBase64 from '@rustledger/wasm/rustledger_wasm_bg.wasm';

export type RustledgerModule = typeof rustledger;

let loading: Promise<RustledgerModule> | null = null;

export function loadRustledger(): Promise<RustledgerModule> {
    if (!loading) {
        loading = (async () => {
            const gz = new Uint8Array(base64ToArrayBuffer(wasmGzipBase64));
            const bytes = gunzipSync(gz);
            const compiled = await WebAssembly.compile(bytes);
            rustledger.initSync({ module: compiled });
            return rustledger;
        })();
        loading.catch(() => { loading = null; });
    }
    return loading;
}
