# transutrechtbeyond.nl

The public website of Trans Utrecht & Beyond: a Vite + React single-page app
that renders content from a Strapi 5 CMS (the `transutrechtbeyond-nl-strapi`
repository) through its public REST API.

## Requirements

Node.js 22 (see `.nvmrc`; Vite 8, ESLint 10 and i18next 27 need 22.12 or later)
and npm.

## Configuration

| Variable          | Purpose                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `VITE_STRAPI_URL` | Base URL of the Strapi instance, without `/api` or a trailing slash. Also used to resolve uploaded media with relative URLs. |

Vite reads it at build time, so a build is tied to one Strapi instance.
`.env.production` points at production (`https://strapi.transutrechtbeyond.nl`)
and `.env.staging` at staging (`https://strapi.staging.transutrechtbeyond.nl`).

## Development

```sh
npm ci
npm run develop-staging   # dev server against the staging CMS
```

`npm run develop` uses whatever `VITE_STRAPI_URL` is set in your environment or
a local `.env.local`. Only public, read-only endpoints are used, so developing
against staging needs no credentials.

Before committing, run `npm run lint` (ESLint flat config in `eslint.config.js`)
and `npm run build` (which type-checks).

## How content is loaded

Every route has a react-router loader in `src/loaders`. Loaders fetch from
Strapi with `fetchStrapi` and validate the response against the Zod schemas in
`src/io.ts`; components only ever see validated data, typed from those schemas.

The schemas mirror the Strapi content types: only fields marked `required` in
Strapi are mandatory, and relations, media, components and optional fields may
be missing. When you change a content type in Strapi, update `src/io.ts` to
match. A response that does not match is logged to the console and the visitor
sees the error page; a document that does not exist (unknown article or event)
gives a 404.

Single types that have no translation in the requested locale render without
that content. Events whose event type is missing show a "Not found" placeholder
instead of a title and have no detail link.

Interface strings live in the i18next resources in `src/App.tsx`; the language
comes from the `lang` query parameter (`nl` or `en`).

### Menu and footer

The main menu comes from the `Menu` field of the Global Information single type,
per language. Each item needs a label and either a target or child links;
incomplete items and links are left out. An item with children opens a submenu
and its own target is ignored, so link the page from one of its children
instead. Targets starting with `/` are pages of this site and keep the current
language; anything else, such as a full URL, is an ordinary link. When a
language has no usable menu, or the CMS has no `Menu` field at all, the site
shows the built-in menu in `src/components/Menu/index.tsx` with its labels from
the `menu.*` translations.

The footer shows the Global Information `Sections`, with the website credits
inserted after the first one. The credits are part of the site rather than CMS
content so that they stay as they are when people leave the organisation; their
text is in the `footer.*` translations.

## Build and deployment

```sh
npm run build                       # production build into dist/
npx vite build --mode staging       # build against staging
```

`dist/` is a static site; the hosting setup is not part of this repository.
Serve it from any static host, with every unknown path rewritten to `index.html`
so client-side routes such as `/evenementen/...` and article slugs resolve.
