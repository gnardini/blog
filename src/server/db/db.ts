import knex, { type Knex } from 'knex';
import { DB_HOST, DB_NAME, DB_PASSWORD, DB_USERNAME, IS_DEV_MODE } from '../../config';

let database: Promise<Knex> | undefined;

async function openDatabase() {
  const db = knex({
    client: 'pg',
    connection: {
      host: DB_HOST,
      database: DB_NAME,
      user: DB_USERNAME,
      password: DB_PASSWORD,
      connectionTimeoutMillis: 2000,
    },
    acquireConnectionTimeout: 2000,
    pool: { min: 0, max: 20 },
  });

  try {
    // Deployed databases already have their schema provisioned.
    if (IS_DEV_MODE) {
      await db.migrate.latest({ directory: './dist/migrations', loadExtensions: ['.js'] });
    }
    return db;
  } catch (error) {
    await db.destroy();
    throw error;
  }
}

export function getDatabase() {
  database ??= openDatabase().catch((error: unknown) => {
    database = undefined;
    throw error;
  });
  return database;
}

export async function closeDatabase() {
  const db = await database?.catch(() => undefined);
  await db?.destroy();
}
