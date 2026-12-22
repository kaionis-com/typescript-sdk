/// <reference types="bun" />

import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const fernOpenApiPath = join(packageRoot, 'fern/openapi.json');
const fernOutputPath = join(packageRoot, '.fern-output');
const generatedPath = join(packageRoot, 'src');

async function _pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

async function _findGeneratedSource(root: string): Promise<string> {
  const directSrc = join(root, 'src');
  if (await _pathExists(directSrc)) {
    return directSrc;
  }

  const entries = await readdir(root, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const nestedSrc = join(root, entry.name, 'src');
    if (await _pathExists(nestedSrc)) {
      return nestedSrc;
    }
  }

  throw new Error(`Fern output at ${root} does not contain generated source.`);
}

if (!(await _pathExists(fernOpenApiPath))) {
  throw new Error(
    'fern/openapi.json is missing. Wait for the developers to provide the reviewed OpenAPI file.',
  );
}

const check = Bun.spawnSync(['bun', 'run', 'fern', 'check'], {
  cwd: packageRoot,
  stdout: 'inherit',
  stderr: 'inherit',
});
if (check.exitCode !== 0) {
  process.exit(check.exitCode ?? 1);
}

await rm(fernOutputPath, { recursive: true, force: true });

const generate = Bun.spawnSync(
  ['bun', 'run', 'fern', 'generate', '--target', 'typescript', '--no-prompt'],
  {
    cwd: packageRoot,
    stdout: 'inherit',
    stderr: 'inherit',
  },
);
if (generate.exitCode !== 0) {
  process.exit(generate.exitCode ?? 1);
}

const generatedSource = await _findGeneratedSource(fernOutputPath);
await rm(generatedPath, { recursive: true, force: true });
await mkdir(generatedPath, { recursive: true });
await cp(generatedSource, generatedPath, { recursive: true });
