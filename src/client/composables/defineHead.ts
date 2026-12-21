import { useHead, type ResolvableLink, type ResolvableStyle } from "@unhead/vue";

export const defineHead: typeof useHead = (head) => {
    return useHead(head)
}

export function defineLink(...link: ResolvableLink[]) {
    return useHead({
        link: link
    })
}

export function defineStyle(...style: ResolvableStyle[]) {
    return useHead({
        style: style
    })
}
