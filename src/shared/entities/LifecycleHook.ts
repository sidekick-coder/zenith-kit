export default class LifecycleHook {
    public id: string
    public aliases?: string[]
    public order?: number

    public async register(): Promise<void> { }
    public async load(): Promise<void> { }
    public async boot(): Promise<void> { }
    public async shutdown(): Promise<void> { }
}
