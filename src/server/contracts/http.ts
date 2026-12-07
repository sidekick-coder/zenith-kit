import type { AuthorizationContext } from '#server/middlewares/AuthorizationMiddleware.ts';
import type { AuthSilenceMiddlewareContext } from '#server/middlewares/AuthSilenceMiddleware.ts';
import type { MiddlewareExecutor } from '#server/services/MiddlewareService.ts';
import type CookieMapEntity from '#shared/entities/CookieMapEntity.ts';
import type { MiddlewareContract } from './middleware';

export interface Request {
    [key: string]: any; // Allow additional properties
}
export interface Response {
    [key: string]: any; // Allow additional properties
}

export interface HttpContext extends AuthSilenceMiddlewareContext, AuthorizationContext  {
    url: string;
    method: string;
    params: Record<string, string>
    query: Record<string, string | string[]>
    body: Record<string, any>
    cookie: CookieMapEntity
    request: Request;
    response: Response;
    middleware: MiddlewareExecutor<MiddlewareContract, HttpContext>;
    [key: string]: any; // Allow additional properties
}

export {}
