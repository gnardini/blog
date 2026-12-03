# Shared app code

Common React components, hooks, and server-rendering helpers for apps across the platform. Keep feature code, app configuration, and environment secrets in the consuming repo.

Apps can install the compiled shared helpers from the static package host:

```sh
npm install https://packages.gnardini.com/shared/0.5.0.tgz
```

Commit `package-lock.json` and use `npm ci` in CI and deployments. Package URLs
are versioned so older builds can keep installing the same archive. To
upgrade, install the new versioned URL and commit the updated lockfile.

The package exports `@gnardini/shared/ssr/renderPage`,
`@gnardini/shared/ssr/hydratePage`, `@gnardini/shared/server/apiRoutes`, and
`@gnardini/shared/server/reportError`. Install React 18 for SSR or Fastify 5 and
Zod 3 for the Fastify helpers.

## Release an update

Update `package.json` and `package-lock.json` to the new version, then merge
the changes and tag the commit with the matching version. GitHub Actions builds the
release archive and deploys it to the static host at `/shared/<version>.tgz`.
The deploy verifies every published archive against its checksum and refuses
to replace a version with different bytes.

The hosting job uses the `COOLIFY_PACKAGE_PUBLISH_TOKEN` GitHub Actions secret.
The token needs read, write, and deploy access scoped to the `shared-packages`
app. Consumer repositories do not need this token.

To publish an existing archive or retry a deployment, manually run the
**Shared package** workflow on `main` and provide the workflow run ID that
contains the `shared-package` artifact.

Existing source consumers can update their pinned subtree with
`git subtree pull --prefix=src/shared https://github.com/gnardini/shared.git <tag> --squash`.
Include `src/shared` in Tailwind's content paths when importing shared components.

## Server-side error reporting

Import `reportError` from the shared server module. Set
`UTILITIES_EVENTS_URL` to the Utilities `/api/v1/events` endpoint and
`UTILITIES_EVENT_TOKEN` to the app's reporting token. Use a stable slug for
`subject` so repeat errors are grouped. Keep secrets and request data out of
`detail`. Unconfigured reporting is a no-op and delivery failures are logged locally.

## React server rendering

Call `renderPage` from a Fastify page handler and send the result as
`text/html; charset=utf-8`. Supply the locale, head elements, and React tree.
For an interactive page, also supply the built browser entry URL and JSON-safe
props. The browser entry calls `hydratePage` with the same React tree and props.
Keep cookie values, credentials, and server-only data out of those props.
For pages consisting of HTML and ordinary links or forms, omit the client
entry. The consuming app owns routing, auth, and asset generation.

## Fastify API routes

With Fastify and Zod 3 installed in the consuming app, install
`createApiErrorHandler({ subject: 'app-server' })` using `app.setErrorHandler`.
Create a route factory with `createApiRoutes({ authenticate })`. The app supplies
an authenticator that returns a user or `null`, so the same helpers work with
cookies, bearer tokens, or other credentials.

Define each route with its HTTP method, Zod schema, and handler. Set
`requiresAuth: true` to give the handler a non-null user. The default response
for a missing session is 401. Use `input` to select an alternate input, such as
route params. Register the returned handler with `app.all(path, handler)` to
return 405 and an Allow header for other methods.

Return data for a normal response or return nothing for 204. Use the Fastify
reply for redirects and custom responses. Throw `new ApiError(message, status)`
for an intentional client-visible error. Validation failures return 400, and
unexpected failures return a generic 500 and are reported to Utilities when
configured.

## Product analytics

Mount `AnalyticsProvider` from `src/shared/analytics/AnalyticsProvider` in the
root layout or app wrapper. Install `react-device-detect` in the consuming app.
Pass the registered Analytics project key and the current pathname and query as
`page`. Update `page` after successful client navigation. Leave `project`
unset in development or until Analytics is configured. Set `visitorKey` to the
existing visitor ID key when migrating an app. The provider also reads the legacy
cookie with that name.

Call `useAnalyticsContext().logEvent({ name, group, data })` for custom events.
The provider sends the visitor user agent with pageviews and events. Its default
endpoint is the hosted Analytics service. Pass `baseUrl` to use another instance.
