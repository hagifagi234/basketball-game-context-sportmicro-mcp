# Basketball Game Context MCP Server with Sportmicro API

A small TypeScript starting point for retrieving basketball player projections from Sportmicro. The current implementation is intentionally narrow: it exports one read-only lookup function for a match. It does **not yet** start an MCP stdio server or expose MCP tools, despite the repository's planned MCP-server scope.

Sportmicro describes `player-projections` as model-generated forecasts for upcoming matches, not official statistics or betting advice. This project returns the source response without interpreting it. See the [Sportmicro API](https://sportmicro.com) and the [API documentation](https://docs.sportmicro.com/openapi/basketball.json).

## What is implemented

- `getPlayerProjections(matchId)` calls the documented `GET /player-projections` endpoint using `match_id=eq.{match_id}`.
- Successful response data is returned unchanged, including an empty array.
- Request errors are logged and rethrown for the caller to handle.
- Jest tests mock Axios at the HTTP boundary; they require neither API credentials nor external network access.

## Boundaries and limitations

- The code is a TypeScript HTTP helper, not yet an MCP server: it has no MCP tool registration or stdio transport.
- The OpenAPI document supplied for this endpoint declares no security scheme. The client therefore does not invent an authorization header. `SPORTMICRO_API_KEY` is listed in `.env.example` for future configuration but is not currently read by the implementation.
- The endpoint documentation describes array-of-object results but does not provide a stable object schema here, so the helper does not claim or normalize a detailed projection type.
- This helper only looks up match projections. It does not infer tactics, player availability, outcomes, or game narratives.

## Prerequisites

- Node.js 18 or later
- npm

## Install and run checks

```bash
npm install
npm run build
npm test
npm run lint
```

There is no runnable server command in the current implementation. To call the helper from a TypeScript consumer, import `getPlayerProjections` from `src/index.ts` and pass a Sportmicro match ID. The helper uses the documented base URL `https://basketball.sportmicro.com`.

## Configuration

Copy `.env.example` to `.env` if you are preparing local credentials for a future authenticated integration. Do not commit secrets. The current helper does not consume `SPORTMICRO_API_KEY`; no auth behavior is asserted because the supplied OpenAPI reference declares no security scheme.

## Project structure

```text
src/index.ts             Documented Sportmicro projection request
src/tests/index.test.ts  Mocked success, empty, and error tests
jest.config.js           TypeScript-only Jest discovery and transform
tsconfig.json             TypeScript build settings
```

## License

MIT. See [LICENSE](LICENSE).
