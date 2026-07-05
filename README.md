# @unmilley/get-website-favicon

Extracts a favicon URL for any website in a tiny, dependency-light package.

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]

## Why this package?

This package is useful when you need to:

- discover the favicon for any public website;
- parse favicon links from HTML;
- resolve relative paths like `/favicon.ico` or `/icons/site.svg`;
- get a reliable fallback to `/favicon.ico`;
- use a simple API in crawlers, SEO tools, dashboards, or browser extensions.

## Usage

Install the package:

```bash
# pnpm
pnpm add @unmilley/get-website-favicon
# yarn
yarn add @unmilley/get-website-favicon
# npm
npm install @unmilley/get-website-favicon
```

#### Import:

```ts
import { getWebsiteFavicon } from "@unmilley/get-website-favicon";

const result = await getWebsiteFavicon("https://example.com");

console.log(result.url); // https://example.com/favicon.ico
console.log(result.type); // "icon" | "apple-touch-icon" | "mask-icon" | "fallback"
console.log(result.source); // "html-link" | "fallback"
```

#### Custom options

```ts
import { getWebsiteFavicon } from "@unmilley/get-website-favicon";

const result = await getWebsiteFavicon("https://example.com", {
  timeoutMs: 8000,
  userAgent: "MyBot/1.0",
});
```

#### Extract favicon candidates from HTML

```ts
import { extractFaviconCandidates } from "@unmilley/get-website-favicon";

const html = `
  <html>
    <head>
      <link rel="icon" href="/icons/site.ico" sizes="16x16">
      <link rel="apple-touch-icon" href="/apple.png">
    </head>
  </html>
`;

const candidates = extractFaviconCandidates(html, "https://example.com");
```

#### API

`getWebsiteFavicon(input, options?)`\
Fetches the page, parses favicon links from the HTML, and returns the best match.

##### Parameters

- `input`: a URL string or URL instance
- `options`:
  - `timeoutMs?: number` — request timeout in milliseconds (default: `5000`)
  - `userAgent?: string` — custom User-Agent header

#### Return value

Returns a `FaviconResult` object with:

`url`
`rel`
`type`
`sizes`
`pageUrl`
`source`

\
`extractFaviconCandidates(html, pageUrl)`

Parses favicon candidates directly from an HTML string.

## Development

<details>

<summary>local development</summary>

- Clone this repository
- Install latest LTS version of [Node.js](https://nodejs.org/en/)
- Enable [Corepack](https://github.com/nodejs/corepack) using `corepack enable`
- Install dependencies using `pnpm install`
- Run interactive tests using `pnpm dev`

</details>

## License

[MIT][license-href]. Made with 💛

[npm-version-src]: https://img.shields.io/npm/v/@unmilley/get-website-favicon?style=flat&colorA=18181B&colorB=fbd38d
[npm-version-href]: https://npmjs.com/package/@unmilley/get-website-favicon
[npm-downloads-src]: https://img.shields.io/npm/dm/@unmilley/get-website-favicon?style=flat&colorA=18181B&colorB=fbd38d
[npm-downloads-href]: https://npmjs.com/package/@unmilley/get-website-favicon
[license-src]: https://img.shields.io/github/license/unmilley/get-website-favicon.svg?style=flat&colorA=18181B&colorB=fbd38d
[license-href]: https://github.com/unmilley/get-website-favicon/blob/main/LICENSE
