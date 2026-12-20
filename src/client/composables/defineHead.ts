import { useHead, type ResolvableLink } from "@unhead/vue";

export const defineHead: typeof useHead = (head) => {
    return useHead(head)
}

export function defineLink(...link: ResolvableLink[]) {
    return useHead({
        link: link
    })
}

export function defineStyle(...style: ResolvableLink[]) {
    return useHead({
        style: style
    })
}
