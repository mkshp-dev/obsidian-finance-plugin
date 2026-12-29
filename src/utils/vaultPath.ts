// src/utils/vaultPath.ts
// Path helpers that work without Node's `path` module.
//
// On desktop the plugin hands bean-query absolute paths (vault root + relative
// path, in the OS's own separator). On mobile there is no absolute path: the
// vault adapter has no getBasePath(), and every path stays vault-relative.

import type BeancountPlugin from '../main';

/** The vault's absolute folder on desktop, or null on mobile. */
export function getVaultBasePath(plugin: BeancountPlugin): string | null {
    const adapter = plugin.app.vault.adapter as { getBasePath?: () => string };
    if (typeof adapter.getBasePath !== 'function') return null;
    try {
        return adapter.getBasePath() || null;
    } catch {
        return null;
    }
}

/**
 * Joins path segments. The separator follows the first segment: a Windows
 * root such as `C:\Users\…` keeps backslashes, anything else uses `/`.
 * Empty segments and `.` are dropped, and repeated separators collapse.
 */
export function joinPath(...parts: string[]): string {
    const nonEmpty = parts.filter(p => p !== undefined && p !== null && p !== '');
    if (nonEmpty.length === 0) return '';
    const first = nonEmpty[0];
    const sep = /^[a-zA-Z]:\\/.test(first) || (first.includes('\\') && !first.includes('/')) ? '\\' : '/';
    const leading = first.startsWith('/') || first.startsWith('\\\\') ? (first.startsWith('\\\\') ? '\\\\' : '/') : '';
    const pieces: string[] = [];
    for (const part of nonEmpty) {
        for (const piece of part.split(/[\\/]+/)) {
            if (piece === '' || piece === '.') continue;
            if (piece === '..' && pieces.length > 0 && pieces[pieces.length - 1] !== '..') {
                pieces.pop();
                continue;
            }
            pieces.push(piece);
        }
    }
    return leading + pieces.join(sep);
}

/** Vault-relative path → the path the query engine is given (absolute on desktop). */
export function toEnginePath(plugin: BeancountPlugin, relativePath: string): string {
    const base = getVaultBasePath(plugin);
    return base ? joinPath(base, relativePath) : joinPath(relativePath);
}

/** Forward slashes, no trailing slash. */
export function normalizeSlashes(p: string): string {
    return p.replace(/\\/g, '/').replace(/\/+$/, '');
}

/**
 * Strips the vault root from an absolute path. A path already relative to the
 * vault, or one outside it, comes back with forward slashes only.
 */
export function relativeToVault(basePath: string | null, filePath: string): string {
    const file = normalizeSlashes(filePath);
    if (!basePath) return file.replace(/^\.\//, '');
    const base = normalizeSlashes(basePath);
    const isWindows = /^[a-zA-Z]:\//.test(base);
    const matches = isWindows
        ? file.toLowerCase().startsWith(base.toLowerCase() + '/')
        : file.startsWith(base + '/');
    return matches ? file.substring(base.length + 1) : file;
}
