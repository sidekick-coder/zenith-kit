export default function userRoute(ctx: { id: string }) {
    return {
        route: 'user',
        id: ctx.id
    }
}
