import { hydratePage } from '@gnardini/shared/ssr/hydratePage';
import { App, type AppProps } from './App';

hydratePage((props: AppProps) => <App {...props} />);
