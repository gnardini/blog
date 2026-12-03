import type { ReactElement, ReactNode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";

interface PageOptions<Props extends object> {
  app: ReactElement;
  lang: string;
  head: ReactNode;
  client?: { entry: string; props: Props };
}

/** Render HTML for a request. Client props must be JSON-safe and public to the browser. */
export function renderPage<Props extends object>({
  app,
  lang,
  head,
  client,
}: PageOptions<Props>) {
  const markup = client ? renderToString(app) : renderToStaticMarkup(app);

  return (
    "<!doctype html>" +
    renderToStaticMarkup(
      <html lang={lang}>
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          {head}
        </head>
        <body>
          <div id="app" dangerouslySetInnerHTML={{ __html: markup }} />
          {client && (
            <>
              <script
                id="page-props"
                type="application/json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(client.props).replace(/</g, "\\u003c"),
                }}
              />
              <script type="module" src={client.entry} />
            </>
          )}
        </body>
      </html>,
    )
  );
}
