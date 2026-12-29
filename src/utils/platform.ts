// src/utils/platform.ts
// Platform checks and lazy access to Node built-ins.
//
// Obsidian on iOS and Android has no Node runtime: `child_process`, `fs`,
// `path` and `os` do not exist there, and a top-level import of any of them
// makes the whole plugin fail to load. Code that needs one asks for it through
// `nodeModule()` at the moment it runs, which only ever happens on desktop.

import { Platform } from 'obsidian';

type NodeModules = {
    child_process: typeof import('child_process');
    path: typeof import('path');
    os: typeof import('os');
};

/** True in the desktop app (Electron), where Node built-ins are available. */
export function isDesktopApp(): boolean {
    return Platform.isDesktopApp === true;
}

/** True on Obsidian for iOS and Android. */
export function isMobileApp(): boolean {
    return !isDesktopApp();
}

/**
 * Loads a Node built-in on demand. Throws a readable error on mobile instead
 * of the opaque "module not found" the bare `require` would give.
 */
export function nodeModule<K extends keyof NodeModules>(name: K): NodeModules[K] {
    if (!isDesktopApp()) {
        throw new Error(`This feature needs the desktop app (${name} is not available on mobile).`);
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- a static import would load the module at startup, which fails on mobile
    return require(name) as NodeModules[K];
}

/** `process.platform` on desktop, or null on mobile (where `process` may not exist). */
export function nodePlatform(): NodeJS.Platform | null {
    if (!isDesktopApp() || typeof process === 'undefined') return null;
    return process.platform;
}
