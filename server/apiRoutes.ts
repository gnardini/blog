import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { reportError } from "./reportError";

type HttpMethod =
  | "GET"
  | "POST"
  | "PUT"
  | "DELETE"
  | "PATCH"
  | "HEAD"
  | "OPTIONS";

interface RouteOptions<Input, User, RequiresAuth extends boolean> {
  method: HttpMethod;
  schema: z.ZodType<Input, z.ZodTypeDef, unknown>;
  requiresAuth?: RequiresAuth;
  input?: (request: FastifyRequest) => unknown;
  handler: (
    data: Input,
    context: {
      req: FastifyRequest;
      res: FastifyReply;
      user: RequiresAuth extends true ? User : User | null;
    },
  ) => unknown;
}

/** An intentional HTTP error whose message is safe to return to the caller. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly statusCode = 400,
  ) {
    super(message);
  }
}

export function createApiRoutes<User extends object>({
  authenticate,
  unauthenticated = new ApiError("User not authenticated", 401),
}: {
  authenticate: (request: FastifyRequest) => Promise<User | null> | User | null;
  unauthenticated?: ApiError;
}) {
  return function defineRoute<Input, RequiresAuth extends boolean = false>({
    method,
    schema,
    requiresAuth,
    input,
    handler,
  }: RouteOptions<Input, User, RequiresAuth>) {
    return async (req: FastifyRequest, res: FastifyReply) => {
      if (req.method !== method) {
        return res
          .header("Allow", method)
          .code(405)
          .send({ error: "Method Not Allowed" });
      }

      const data = await schema.parseAsync(
        input
          ? input(req)
          : method === "GET" || method === "DELETE" || method === "HEAD"
            ? req.query
            : req.body,
      );
      const user = await authenticate(req);
      if (requiresAuth && !user) throw unauthenticated;

      const result = await handler(data, {
        req,
        res,
        user: user as RequiresAuth extends true ? User : User | null,
      });
      if (res.sent) return res;
      if (result === undefined) return res.code(204).send();
      return res.send(result);
    };
  };
}

export function createApiErrorHandler({ subject }: { subject: string }) {
  return async (
    error: unknown,
    request: FastifyRequest,
    reply: FastifyReply,
  ) => {
    if (error instanceof z.ZodError) {
      return reply.code(400).send({ error: error.issues });
    }
    if (error instanceof ApiError && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ error: error.message });
    }

    const fastifyError = error as Partial<FastifyError> | null;
    const status = fastifyError?.statusCode;
    if (typeof status === "number" && status >= 400 && status < 500) {
      return reply.code(status).send({ error: fastifyError?.message });
    }

    request.log.error({ err: error }, "Unhandled request error");
    await reportError({ subject, detail: "Unhandled server request error" });
    if (error instanceof ApiError) {
      return reply.code(error.statusCode).send({ error: error.message });
    }
    return reply.code(500).send({ error: "Internal Server Error" });
  };
}
