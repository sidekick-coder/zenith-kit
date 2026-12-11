<script setup lang="ts">
import { computed  } from 'vue'
import type { PropType } from 'vue'

interface Link {
    id?: string
    rel: string
    href: string
}

const props = defineProps({
    link: {
        type: [Object, Array] as PropType<Link | Link[]>,
        default: () => [],
    },
})
const links = computed(() => (Array.isArray(props.link) ? props.link : [props.link]))
</script>

<template>
    <link
        v-for="l in links"
        :key="l.id || l.href"
        :rel="l.rel"
        :href="l.href"
    >

    <slot />
</template>
