import type ResponseClient from '#server/entities/ResposeClient.ts';
import type { MiddlewareHandlerFunction } from '#server/registries/MiddlewareRegistry.ts';
import type CookieMapEntity from '#shared/entities/CookieMapEntity.ts';
import type { MiddlewareContract } from './middleware.ts';

export interface Request {
    [key: string]: any; // Allow additional properties
}
export interface Response {
    [key: string]: any; // Allow additional properties
}

export interface HttpContext {
    url: string;
    method: string;
    params: Record<string, string>
    query: Record<string, string | string[]>
    body: Record<string, any>
    cookie: CookieMapEntity
    request: Request;
    response: Response;
    middleware: MiddlewareHandlerFunction<MiddlewareContract, HttpContext>;
    client: ResponseClient
    addContext(key: string, value: any): void;
    [key: string]: any; // Allow additional properties
}

export {}
