# Deployment

Current published package: `kaionis@0.0.2`

## What this guide does

1. You create a version branch from the latest `main`, bump the SDK version, and commit the reviewed OpenAPI document to `fern/openapi.json`.
2. You start **Generate SDK** on that version branch.
3. The workflow regenerates `src/` from the committed `fern/openapi.json`, checks the package, and opens or updates one pull request from the version branch into `main`.
4. You review that pull request, wait for **CI**, and merge it into `main`.
5. After the pull request is merged, check out local `main` and pull.
6. If this SDK version should go to npm, you create a GitHub release, wait for **Publish npm** to stage the package, then approve the staged package with 2FA.

Merging the pull request updates the repository. It does not publish to npm by itself.

Do not edit generated `src/` by hand. Do not invent an OpenAPI spec. Do not fetch a live production OpenAPI URL.

## Prerequisites

Complete these before starting.

1. You have write access to `kaionis-com/typescript-sdk`.
2. The repository secret `FERN_TOKEN` is already set under **Settings → Secrets and variables → Actions**. **Generate SDK** and **CI** need this secret to run Fern.
3. You have the reviewed `openapi.json` from the Kaionis developers.
4. You can run `gh` after `gh auth login`.
5. **Generate SDK** exists on the default branch `main`. GitHub only shows **Run workflow** for `workflow_dispatch` after that file is on `main`.
6. For the later npm approval step, you are an npm maintainer of `kaionis` and two-factor authentication is enabled on your npm account.
7. The npm trusted publisher for `kaionis` is:
   - Organization or user: `kaionis-com`
   - Repository: `typescript-sdk`
   - Workflow filename: `publish-npm.yml`
   - Environment name: blank
   - **Allow npm publish**: unchecked

## Step 1. Confirm the OpenAPI file

1. Get the reviewed `openapi.json`.
2. Open the file and confirm it is valid JSON.
3. Confirm it is the public Kaionis API export you intend to ship. This repository only consumes that file.
4. Paste the `openapi.json` file into the `/fern` folder.

The committed path is `fern/openapi.json`. **Generate SDK** reads that file from the version branch.

## Step 2. Create the version branch and bump the version

npm will not accept a second publish of an existing version. After `0.0.2`, the next version is `0.0.3` unless you intentionally choose another unused version.

Fern writes `sdkVersion` into generated `src/` files, including `src/version.ts`, the `User-Agent` header, and `X-Fern-SDK-Version`. Bump the version on the branch before you run **Generate SDK**.

1. Check out the latest `main` and pull.
2. Create a version branch from that `main`. Name it after the version, for example `v0.0.3`.
3. Set the same new version in both files:
   - `version` in `package.json`
   - `sdkVersion` in `fern/sdk-config.yml`
4. Confirm `fern/openapi.json` is the reviewed file from Step 1.
5. Commit the version files and `fern/openapi.json`.
6. Push the version branch to GitHub.

Example for `0.0.3`:

```sh
git checkout main
git pull
git checkout -b v0.0.3
```

```json
"version": "0.0.3"
```

```yaml
sdkVersion: 0.0.3
```

```sh
git add package.json fern/sdk-config.yml fern/openapi.json
git commit -m "Bump SDK version to 0.0.3."
git push -u origin v0.0.3
```

The GitHub release tag later in this guide must match this version, with a `v` prefix.

## Step 3. Run Generate SDK

Run the workflow from the version branch after `fern/openapi.json` and the version bump are pushed.

Start the run from the CLI after `gh auth login`:

```sh
gh workflow run generate.yml --repo kaionis-com/typescript-sdk --ref v0.0.3
```

Replace `v0.0.3` with the version branch you pushed.

Then list the new run and wait until it finishes:

```sh
gh run list --repo kaionis-com/typescript-sdk --workflow generate.yml --limit 1
```

If the CLI is unavailable, start the same run from GitHub Actions:

1. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/generate.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/generate.yml).
2. Click **Run workflow**.
3. Set **Use workflow from** to the version branch, for example `Branch: v0.0.3`.
4. Click **Run workflow**.
5. Open the new **Generate SDK** run and wait until it finishes.

## Step 4. Confirm what the workflow did

Open the finished **Generate SDK** run and check each step.

1. **Require a version branch**
   - The workflow fails if it was started from `main`.
2. **Generate SDK** runs `bun run generate` with `FERN_TOKEN` from the committed `fern/openapi.json`.
3. The next step runs `bun run check-types && bun run build && bun run pack-check`.
4. **Commit generated SDK and open or update the version pull request**:
   - If git status is clean, the log says `No generated changes.` and the workflow does not open a pull request. If the version bump still needs to merge, open the pull request from the version branch yourself.
   - If `src/` changed, the workflow commits those files to the version branch and opens or updates a pull request into `main`. The title is **Release kaionis** plus the version, for example **Release kaionis 0.0.3**.

If the run failed, use [Troubleshooting](#troubleshooting) before retrying.

## Step 5. Review the version pull request

1. Open [https://github.com/kaionis-com/typescript-sdk/pulls](https://github.com/kaionis-com/typescript-sdk/pulls).
2. Open the pull request from the version branch into `main`. For `0.0.3`, the branch is `v0.0.3` and the title is **Release kaionis 0.0.3**.
3. Review the diff:
   - `package.json` and `fern/sdk-config.yml` should contain the new version.
   - `fern/openapi.json` should match the reviewed developer export.
   - `src/` should contain the generated client for that export and version.
4. Do not edit `src/` by hand. If the generated client is wrong, replace `fern/openapi.json` on the version branch, push, and run **Generate SDK** again from the same branch. A later run updates the same pull request.
5. Wait for the **CI** check on the pull request to pass.

**CI** installs dependencies, type-checks, builds, runs `pack-check`, then regenerates and fails if the committed files are out of date.

Do not merge while **CI** is failing.

## Step 6. Merge into main

1. Merge the version pull request into `main`.
2. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/ci.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/ci.yml).
3. Wait for the **CI** run on `main` to pass.

At this point the repository source is updated. npm still serves the previously published version.

## Step 7. Check out local main

After the pull request is merged, switch your local clone back to `main` and pull. The next version branch should be created from that updated `main`.

```sh
git checkout main
git pull
```

If this change should not ship to npm yet, stop here.

## Step 8. Create the GitHub release

Create the release from `main` after the version pull request is merged.

1. Open [https://github.com/kaionis-com/typescript-sdk/releases/new](https://github.com/kaionis-com/typescript-sdk/releases/new).
2. Set **Choose a tag** to a new tag that matches `package.json`, for example `v0.0.3`.
3. Set **Target** to `main`.
4. Set the release title to the same tag, for example `v0.0.3`.
5. Publish the release. Do not save it as a draft. **Publish npm** runs only when a release is published.

CLI equivalent:

```sh
gh release create v0.0.3 --repo kaionis-com/typescript-sdk --target main --title "v0.0.3" --notes "Publish kaionis 0.0.3."
```

Replace `v0.0.3` with the version you bumped.

## Step 9. Watch Publish npm

1. Open [https://github.com/kaionis-com/typescript-sdk/actions/workflows/publish-npm.yml](https://github.com/kaionis-com/typescript-sdk/actions/workflows/publish-npm.yml).
2. Open the run started by the release.
3. Confirm these steps succeed:
   - checkout of the release tag
   - tag version matches `package.json` (`v0.0.3` vs `0.0.3`)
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
npm install --save-exact kaionis@0.0.3
```

Replace `0.0.3` with the version you published.

1. Type-check a file that imports the client:

```ts
import { MemoryClient } from 'kaionis';

const client = new MemoryClient({});
void client;
```

If a synthetic Kaionis API key is available, you can also send one `client.feedback.send(...)` call. If no key is available, skip the live API call.

## Troubleshooting

### Generate SDK is missing or the CLI cannot start it

`generate.yml` must be on `main`. Merge the workflow file to the default branch, then retry.

The version branch must also be pushed to GitHub before `--ref` can select it. If you use the Actions page, the branch must appear in **Use workflow from**.

### Generate SDK fails because it was started from main

**Generate SDK** must run from the version branch. Create and push that branch, then start the workflow again with `--ref` set to the version branch.

### Generate SDK fails with a Fern authentication error

`FERN_TOKEN` is missing, empty, or revoked. Set a current Fern organization token as the repository secret `FERN_TOKEN`, then rerun the workflow.

### Generate SDK fails because fern/openapi.json is missing or invalid

The version branch does not contain a valid reviewed `fern/openapi.json`. Copy the reviewed file into `fern/`, commit, push, and rerun the workflow.

### Generate SDK succeeds, but no pull request appears

The workflow found no changes in `src/`. Confirm the version branch contains the new `fern/openapi.json`, or that `src/` was already generated from that file and version.

If the version bump is still only on the version branch, open the pull request from that branch into `main` yourself.

### CI fails with generated SDK drift

The committed `src/` does not match the current Fern inputs. **CI** runs `bun run generate` and fails if `git status` is dirty.

Confirm the version branch has the new `sdkVersion` and the reviewed `fern/openapi.json`, then run **Generate SDK** again from that branch. Fern bakes that version into `src/version.ts`, `src/Client.ts`, and `src/http/transport/request-builder.ts`.

If `fern/openapi.json` changed, push the updated file and run **Generate SDK** again from the same version branch, then merge the updated pull request. Do not patch `src/` by hand.

### Publish npm fails because the tag does not match package.json

The release tag must be `v` plus the `package.json` version. Tag `v0.0.3` requires `"version": "0.0.3"`. Create a new release with the matching tag. Do not reuse a version that is already on npm.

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
