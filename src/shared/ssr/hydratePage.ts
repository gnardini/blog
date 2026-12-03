import type { ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';

/** Hydrate the same app tree that the server rendered, with the same initial props. */
export function hydratePage<Props>(renderApp: (props: Props) => ReactElement) {
  const root = document.getElementById('app');
  const props = document.getElementById('page-props')?.textContent;
  if (!root || !props) throw new Error('Missing server-rendered app or page props');

  return hydrateRoot(root, renderApp(JSON.parse(props) as Props));
}
