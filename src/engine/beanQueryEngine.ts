// src/engine/beanQueryEngine.ts
// Desktop engine: shells out to Python's bean-query.

import type BeancountPlugin from '../main';
import type { BQLFormat, QueryEngine } from './types';
import { convertWindowsPathToWsl } from '../utils/fileEditor';
import { execSafe } from '../utils/execSafe';
import { nodePlatform } from '../utils/platform';
import { Logger } from '../utils/logger';

export class BeanQueryEngine implements QueryEngine {
    readonly id = 'bean-query' as const;

    constructor(private plugin: BeancountPlugin) {}

    async run(query: string, filePath: string, format: BQLFormat): Promise<string> {
        let commandName = this.plugin.settings.beancountCommand;
        if (!commandName) throw new Error('Command not set.');

        // On Windows, if the command is exactly 'bean-query', use 'bean-query.exe' to prevent issues with extensionless wrappers
        if (nodePlatform() === 'win32' && commandName === 'bean-query') {
            commandName = 'bean-query.exe';
        }

        // Convert Windows path to WSL path if using WSL
        const queryFilePath = commandName.includes('wsl') ? convertWindowsPathToWsl(filePath) : filePath;

        // Pass arguments as a parameterized array to avoid shell injection entirely.
        const args = ['-q', '-f', format, queryFilePath, query];
        Logger.log(`[runQuery] Executing (safe): ${commandName} ${args.join(' ')}`);

        // 50 MB buffer – large ledgers can produce significant CSV output
        const { stdout, stderr } = await execSafe(commandName, args, { maxBuffer: 50 * 1024 * 1024 });
        if (stderr) throw new Error(stderr);

        // Strip lines that are exact query echoes (bean-query sometimes echoes the query back).
        // Only match lines that are identical to the full query — NOT pattern-based filters
        // like 'convert(' or 'sum(', which also appear as column headers in CSV output and
        // would incorrectly strip the header row, causing parsing to return 0.
        const lines = stdout.split('\n');
        const filteredLines = lines.filter(line => {
            const trimmed = line.trim();
            if (!trimmed) return false;
            return trimmed !== query.trim();
        });

        return filteredLines.length < lines.length && filteredLines.length > 0
            ? filteredLines.join('\n')
            : stdout;
    }

    invalidate(): void {
        // bean-query reads the files fresh on every run.
    }

    dispose(): void {
        // Nothing held.
    }
}
