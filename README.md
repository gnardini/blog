# Personal website

Fastify and server-rendered React for [gnardini.com](https://gnardini.com).
Use Node.js 22 and npm.

```sh
npm ci
npm run dev
npm run build
npm start
```

The server listens on port 3200 by default. Set `PORT` to override it.
For local development, create a `.env` file with `APP_ENV=local`,
`DB_HOST`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, and `JWT_SECRET`.
Local mode applies the Knex migrations on first database use and disables
Analytics. The deployed service expects an existing PostgreSQL schema.

## Publishing posts

Edit [blog-content](https://github.com/gnardini/blog-content) through its
GitHub workflow. Add the Markdown file under `posts/` and an entry to
`posts.json`. The app reads from the content repository's main branch
and refreshes its per-process cache after 60 seconds. Post titles still
determine public slugs, so retain the title when editing a published post.

## Monitoring

`GET /healthz` checks the subscriber database. Configure the Utilities health
check to use this endpoint for outage and recovery detection. Configure
`UTILITIES_EVENTS_URL` and `UTILITIES_EVENT_TOKEN` to receive request errors.
The app has no scheduled jobs.

Analytics keeps the `gnardini` project and `gnardini/uid` visitor key.
The server and hydration helpers use the published shared package. The
repository also pins shared source for `AnalyticsProvider`, which is not
exported by the package at v0.5.2. Follow the shared repository README
to update the pin. The build emits JavaScript for Node, browsers, and
Knex's migration loader. GitHub Actions uses YAML for CI.
