---
name: npm SDK publishing
overview: Self-contained agent instructions to create the isolated public sdk-ts repo from zero, generate @kaionis/sdk with Fern, validate it, and publish to npm with OIDC.
todos:
  - id: confirm-isolated-repo-and-tools
    content: Confirm this workspace is the empty sdk-ts repo and that Bun, Node, npm, Fern, and GitHub access exist
    status: pending
  - id: scaffold-standalone-package
    content: Create package.json, TypeScript, Fern config, generate script, and README, then add the developer-provided openapi.json
    status: pending
  - id: generate-build-pack
    content: Generate the client, build, pack, and type-check a clean external consumer
    status: pending
  - id: add-github-workflows
    content: Add CI, generate, and OIDC publish workflows
    status: pending
  - id: owner-npm-oidc
    content: 'Owner: claim @kaionis, publish placeholder 0.0.0, authorize publish-npm.yml'
    status: pending
  - id: first-release
    content: Publish v0.0.1 from a GitHub release and smoke-test the npm install
    status: pending
isProject: false
---

# Agent instruction: create `sdk-ts` from zero

You are working in a **new isolated repository**. You do **not** have access to the Kaionis API monorepo. Do not look for `apps/api`, `packages/api-client`, or any parent workspace. Everything you need is in this plan, plus the `openapi.json` file that Kaionis developers will provide.

This repository is the public TypeScript SDK for Kaionis. It owns Fern config, generated client code, package files, validation, and npm publish.

A later Python SDK will be a different repository. Do not create it here.

## What this product is

Kaionis provides shared long-term memory for people and AI agents. Cloud and on-premises deployments share one public HTTP API.

This SDK is the TypeScript client for that API:

- Package: `@kaionis/sdk`
- Import: `import { MemoryClient } from "@kaionis/sdk"`
- Cloud default URL: `https://api.kaionis.com`
- On-premises: pass `baseUrl`
- Auth: Kaionis API key as `token`, or env `KAIONIS_API_KEY`
- Current public operation: `await client.feedback.send(...)` for `POST /feedback`

## Hard rules

- Work only in this repository.
- Do not assume a monorepo, workspace packages, or `@repo/*` dependencies.
- Do not use Fern `delivery: github`. Generate to local files in this repo.
- Generate from `fern/openapi.json`. Kaionis developers provide that OpenAPI file. Do not invent the spec, and do not fetch a live production OpenAPI URL.
- Use Fern cloud generation with `fern login` or `FERN_TOKEN`. Do not use `--guest`. Do not use `--local` unless Docker generation is proven here.
- Keep this repo's `package.json`, TypeScript, and pack inspection. Do not adopt Fern's generated package-manager files.
- Do not edit generated `src/` by hand.
- Do not add `NPM_TOKEN`. Use npm OIDC trusted publishing.
- Do not publish on merge to `main`. Publish only from a GitHub release.
- Do not publish `v1.0.0`. First real version is `0.0.1`.
- Do not add automated test files unless the user asks.
- Keep credentials, tokens, and `fern/.guest-session` out of git, logs, README, and examples.
- If a required owner secret or account is missing, stop and report the gate. Do not invent credentials.

## Tech stack

Use these exact tools and versions unless a command below says otherwise.

Runtime and package manager:

- Bun `1.4.5` for install and scripts
- Node `>=24` in CI. npm trusted publishing also needs Node `>=22.14` and npm `>=11.5.1`
- Package is ESM: `"type": "module"`

SDK generation:

- Fern CLI `fern-api@5.257.0`
- Fern organization: `kaionis`
- TypeScript generator: `4.28.0`
- Config format: `fern/sdk-config.yml` with `schemaVersion: sdk-config/v1`
- Cloud generation is the default `fern generate`. It needs network access and a logged-in Fern account or `FERN_TOKEN`

Language and build:

- TypeScript `5.9.3`
- Compile `src/` to `dist/` with declarations
- `@types/bun` for generate/pack scripts
- `@types/node` `^20`

Lint:

- ESLint `^10`
- Standalone config. No shared monorepo ESLint package exists here

CI and publish:

- GitHub Actions on `ubuntu-latest`
- GitHub release tag `v0.0.1` publishes npm `0.0.1`
- npm registry: `https://registry.npmjs.org`
- Auth: GitHub OIDC trusted publishing

GitHub:

- Repo: `kaionis-com/sdk-ts`
- Visibility: public
- Default branch: `main`

## Owner inputs you may need

Stop and ask if these are missing when you reach the matching step:

- Empty public GitHub repo `kaionis-com/sdk-ts`, or permission to create it
- The reviewed `openapi.json` file from the Kaionis developers. This is the SDK generation input. Save it as `fern/openapi.json`
- `fern login` completed, or `FERN_TOKEN`
- npm login and ownership of the `@kaionis` org
- License choice. If none is given, use `"license": "UNLICENSED"` and do not add a `LICENSE` file
- Approval to create GitHub release `v0.0.1`

The developers own the OpenAPI contract. This SDK repo only consumes the file they provide. When the API changes, they provide an updated `openapi.json`, and this repo regenerates from that file.

## Target tree

```text
sdk-ts/
  AGENTS.md
  README.md
  package.json
  tsconfig.json
  tsconfig.build.json
  tsconfig.scripts.json
  eslint.config.js
  .gitignore
  bun.lock
  .github/workflows/ci.yml
  .github/workflows/generate.yml
  .github/workflows/publish-npm.yml
  fern/fern.config.json
  fern/sdk-config.yml
  fern/openapi.json
  fern/.gitignore
  scripts/generate.ts
  scripts/pack-check.ts
  src/                    # generated by Fern, committed
  dist/                   # build output, not committed
```

## Public client contract

After generation, this must be true:

```ts
import { MemoryClient } from '@kaionis/sdk';

const cloud = new MemoryClient({});
const withKey = new MemoryClient({ token: process.env.KAIONIS_API_KEY });
const onPrem = new MemoryClient({
  token: installationKey,
  baseUrl: installationUrl,
});

await cloud.feedback.send({
  type: 'bug',
  title: 'Example',
  description: 'Example description',
});
```

Behavior:

- `token` overrides `KAIONIS_API_KEY`
- If a request needs a credential and neither is present, fail locally
- If `baseUrl` is omitted, use `https://api.kaionis.com`
- The generated client currently does **not** read `KAIONIS_API_BASE_URL`, even though OpenAPI declares `x-fern-base-url-env`. Document that callers pass `baseUrl` for on-premises
- README examples must use fake keys only

---

## Step 0. Confirm the isolated workspace and tools

Confirm you are in the `sdk-ts` repo root, not inside another project.

```sh
pwd
git remote -v
bun --version
node --version
npm --version
git --version
```

If the GitHub repo does not exist yet and you have `gh` access:

```sh
gh repo create kaionis-com/sdk-ts --public --description "TypeScript SDK for the Kaionis Memory Layer API" --disable-wiki
```

Install Fern locally as a dev dependency in Step 2. Do not require a global Fern install.

Success: this directory is `sdk-ts`, and Bun plus Node are available.

---

## Step 1. Create ignore files and Fern config

Create `.gitignore`:

```text
node_modules/
dist/
.fern-output/
*.tgz
.env
.env.*
.DS_Store
fern/.guest-session
```

Create `fern/.gitignore`:

```text
.guest-session
```

Create `fern/fern.config.json`:

```json
{
  "organization": "kaionis",
  "version": "5.257.0"
}
```

Create `fern/sdk-config.yml`:

```yaml
schemaVersion: sdk-config/v1
sdkName: Kaionis
sdkVersion: 0.0.1

source:
  specs:
    - id: kaionis
      type: openapi
      path: ./openapi.json

api:
  auth:
    schemes:
      - id: Bearer
        type: bearer
        environmentVariable: KAIONIS_API_KEY

client:
  retry:
    maxAttempts: 3
  timeoutMs: 60000

package:
  description: TypeScript SDK for the Kaionis Memory Layer API.

targets:
  - language: typescript
    generatorVersion: 4.28.0
    package:
      packageName: '@kaionis/sdk'
    generation:
      naming:
        clientName: MemoryClient
      namespaceExportName: MemoryClient
    output:
      delivery: files
      path: ../.fern-output
```

Kaionis developers provide the reviewed `openapi.json`. Copy that file to `fern/openapi.json`. Do not write a spec from memory, and do not download one from the live API.

If the developers have not provided the file yet, stop and ask for it.

The snapshot below is the current reviewed export as of this plan. Use it only when the developers provide this same file, or when they say to use this snapshot for the first generation:

```json
{
  "openapi": "3.1.0",
  "info": {
    "title": "Kaionis API",
    "version": "0.0.1",
    "description": "Shared long-term memory for people and AI agents. Cloud and on-premises deployments share this API."
  },
  "tags": [
    {
      "name": "Feedback",
      "description": "Report bugs, request features, and flag documentation issues"
    }
  ],
  "servers": [
    {
      "url": "https://api.kaionis.com"
    }
  ],
  "x-fern-base-url-env": "KAIONIS_API_BASE_URL",
  "components": {
    "securitySchemes": {
      "Bearer": {
        "type": "http",
        "scheme": "bearer",
        "description": "Kaionis API key"
      }
    },
    "schemas": {
      "SendFeedbackResponse": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string",
            "description": "Feedback reference",
            "example": "fb_a1b2c3d4e5f60718"
          },
          "remaining": {
            "type": "number",
            "description": "Submissions left for this organization until 00:00 UTC",
            "example": 19
          }
        },
        "required": ["id", "remaining"],
        "description": "Accepted feedback submission",
        "example": {
          "id": "fb_a1b2c3d4e5f60718",
          "remaining": 19
        }
      },
      "InvalidRequestResponse": {
        "oneOf": [
          { "$ref": "#/components/schemas/ValidationErrorResponse" },
          { "$ref": "#/components/schemas/ErrorResponse" }
        ],
        "description": "Validation issues or a service error for an invalid request"
      },
      "ValidationErrorResponse": {
        "type": "object",
        "properties": {
          "success": { "type": "boolean", "enum": [false] },
          "error": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "message": {
                  "type": "string",
                  "description": "Validation issue message",
                  "example": "Invalid input: expected string, received undefined"
                },
                "path": {
                  "type": "array",
                  "items": {
                    "oneOf": [{ "type": "string" }, { "type": "number" }]
                  },
                  "description": "Path to the invalid field",
                  "example": ["title"]
                }
              },
              "required": ["message"]
            },
            "description": "Validation issues"
          },
          "data": {
            "description": "The input that failed validation"
          }
        },
        "required": ["success", "error"],
        "description": "Body returned when request input fails schema validation"
      },
      "ErrorResponse": {
        "type": "object",
        "properties": {
          "error": {
            "type": "string",
            "description": "Error message",
            "example": "Unauthorized"
          },
          "details": {
            "type": "string",
            "description": "Additional error details",
            "example": "The API key is missing a team scope"
          }
        },
        "required": ["error"],
        "description": "Service or authorization error"
      },
      "SendFeedbackRequest": {
        "type": "object",
        "properties": {
          "type": { "$ref": "#/components/schemas/FeedbackType" },
          "title": {
            "type": "string",
            "minLength": 1,
            "maxLength": 120,
            "description": "One-line summary"
          },
          "description": {
            "type": "string",
            "minLength": 1,
            "maxLength": 5000,
            "description": "What happened, with enough detail for an engineer to act on it"
          },
          "endpoint": {
            "type": "string",
            "maxLength": 200,
            "description": "API operation the feedback is about"
          },
          "requestId": {
            "type": "string",
            "maxLength": 200,
            "description": "Request ID of a failing call, if there is one"
          },
          "expected": {
            "type": "string",
            "maxLength": 2000,
            "description": "What you expected to happen"
          },
          "actual": {
            "type": "string",
            "maxLength": 2000,
            "description": "What actually happened"
          },
          "client": {
            "type": "string",
            "maxLength": 200,
            "description": "Agent, tool or SDK sending the feedback"
          },
          "contactEmail": {
            "type": "string",
            "maxLength": 320,
            "format": "email",
            "description": "Where to reach you about this feedback"
          }
        },
        "required": ["type", "title", "description"],
        "description": "Bug report, feature request or documentation issue"
      },
      "FeedbackType": {
        "type": "string",
        "enum": ["bug", "feature_request", "docs", "other"],
        "description": "Kind of feedback",
        "example": "bug"
      }
    },
    "parameters": {}
  },
  "paths": {
    "/feedback": {
      "post": {
        "operationId": "sendFeedback",
        "summary": "Send feedback",
        "description": "Report a bug, request a feature or flag a documentation problem. Requires a Kaionis API key. Each organization may submit 20 times per UTC day.",
        "tags": ["Feedback"],
        "x-fern-sdk-group-name": "feedback",
        "x-fern-sdk-method-name": "send",
        "security": [{ "Bearer": [] }],
        "requestBody": {
          "description": "Feedback payload",
          "required": true,
          "content": {
            "application/json": {
              "schema": { "$ref": "#/components/schemas/SendFeedbackRequest" }
            }
          }
        },
        "responses": {
          "202": {
            "description": "Feedback received",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/SendFeedbackResponse"
                }
              }
            }
          },
          "400": {
            "description": "Invalid request body",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/InvalidRequestResponse"
                }
              }
            }
          },
          "401": {
            "description": "Missing or invalid API key",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/ErrorResponse" }
              }
            }
          },
          "403": {
            "description": "The API key cannot be used for this organization",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/ErrorResponse" }
              }
            }
          },
          "415": {
            "description": "Content-Type is missing or is not application/json",
            "content": {
              "text/plain": {
                "schema": {
                  "type": "string",
                  "example": "Unsupported Media Type"
                }
              }
            }
          },
          "429": {
            "description": "Daily limit reached, or the API key is rate limited. When the daily quota is exhausted, the Retry-After header gives the seconds until it resets.",
            "headers": {
              "Retry-After": {
                "description": "Seconds until the daily quota resets at 00:00 UTC",
                "schema": { "type": "integer", "example": 3600 }
              }
            },
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/ErrorResponse" }
              }
            }
          },
          "503": {
            "description": "Feedback is not available on this deployment",
            "content": {
              "application/json": {
                "schema": { "$ref": "#/components/schemas/ErrorResponse" }
              }
            }
          }
        }
      }
    }
  },
  "webhooks": {}
}
```

When the developers provide a newer `openapi.json`, replace `fern/openapi.json` with that file and regenerate. Do not invent endpoints.

Success: `fern/openapi.json` is the developer-provided file, and `fern check` can see one OpenAPI source and one TypeScript target.

---

## Step 2. Create the standalone package files

Create `package.json`:

```json
{
  "name": "@kaionis/sdk",
  "version": "0.0.1",
  "description": "TypeScript SDK for the Kaionis Memory Layer API.",
  "type": "module",
  "license": "UNLICENSED",
  "repository": {
    "type": "git",
    "url": "git+https://github.com/kaionis-com/sdk-ts.git"
  },
  "publishConfig": {
    "access": "public"
  },
  "scripts": {
    "generate": "bun scripts/generate.ts",
    "build": "tsc -p tsconfig.build.json",
    "check-types": "tsc --noEmit && tsc --noEmit -p tsconfig.scripts.json",
    "pack-check": "bun scripts/pack-check.ts",
    "lint": "eslint",
    "fern": "fern"
  },
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    }
  },
  "files": ["dist"],
  "engines": {
    "node": ">=20"
  },
  "devDependencies": {
    "@types/bun": "1.4.5",
    "@types/node": "^20",
    "eslint": "^10",
    "fern-api": "5.257.0",
    "typescript": "5.9.3"
  }
}
```

Keep `"private": true` until the owner is ready for the placeholder/publish steps. Remove it before `npm publish`.

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "declaration": true,
    "declarationMap": true,
    "esModuleInterop": true,
    "incremental": false,
    "isolatedModules": true,
    "lib": ["es2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "noEmit": true,
    "noUncheckedIndexedAccess": false,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "strict": true,
    "target": "ES2022"
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "fern"]
}
```

`noUncheckedIndexedAccess` stays `false` because the generated client needs it.

Create `tsconfig.build.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true,
    "declarationMap": true
  },
  "exclude": ["node_modules", "dist", "fern"]
}
```

Create `tsconfig.scripts.json`:

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "types": ["bun"]
  },
  "include": ["scripts"],
  "exclude": ["node_modules", "dist", "fern"]
}
```

Create `eslint.config.js`:

```js
import js from '@eslint/js';

export default [
  js.configs.recommended,
  {
    ignores: ['src/**', 'fern/**', '.fern-output/**', 'dist/**'],
  },
];
```

If ESLint 10 needs extra parser packages for this config, add only the packages required to lint `scripts/` and config files. Do not lint generated `src/`.

Create `scripts/generate.ts`:

```ts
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
```

Create `scripts/pack-check.ts` that:

1. Runs `bun run build`
2. Runs `npm pack --dry-run`
3. Fails if the tarball listing includes `fern/`, `.env`, `src/`, or monorepo paths
4. Runs `npm pack`
5. Creates a temp project outside this repo
6. Installs the tarball
7. Type-checks a file that imports `MemoryClient` from `@kaionis/sdk`

Create `README.md` with:

- `npm install @kaionis/sdk`
- `MemoryClient` examples for Cloud and on-premises
- `client.feedback.send(...)`
- note that on-premises must pass `baseUrl`
- development commands: `bun install`, `bun run generate`, `bun run build`, `bun run pack-check`
- generation input: Kaionis developers provide `openapi.json`; copy it to `fern/openapi.json` and regenerate

Create `AGENTS.md`:

- This repo is the public TypeScript SDK
- Generate from the developer-provided `fern/openapi.json`
- Do not edit `src/` by hand
- Keep `package.json` owned by this repo
- Publish only from the GitHub release workflow

Then:

```sh
bun install
```

If Fern is not logged in, stop and ask the owner to run `fern login`, or set `FERN_TOKEN`. First `fern generate` is interactive and cannot be completed by the agent alone.

Success: `bun.lock` exists, and local `fern` runs through `bun run fern`.

---

## Step 3. Generate, build, and validate locally

```sh
bun run generate
bun run build
bun run check-types
bun run pack-check
```

After generate, verify:

- `src/index.ts` exports `MemoryClient`
- `src/http/environment.ts` default URL is `https://api.kaionis.com`
- `client.feedback.send` exists
- `dist/index.js` and `dist/index.d.ts` exist
- the packed tarball contains `dist/` and `package.json` only, plus npm metadata

If generate fails because Fern is not authenticated, stop at that gate.

Success: a clean external project can import `MemoryClient` from the packed tarball.

---

## Step 4. Commit the first snapshot

```sh
git add .
git status
git diff --check
git commit -m "$(cat <<'EOF'
Initial TypeScript SDK package generated from the Kaionis OpenAPI export.

EOF
)"
git push -u origin main
```

Commit generated `src/`. Do not commit `dist/`, `.fern-output/`, or `.guest-session`.

Success: GitHub `kaionis-com/sdk-ts` shows `fern/`, `src/`, `package.json`, and `README.md`.

---

## Step 5. Add GitHub Actions

Use GitHub-hosted `ubuntu-latest`. Self-hosted runners cannot do npm OIDC.

Add repo secret `FERN_TOKEN` after the owner creates it with `fern token`.

### `.github/workflows/ci.yml`

On pull request and push to `main`:

1. Check out
2. Set up Bun `1.4.5` and Node 24
3. `bun install --frozen-lockfile`
4. `bun run check-types`
5. `bun run build`
6. `bun run pack-check`
7. Drift check: `bun run generate`, then fail if `git status --porcelain` is not empty

The drift check needs `FERN_TOKEN`.

### `.github/workflows/generate.yml`

On `repository_dispatch` type `openapi-updated` and `workflow_dispatch`:

1. Check out
2. If the developers provide a reviewed OpenAPI document in the dispatch payload, write it to `fern/openapi.json`
3. `bun run generate`
4. `bun run check-types && bun run build && bun run pack-check`
5. Open or update one PR with the generated diff
6. Do not publish

If nothing changed, do not open a PR.

Kaionis developers provide `openapi.json`. Later API updates arrive as a new developer-provided OpenAPI file, either committed to this repo or sent in the `openapi-updated` dispatch. This repo does not fetch the API itself.

### `.github/workflows/publish-npm.yml`

```yaml
on:
  release:
    types: [published]

permissions:
  contents: read
  id-token: write
```

Steps:

1. Check out the release tag
2. Set up Node 24
3. `npm install -g npm@latest`
4. Set up Bun
5. `bun install --frozen-lockfile`
6. Fail if the git tag version does not match `package.json` (`v0.0.1` vs `0.0.1`)
7. `bun run check-types && bun run build && bun run pack-check`
8. `npm publish --access public`

No `NPM_TOKEN`. No `npm config set` auth token.

Success: the three workflows exist on `main`, and publish uses OIDC only.

---

## Step 6. Owner npm placeholder and OIDC

These steps need the owner's npm account. Prepare the commands, then stop.

1. Create or claim the `@kaionis` npm org
2. `npm login`
3. Publish placeholder `0.0.0`:

```sh
PACKAGE_NAME="@kaionis/sdk"
ACCESS="public"
dir="$(mktemp -d)"
echo "{ \"name\": \"$PACKAGE_NAME\", \"version\": \"0.0.0\" }" > "$dir/package.json"
npm publish "$dir" --access "$ACCESS"
```

1. On npmjs.com open `@kaionis/sdk` -> Settings -> Trusted Publisher -> GitHub Actions:
   - Organization or user: `kaionis-com`
   - Repository: `sdk-ts`
   - Workflow filename: `publish-npm.yml`
   - Environment name: blank
   - Allowed actions: allow `npm publish`
2. After the first successful OIDC publish, require 2FA and disallow tokens

Notes:

- OIDC cannot create a package that does not exist. Publish the placeholder first
- Placeholder `0.0.0` is below first real version `0.0.1`
- Trusted publisher configs created after 3 Sep 2026 default to `npm stage publish`. Allow `npm publish` for this release flow
- Complete the first OIDC publish within 2 days or the trusted-publisher config expires
- Provenance needs this public repo and a public package

Success: `@kaionis/sdk@0.0.0` exists, and the trusted publisher is `kaionis-com/sdk-ts` + `publish-npm.yml`.

---

## Step 7. First real publish

Only after Steps 3-6 succeed.

1. Confirm `main` is version `0.0.1`
2. Confirm `package.json` `repository.url` is `git+https://github.com/kaionis-com/sdk-ts.git`
3. Confirm `pack-check` still passes
4. Owner creates GitHub release `v0.0.1`
5. Watch `publish-npm.yml`
6. Confirm npm shows `@kaionis/sdk@0.0.1`
7. In a clean project:

```sh
npm install --save-exact @kaionis/sdk@0.0.1
```

1. Type-check `import { MemoryClient } from "@kaionis/sdk"`
2. If the owner provides a synthetic API key, send one `feedback.send` smoke call. If no key is available, record that the live call was not run

If publish fails with `ENEEDAUTH` or `Unable to authenticate`, check workflow filename, repo name, `id-token: write`, npm version, and GitHub-hosted runners.

Success: npm serves `@kaionis/sdk@0.0.1`, and a clean project can import `MemoryClient`.

---

## Step 8. Finish report

Report:

- Repo URL
- npm URL
- Published version, or the gate that blocked publish
- Checks run: generate, build, check-types, pack-check, external import
- Workflows added
- Secrets still needed
- Whether a live API smoke call ran

## Out of scope for this repo agent

- Editing the Kaionis API monorepo
- Wiring Platform or MCP
- Creating a Python SDK repo
- Publishing `v1.0.0`
- `NPM_TOKEN`
- Live production OpenAPI fetch
- Publish on merge to `main`
- Hand patches to generated files
- Automated test files unless the user asks
