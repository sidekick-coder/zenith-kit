export default function postRoute(ctx: { id: string }) {
    return {
        route: 'post',
        id: ctx.id
    }
}
