export const IS_DEV_MODE = process.env.APP_ENV === 'local' || process.env.NEXT_PUBLIC_ENV === 'local';
export const JWT_SECRET = process.env.JWT_SECRET!;

export const DB_HOST = process.env.DB_HOST;
export const DB_NAME = process.env.DB_NAME;
export const DB_USERNAME = process.env.DB_USERNAME;
export const DB_PASSWORD = process.env.DB_PASSWORD;
