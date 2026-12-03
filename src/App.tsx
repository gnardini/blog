import Header from './components/Header';
import { AnalyticsProvider } from './shared/analytics/AnalyticsProvider';
import type { Post } from './types/post';
import About from './views/About';
import BlogIndex from './views/BlogIndex';
import BlogPost from './views/BlogPost';

export type Page =
  | { view: 'about' }
  | { view: 'blog'; posts: Post[] }
  | { view: 'post'; post: Post }
  | { view: 'not-found' };

export type AppProps = Page & { page: string; analyticsEnabled: boolean };

export function App(props: AppProps) {
  return (
    <AnalyticsProvider
      project={props.analyticsEnabled ? 'gnardini' : undefined}
      visitorKey="gnardini/uid"
      page={props.page}
    >
      <Header />
      {props.view === 'about' && <About />}
      {props.view === 'blog' && <BlogIndex posts={props.posts} />}
      {props.view === 'post' && <BlogPost post={props.post} />}
      {props.view === 'not-found' && (
        <main className="mx-auto max-w-screen-md px-4">
          <h2 className="text-2xl">Page not found</h2>
          <a href="/blog">View all posts</a>
        </main>
      )}
      <div className="h-16" />
    </AnalyticsProvider>
  );
}
