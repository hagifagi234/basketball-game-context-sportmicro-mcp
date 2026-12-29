---
title: "How to Build a Basketball Game Context MCP Server with Sportmicro"
description: "A practical look at keeping a TypeScript API boundary testable while developing basketball data tools."
tags: typescript, mcp, api, basketball
---

# How to Build a Basketball Game Context MCP Server with Sportmicro

A useful sports-data integration starts with a small promise: make one documented request, preserve what the provider returned, and show consumers what happened when the response is empty or the request fails.

This repository is an early step toward a basketball game-context MCP server. Its implemented slice is a TypeScript helper for Sportmicro player projections by match. It is not yet a running MCP server; it has no registered tools or stdio transport. Keeping that boundary explicit makes the example more useful than claiming capabilities that are not present.

Sportmicro's [basketball API](https://sportmicro.com) documents `GET /player-projections` for model-generated projections on upcoming matches. The response is a forecast, not an official statistic or betting recommendation. The endpoint reference is [here](https://docs.sportmicro.com/openapi/basketball.json).

## Start with a narrow API boundary

The implementation in `src/index.ts` has one job: construct the documented query and return the response body unchanged.

```ts
export const getPlayerProjections = async (matchId: string) => {
  try {
    const response = await axios.get(
      `https://basketball.sportmicro.com/player-projections?match_id=eq.${matchId}`
    );
    return response.data;
  } catch (error) {
    console.error(
      'Error fetching player projections:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    throw error;
  }
};
```

The endpoint documentation promises an array of objects, but the supplied reference does not define the individual projection object schema. Avoiding a made-up domain type is a useful form of restraint: the helper does not rename fields, fill in missing numbers, or turn projections into conclusions.

## Mock at the transport boundary

Unit tests should validate our code without requiring a key, network access, or a live match. Mocking Axios lets the test focus on the observable contract: query URL, source data preservation, and error propagation.

```ts
mockedGet.mockResolvedValueOnce({ data: [] } as Awaited<ReturnType<typeof axios.get>>);
await expect(getPlayerProjections('no-projections')).resolves.toEqual([]);
```

The suite covers three useful paths:

1. A populated response comes back unchanged and the request uses `match_id=eq.{match_id}`.
2. An empty response remains an empty array, rather than being treated as a transport failure.
3. A rejected request is logged and the same error is rethrown so a future caller can handle it.

This is not an integration test. It says nothing about live coverage, credentials, or upstream availability. Those checks should be opt-in and separate from the deterministic unit suite.

## Keep Jest aligned with TypeScript

The initial failure was test discovery and transformation, not a failed product assertion. Jest found generated `dist` tests, duplicate JavaScript files, and a TypeScript test; `ts-jest` then couldn't compile consistently because the TypeScript configuration had no output directory. A test could also resolve a leftover `.js` sibling instead of its `.ts` source.

The repair makes test intent explicit:

- `testMatch` selects only `src/tests/**/*.test.ts`, so generated build output is not treated as a second suite.
- The TypeScript transform uses the repository's `tsconfig.json`.
- `outDir: "dist"` gives the compiler a normal destination.
- A Jest module mapping sends the test's `../index` import to `src/index.ts`, rather than a stale JavaScript sibling.

That configuration turns a mysterious transform error into a stable source-level test run. Keeping build output ignored and test discovery scoped to source prevents the same class of duplicate-suite issue from returning.

## Make empty and failed states visible

An empty array is valid data: no projections matched the requested filter. A rejected HTTP request is different: data could not be obtained. Preserving this distinction gives a tool caller the information needed to communicate accurately, instead of turning every problem into an empty result.

The same principle matters when this helper grows into MCP tools. An MCP wrapper should validate its input, expose only documented source results, and surface failures as failures. It should not infer player availability or write a narrative about a game based on projection values.

## What is and isn't implemented

Today this repository implements one read-only projections request and mocked tests. It does not yet implement MCP registration, stdio serving, or team and competition context. Those are future implementation steps, not current features.

The supplied OpenAPI document declares no security scheme for this endpoint. For that reason the helper does not invent an `Authorization` header. `SPORTMICRO_API_KEY` appears in the example environment file for future configuration but is not currently read by the helper; confirm the applicable authentication requirements before adding credential handling.

Run the checks with:

```bash
npm install
npm run build
npm test
npm run lint
```

The useful next step is to add the MCP transport and a narrowly validated tool around the tested client, then test tool-level input and error behavior without contacting the live API. Until then, this repository is a small, inspectable API-boundary example—not a claim of a complete production sports-data service.
