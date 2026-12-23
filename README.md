# kaionis

TypeScript SDK for the Kaionis Memory Layer API.

## Install

```sh
npm install kaionis
```

## Cloud

```ts
import { MemoryClient } from 'kaionis';

const client = new MemoryClient({
  token: process.env.KAIONIS_API_KEY,
});

await client.feedback.send({
  type: 'bug',
  title: 'Example',
  description: 'Example description',
});
```

`token` overrides `KAIONIS_API_KEY`. If a request needs a credential and neither is present, the client fails locally. If `baseUrl` is omitted, the client uses `https://api.kaionis.com`.

Use a fake key in examples, such as `kai_test_example_key`.

## On-premises

Pass `baseUrl` for an on-premises deployment. The generated client does not read `KAIONIS_API_BASE_URL`.

```ts
import { MemoryClient } from 'kaionis';

const client = new MemoryClient({
  token: 'kai_test_example_key',
  baseUrl: 'https://memory.example.internal',
});

await client.feedback.send({
  type: 'feature_request',
  title: 'Example',
  description: 'Example description',
});
```

## Development

```sh
bun install
bun run generate
bun run build
bun run pack-check
```

Kaionis developers provide the reviewed `openapi.json`. Copy that file to `fern/openapi.json` and regenerate. Do not invent the spec, and do not fetch a live production OpenAPI URL.

To regenerate from GitHub Actions and publish a new npm version, follow [DEPLOYMENT.md](DEPLOYMENT.md).

## License

Apache-2.0. See [LICENSE.md](LICENSE.md).
