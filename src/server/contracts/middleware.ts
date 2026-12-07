import type { UserEntity } from "#shared/index.ts";


export interface MiddlewareContract {
    authenticate: () => Promise<UserEntity>
    'authenticate:silence': () => Promise<UserEntity | null>
    authorize: (action: string, subject: any, resource?: any) => Promise<any>
}
