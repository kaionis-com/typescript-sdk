# Deployment

Current published package: `kaionis@0.0.1`

## What this guide does

1. You start **Generate SDK** on `main` and provide the reviewed OpenAPI document.
2. The workflow writes `fern/openapi.json` when a document is provided, regenerates `src/`, and checks the package.
3. If files changed, the workflow opens or updates the `sdk/regenerate` pull request.
4. You review that pull request, wait for **CI**, and merge it into `main`.
5. If this SDK version should go to npm, you bump the version, create a GitHub release, wait for **Publish npm** to stage the package, then approve the staged package with 2FA.

Do not edit generated `src/` by hand. Do not invent an OpenAPI spec. Do not fetch a live production OpenAPI URL.

## Prerequisites

Complete these before starting.

1. You have write access to `kaionis-com/typescript-sdk`.
2. The repository secret `FERN_TOKEN` is already set under **Settings → Secrets and variables → Actions**. **Generate SDK** and **CI** need this secret to run Fern.
3. You have the reviewed `openapi.json` from the Kaionis developers.
4. **Generate SDK** exists on the default branch `main`. GitHub only shows **Run workflow** for `workflow_dispatch` after that file is on `main`.
5. For the later npm approval step, you are an npm maintainer of `kaionis` and two-factor authentication is enabled on your npm account.
6. The npm trusted publisher for `kaionis` is:
   - Organization or user: `kaionis-com`
   - Repository: `typescript-sdk`
   - Workflow filename: `publish-npm.yml`
   - Environment name: blank
   - **Allow npm publish**: unchecked

## Step 1. Confirm the OpenAPI file

1. Get the reviewed `openapi.json`.
2. Open the file and confirm it is valid JSON.
3. Confirm it is the public Kaionis API export you intend to ship. This repository only consumes that file.

## Step 2. Check whether the OpenAPI file can be pasted into the workflow

GitHub limits the whole `workflow_dispatch` input payload to 65,535 characters.

Check the file size:

```sh
wc -c fern/openapi.json
```

- If the count is **65,535 or less**, continue to Step 3 and paste the file into the workflow input.
- If the count is **greater than 65,535**, do not paste it. Use one of the fallbacks in [If the OpenAPI file is too large to paste](#if-the-openapi-file-is-too-large-to-paste).

## Step 3. Run Generate SDK

1. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/generate.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/generate.yml).
2. Click **Run workflow**.
3. Set **Use workflow from** to `Branch: main`.
4. In **Reviewed OpenAPI JSON document**:
   - Paste the entire reviewed OpenAPI JSON if you have a new file.
   - Leave the field empty only when `main` already contains the intended `fern/openapi.json` and you want to regenerate from that committed file.
5. Click **Run workflow**.
6. Open the new **Generate SDK** run and wait until it finishes.

The same run can also be started from the CLI after `gh auth login`:

```sh
gh workflow run generate.yml --repo kaionis-com/typescript-sdk --ref main -f openapi="$(cat openapi.json)"
```

Leave `-f openapi=...` off only when regenerating from the OpenAPI file already on `main`.

## Step 4. Confirm what the workflow did

Open the finished **Generate SDK** run and check each step.

1. **Write developer-provided OpenAPI document**
   - If you pasted or dispatched a document, the workflow writes it to `fern/openapi.json`.
   - If the input was empty, the workflow leaves the committed `fern/openapi.json` unchanged.
2. **Generate SDK** runs `bun run generate` with `FERN_TOKEN`.
3. The next step runs `bun run check-types && bun run build && bun run pack-check`.
4. **Open or update generated SDK pull request**:
   - If git status is clean, the log says `No generated changes.` and no pull request is opened. Stop here. There is nothing to merge.
   - If `fern/openapi.json` or `src/` changed, the workflow commits those files to branch `sdk/regenerate` and opens or updates a pull request titled **Regenerate TypeScript SDK**.

If the run failed, use [Troubleshooting](#troubleshooting) before retrying.

## Step 5. Review the generated pull request

1. Open [https://github.com/kaionis-com/typescript-sdk/pulls](https://github.com/kaionis-com/typescript-sdk/pulls).
2. Open the pull request from branch `sdk/regenerate` into `main`. The title is **Regenerate TypeScript SDK**.
3. Review the diff:
   - `fern/openapi.json` should match the reviewed developer export.
   - `src/` should contain only generated client changes from that export.
4. Do not edit `src/` by hand. If the generated client is wrong, fix the OpenAPI input and run **Generate SDK** again. A later run updates the same `sdk/regenerate` pull request.
5. Wait for the **CI** check on the pull request to pass.

**CI** installs dependencies, type-checks, builds, runs `pack-check`, then regenerates and fails if the committed files are out of date.

Do not merge while **CI** is failing.

## Step 6. Merge into main

1. Merge the **Regenerate TypeScript SDK** pull request into `main`.
2. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/ci.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/ci.yml).
3. Wait for the **CI** run on `main` to pass.

At this point the repository source is updated. npm still serves the previously published version.

If this change should not ship to npm yet, stop here.

## Step 7. Bump the SDK version

npm will not accept a second publish of an existing version. After `0.0.1`, the next version is `0.0.2` unless you intentionally choose another unused version.

1. Create a branch from the latest `main`.
2. Set the same new version in both files:
   - `version` in `package.json`
   - `sdkVersion` in `fern/sdk-config.yml`
3. Run `bun run generate`. Fern writes `sdkVersion` into generated `src/` files, including `src/version.ts`, the `User-Agent` header, and `X-Fern-SDK-Version`.
4. Commit the version files and the regenerated `src/` files together. Do not edit `src/` by hand.
5. Open a pull request into `main`.
6. Wait for **CI** to pass.
7. Merge the version pull request into `main`.
8. Wait for **CI** on `main` to pass.

Example for `0.0.2`:

```json
"version": "0.0.2"
```

```yaml
sdkVersion: 0.0.2
```

The GitHub release tag in the next step must match this version, with a `v` prefix.

## Step 8. Create the GitHub release

Create the release from `main` after the version bump is merged.

1. Open [https://github.com/kaionis-com/typescript-sdk/releases/new](https://github.com/kaionis-com/typescript-sdk/releases/new).
2. Set **Choose a tag** to a new tag that matches `package.json`, for example `v0.0.2`.
3. Set **Target** to `main`.
4. Set the release title to the same tag, for example `v0.0.2`.
5. Publish the release. Do not save it as a draft. **Publish npm** runs only when a release is published.

CLI equivalent:

```sh
gh release create v0.0.2 --repo kaionis-com/typescript-sdk --target main --title "v0.0.2" --notes "Publish kaionis 0.0.2."
```

Replace `v0.0.2` with the version you bumped.

## Step 9. Watch Publish npm

1. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/publish-npm.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/publish-npm.yml).
2. Open the run started by the release.
3. Confirm these steps succeed:
   - checkout of the release tag
   - tag version matches `package.json` (`v0.0.2` vs `0.0.2`)
   - `bun run check-types && bun run build && bun run pack-check`
   - `npm stage publish --access public`

A successful run stages the package. It does not make the new version public yet.

CLI watch:

```sh
gh run list --repo kaionis-com/typescript-sdk --workflow publish-npm.yml
```

## Step 10. Approve the staged npm package

1. Sign in to npm.
2. Open [https://www.npmjs.com/settings/~/staged-packages](https://www.npmjs.com/settings/~/staged-packages).
3. Find `kaionis` at the version you just staged.
4. Review the staged package.
5. Approve it and complete the 2FA challenge.

CLI equivalent, after `npm login` with a current npm that supports `npm stage`:

```sh
npm stage list kaionis
npm stage view <stage-id>
npm stage approve <stage-id>
```

`npm stage approve` requires 2FA.

## Step 11. Confirm the published package

1. Check the live version:

```sh
npm view kaionis version
```

The command should print the version you just approved.

1. Smoke-test a clean install:

```sh
mkdir /tmp/kaionis-sdk-smoke
cd /tmp/kaionis-sdk-smoke
npm init -y
npm install --save-exact kaionis@0.0.2
```

Replace `0.0.2` with the version you published.

1. Type-check a file that imports the client:

```ts
import { MemoryClient } from 'kaionis';

const client = new MemoryClient({});
void client;
```

If a synthetic Kaionis API key is available, you can also send one `client.feedback.send(...)` call. If no key is available, skip the live API call.

## If the OpenAPI file is too large to paste

Use one of these fallbacks. Both still use **Generate SDK**. Neither requires a local Fern generate.

### Fallback 1. Send the file with repository_dispatch

This needs a GitHub token that can dispatch to the repository.

```sh
gh api repos/kaionis-com/typescript-sdk/dispatches \
  --method POST \
  --input - <<'EOF'
{
  "event_type": "openapi-updated",
  "client_payload": {
    "openapi": REPLACE_WITH_OPENAPI_OBJECT
  }
}
EOF
```

Replace `REPLACE_WITH_OPENAPI_OBJECT` with the reviewed OpenAPI JSON object, not a quoted string. Then continue from [Step 4](#step-4-confirm-what-the-workflow-did).

### Fallback 2. Commit the OpenAPI file to main, then run Generate SDK with an empty input

1. Open a pull request that replaces `fern/openapi.json` with the reviewed file.
2. Do not merge that pull request by itself if `src/` is still generated from the old spec. **CI** will fail the drift check.
3. Prefer Fallback 1 when the file is too large to paste.
4. If the new `fern/openapi.json` is already on `main`, run **Generate SDK** from `main` and leave **Reviewed OpenAPI JSON document** empty.
5. Continue from [Step 4](#step-4-confirm-what-the-workflow-did).

## Troubleshooting

### Generate SDK is missing or has no Run workflow button

`generate.yml` must be on `main`. Merge the workflow file to the default branch, then reload the Actions page.

### Generate SDK fails with a Fern authentication error

`FERN_TOKEN` is missing, empty, or revoked. Set a current Fern organization token as the repository secret `FERN_TOKEN`, then rerun the workflow.

### Generate SDK fails while writing the OpenAPI document

The pasted or dispatched value is not valid JSON. Copy the reviewed file again, paste the entire document, and rerun the workflow.

### Generate SDK succeeds, but no pull request appears

The workflow found no changes in `fern/openapi.json` or `src/`. Confirm you provided the new OpenAPI document, or that `main` already contains it.

### CI fails with generated SDK drift

The committed `src/` does not match the current Fern inputs. **CI** runs `bun run generate` and fails if `git status` is dirty.

If `sdkVersion` in `fern/sdk-config.yml` was bumped, run `bun run generate` on the version branch and commit the regenerated `src/` files. Fern bakes that version into `src/version.ts`, `src/Client.ts`, and `src/http/transport/request-builder.ts`.

If `fern/openapi.json` changed, run **Generate SDK** again from `main` with the reviewed OpenAPI document, then merge the updated `sdk/regenerate` pull request. Do not patch `src/` by hand.

### Publish npm fails because the tag does not match package.json

The release tag must be `v` plus the `package.json` version. Tag `v0.0.2` requires `"version": "0.0.2"`. Create a new release with the matching tag. Do not reuse a version that is already on npm.

### Publish npm fails with ENEEDAUTH or Unable to authenticate

Check all of the following:

- Trusted publisher organization: `kaionis-com`
- Trusted publisher repository: `typescript-sdk`
- Workflow filename: `publish-npm.yml`
- The publish job has `id-token: write`
- The run used a GitHub-hosted runner

Trusted publisher settings cannot be edited. If the repository name is wrong, delete the publisher and create it again.

### Publish npm succeeds, but npm still shows the old version

The new version is staged, not live. Approve it in [Staged Packages](https://www.npmjs.com/settings/~/staged-packages) with 2FA.

### The first trusted-publisher publish must happen within 2 days

A new trusted publisher expires if the first successful stage or publish does not happen within 2 days. If it expired, delete it, create it again, and complete the first staged publish within 2 days.
