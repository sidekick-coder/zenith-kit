export interface MiddlewareContract {
    // middleares
    [key: string]: (...args: any[]) => any
}
