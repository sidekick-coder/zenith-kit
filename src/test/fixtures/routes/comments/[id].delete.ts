export default function commentRoute(ctx: { id: string }) {
    return {
        route: 'comment',
        id: ctx.id
    }
}
