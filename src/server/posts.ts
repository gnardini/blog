import { z } from 'zod';
import { slugify } from '../utils/slugify';

const contentBase = 'https://raw.githubusercontent.com/gnardini/blog-content/main/';
const postsSchema = z.array(
  z.object({
    title: z.string(),
    date: z.string(),
    content: z.string().regex(/^posts\/(?:[\w-]+\/)*[\w-]+\.md$/),
  }),
);

function cache<Value>(load: () => Promise<Value>) {
  let current: { expiresAt: number; value: Value } | undefined;
  let refresh: Promise<Value> | undefined;

  return async () => {
    if (current && current.expiresAt > Date.now()) return current.value;

    refresh ??= load()
      .then((value) => {
        current = { value, expiresAt: Date.now() + 60_000 };
        return value;
      })
      .catch((error: unknown) => {
        // Keep serving previously fetched posts if the publishing source is unavailable.
        if (current) {
          current.expiresAt = Date.now() + 10_000;
          return current.value;
        }
        throw error;
      })
      .finally(() => {
        refresh = undefined;
      });

    return refresh;
  };
}

async function fetchContent(path: string) {
  const response = await fetch(new URL(path, contentBase), {
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`Blog content returned HTTP ${response.status}`);
  return response;
}

export function createPostStore() {
  const markdown = new Map<string, () => Promise<string>>();
  const list = cache(async () => {
    const response = await fetchContent('posts.json');
    const posts = postsSchema.parse(await response.json());
    const livePaths = new Set(posts.map((post) => post.content));
    for (const path of markdown.keys()) {
      if (!livePaths.has(path)) markdown.delete(path);
    }
    return posts;
  });

  return {
    list,
    async bySlug(slug: string) {
      const post = (await list()).find(({ title }) => slugify(title) === slug);
      if (!post) return undefined;

      let load = markdown.get(post.content);
      if (!load) {
        load = cache(async () => (await fetchContent(post.content)).text());
        markdown.set(post.content, load);
      }
      return { ...post, content: await load() };
    },
  };
}
