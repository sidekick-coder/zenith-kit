export default function articleRoute(ctx: { id: string }) {
    return {
        route: 'article',
        id: ctx.id
    }
}
