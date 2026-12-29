// src/wasm.d.ts
// Kept apart from global.d.ts: a wildcard module must be declared in a file with no imports.

/** A .wasm file, gzipped and base64-encoded by the wasm-gzip plugin in esbuild.config.mjs. */
declare module '*.wasm' {
    const gzipBase64: string;
    export default gzipBase64;
}
