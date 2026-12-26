import { mkdtempSync } from 'node:fs';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

/**
 * Isolation for model-written code.
 *
 * This is not an operating-system sandbox: a test can still read files by absolute
 * path and can use the network. It closes two easy leaks: secrets in the process
 * environment, and writes into the user's repository.
 */

/** Variables a test runner needs to start. None of them holds a credential. */
const PASSED_THROUGH = ['PATH', 'PATHEXT', 'SystemRoot', 'ComSpec', 'TEMP', 'TMP', 'TMPDIR'];

let scratchHome: string | undefined;

/** The only environment a verification command gets. Nothing else is inherited. */
export function minimalEnv(): NodeJS.ProcessEnv {
  // An empty home keeps npm from reading tokens in the user's own .npmrc.
  scratchHome ??= mkdtempSync(path.join(os.tmpdir(), 'leverage-home-'));
  const env: NodeJS.ProcessEnv = {
    NODE_ENV: 'test',
    NO_COLOR: '1',
    CI: '1',
    HOME: scratchHome,
    USERPROFILE: scratchHome,
  };
  for (const key of PASSED_THROUGH) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  return env;
}

/**
 * A private copy of the repository for one mission. Workers write here and checks
 * run here, so the user's files change only when the user copies them back.
 */
export async function createScratchCopy(root: string): Promise<string> {
  const source = path.resolve(root);
  const scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'leverage-work-'));
  await fs.cp(source, scratch, {
    recursive: true,
    // Keep relative links relative, so that they do not point back into the source.
    verbatimSymlinks: true,
    filter: (entry) => !['.git', 'node_modules'].includes(path.basename(entry)),
  });
  // Dependencies are linked, not copied. Only the top-level node_modules is linked:
  // a repository with nested installs needs the same step for each package.
  const modules = path.join(source, 'node_modules');
  if (await fs.stat(modules).then((s) => s.isDirectory(), () => false)) {
    await fs.symlink(modules, path.join(scratch, 'node_modules'), 'junction');
  }
  return scratch;
}
