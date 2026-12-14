export default class MenuItem  {
    public id: string
    public label: string
    public layout: string

    public to?: string

    public target?: '_blank' | '_self' | '_parent' | '_top'
    public group?: string
    public order?: number
    public icon?: any
    public parent?: string

    public static from(data: Partial<MenuItem>) {
        const instance = new MenuItem()

        Object.assign(instance, data)

        return instance
    }

    public merge(data: Partial<MenuItem>) {
        Object.assign(this, data)

        return this
    }
}
