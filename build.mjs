// Keep the npm entry point on the same lock-checked build as CI and Releases.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const windows = process.platform === 'win32';
const shell = windows ? 'powershell.exe' : 'pwsh';
const script = fileURLToPath(new URL('./build-standalone.ps1', import.meta.url));
const args = ['-NoLogo', '-NoProfile', ...(windows ? ['-ExecutionPolicy', 'Bypass'] : []), '-File', script];
const result = spawnSync(shell, args, { stdio: 'inherit' });
if (result.error) console.error(`Could not start ${shell}: ${result.error.message}. Install PowerShell to build the standalone HTML.`);
process.exitCode = result.status ?? 1;
