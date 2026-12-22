# AGENTS.md

This repository is the public TypeScript SDK for the Kaionis Memory Layer API.

- Generate from the developer-provided `fern/openapi.json`. Do not invent the spec, and do not fetch a live production OpenAPI URL.
- Do not edit generated `src/` by hand.
- Keep `package.json`, TypeScript, and pack inspection owned by this repo. Do not adopt Fern's generated package-manager files.
- Publish only from the GitHub release workflow. The workflow stages the package with `npm stage publish`; a maintainer approves the staged version on npm with 2FA.
- Every time code changes in this repository, check whether `DEPLOYMENT.md` needs an update so the deployment steps still match the current workflows, package, and release process.
