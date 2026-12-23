/// <reference types="bun" />

import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const forbiddenPathFragments = [
  'fern/',
  '.env',
  'src/',
  'apps/api',
  'packages/api-client',
  '@repo/',
];

function run(
  command: string[],
  options: { cwd?: string; stdout?: 'pipe' | 'inherit' } = {},
): { exitCode: number; stdout: string; stderr: string } {
  const result = Bun.spawnSync(command, {
    cwd: options.cwd ?? packageRoot,
    stdout: options.stdout ?? 'pipe',
    stderr: 'pipe',
  });
  return {
    exitCode: result.exitCode ?? 1,
    stdout: result.stdout?.toString() ?? '',
    stderr: result.stderr?.toString() ?? '',
  };
}

function fail(message: string, details?: string): never {
  if (details) {
    console.error(details);
  }
  throw new Error(message);
}

const build = run(['bun', 'run', 'build'], { stdout: 'inherit' });
if (build.exitCode !== 0) {
  fail('bun run build failed', build.stderr);
}

const dryRun = run(['npm', 'pack', '--dry-run']);
if (dryRun.exitCode !== 0) {
  fail('npm pack --dry-run failed', `${dryRun.stdout}\n${dryRun.stderr}`);
}

const dryRunListing = `${dryRun.stdout}\n${dryRun.stderr}`;
for (const fragment of forbiddenPathFragments) {
  if (dryRunListing.includes(fragment)) {
    fail(`Packed tarball listing includes forbidden path: ${fragment}`, dryRunListing);
  }
}
if (!dryRunListing.includes('LICENSE.md')) {
  fail('Packed tarball listing does not include LICENSE.md', dryRunListing);
}

const pack = run(['npm', 'pack']);
if (pack.exitCode !== 0) {
  fail('npm pack failed', `${pack.stdout}\n${pack.stderr}`);
}

const tarballName = pack.stdout
  .split('\n')
  .map((line) => line.trim())
  .find((line) => line.endsWith('.tgz'));
if (!tarballName) {
  fail('npm pack did not produce a tarball name', pack.stdout);
}

const tarballPath = join(packageRoot, tarballName);
const tempProject = await mkdtemp(join(tmpdir(), 'kaionis-sdk-pack-check-'));

try {
  await writeFile(
    join(tempProject, 'package.json'),
    JSON.stringify(
      {
        name: 'kaionis-sdk-pack-check',
        private: true,
        type: 'module',
      },
      null,
      2,
    ),
  );

  const install = run(['npm', 'install', tarballPath, '@types/node@20'], { cwd: tempProject });
  if (install.exitCode !== 0) {
    fail('Failed to install packed tarball in a clean project', `${install.stdout}\n${install.stderr}`);
  }

  await writeFile(
    join(tempProject, 'consumer.ts'),
    `import { MemoryClient } from 'kaionis';

const cloud = new MemoryClient({});
const withKey = new MemoryClient({ token: process.env.KAIONIS_API_KEY });
const onPrem = new MemoryClient({
  token: 'example-installation-key',
  baseUrl: 'https://memory.example.internal',
});

void cloud;
void withKey;
void onPrem;

await cloud.feedback.send({
  type: 'bug',
  title: 'Example',
  description: 'Example description',
});
`,
  );

  await writeFile(
    join(tempProject, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'Bundler',
          strict: true,
          noEmit: true,
          skipLibCheck: true,
          types: ['node'],
        },
        include: ['consumer.ts'],
      },
      null,
      2,
    ),
  );

  const typecheck = run(
    ['bunx', 'tsc', '--noEmit', '-p', join(tempProject, 'tsconfig.json')],
    { cwd: packageRoot },
  );
  if (typecheck.exitCode !== 0) {
    fail(
      'External consumer failed to type-check MemoryClient from the packed tarball',
      `${typecheck.stdout}\n${typecheck.stderr}`,
    );
  }
} finally {
  await rm(tempProject, { recursive: true, force: true });
  await rm(tarballPath, { force: true });
}

console.log('pack-check passed');
