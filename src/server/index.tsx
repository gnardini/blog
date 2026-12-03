import fastifyStatic from '@fastify/static';
import { createApiErrorHandler, createApiRoutes } from '@gnardini/shared/server/apiRoutes';
import { renderPage } from '@gnardini/shared/ssr/renderPage';
import Fastify, { type FastifyReply, type FastifyRequest } from 'fastify';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { App, type AppProps, type Page } from '../App';
import { IS_DEV_MODE } from '../config';
import { closeDatabase, getDatabase } from './db/db';
import { createPostStore } from './posts';
import { AuthService } from './services/AuthService';
import { UserService } from './services/UserService';

// The shared CommonJS handler checks validation errors with instanceof ZodError.
const { z }: typeof import('zod') = createRequire(import.meta.url)('zod');

const app = Fastify({ logger: true });
const posts = createPostStore();
const assets = fileURLToPath(new URL('./assets', import.meta.url));
const publicFiles = fileURLToPath(new URL('../public', import.meta.url));

app.setErrorHandler(createApiErrorHandler({ subject: 'blog-server' }));
app.addHook('onClose', closeDatabase);
await app.register(fastifyStatic, { root: assets, prefix: '/assets/' });
await app.register(fastifyStatic, {
  root: publicFiles,
  decorateReply: false,
  wildcard: false,
  index: false,
});

function sendPage(request: FastifyRequest, reply: FastifyReply, page: Page) {
  const title = page.view === 'post' ? page.post.title : 'Gonza Nardini';
  const description =
    page.view === 'post'
      ? `${page.post.title} by Gonza Nardini`
      : "Gonza Nardini's personal website and blog";
  const props: AppProps = { ...page, page: request.url, analyticsEnabled: !IS_DEV_MODE };

  return reply.type('text/html; charset=utf-8').send(
    renderPage({
      app: <App {...props} />,
      lang: 'en',
      head: (
        <>
          <title>{title}</title>
          <meta name="description" content={description} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:image" content="/profile-pic.jpg" />
          <meta property="og:type" content="website" />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:image" content="/profile-pic.jpg" />
          <meta name="twitter:card" content="summary" />
          <link rel="icon" href="/favicon.ico" />
          <link rel="stylesheet" href="/assets/site.css" />
          <script defer data-domain="gnardini.com" src="https://phinxer.com/script.js" />
        </>
      ),
      client: { entry: '/assets/client.js', props },
    }),
  );
}

app.get('/', (request, reply) => sendPage(request, reply, { view: 'about' }));
app.get('/blog', async (request, reply) => {
  return sendPage(request, reply, { view: 'blog', posts: await posts.list() });
});
app.get<{ Params: { slug: string } }>('/blog/:slug', async (request, reply) => {
  const post = await posts.bySlug(request.params.slug);
  if (!post) return reply.callNotFound();
  return sendPage(request, reply, { view: 'post', post });
});

function redirectWithoutTrailingSlash(request: FastifyRequest, reply: FastifyReply) {
  const [path] = request.url.split('?', 1);
  const query = request.url.slice(path.length);
  return reply.redirect(path.slice(0, -1) + query, 308);
}

app.get('/blog/', redirectWithoutTrailingSlash);
app.get('/blog/:slug/', redirectWithoutTrailingSlash);
app.all('/api/subscribe/', redirectWithoutTrailingSlash);

app.get('/healthz', async (request, reply) => {
  reply.header('Cache-Control', 'no-store');
  try {
    await (await getDatabase())('users').select('id').limit(1).timeout(2000);
    return { ok: true };
  } catch (error) {
    request.log.warn({ err: error }, 'Database readiness check failed');
    return reply.code(503).send({ ok: false });
  }
});

const route = createApiRoutes({
  authenticate: (request) => {
    const auth = request.headers.authorization;
    return auth?.startsWith('Bearer ') ? AuthService.verifyAuthToken(auth.slice(7)) : null;
  },
});

app.all(
  '/api/subscribe',
  route({
    method: 'POST',
    schema: z.object({ email: z.string().email() }),
    handler: async ({ email }) => ({
      message: 'User subscribed successfully',
      user: await UserService.createUser(email),
    }),
  }),
);

app.setNotFoundHandler((request, reply) => {
  reply.code(404);
  if (request.method === 'GET' || request.method === 'HEAD') {
    const pathname = request.url.split('?', 1)[0];
    if (!pathname.startsWith('/api/') && !pathname.startsWith('/assets/')) {
      return sendPage(request, reply, { view: 'not-found' });
    }
  }
  return reply.send({ error: 'Not Found' });
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    void app.close().catch((error: unknown) => {
      app.log.error(error);
      process.exitCode = 1;
    });
  });
}

await app.listen({ port: Number(process.env.PORT ?? 3200), host: '0.0.0.0' });
