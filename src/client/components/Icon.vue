<script setup lang="ts">
import { computed, type PropType } from 'vue'
import { kebabCase } from 'lodash-es'
import { Icon as IIcon } from '@iconify/vue'

const props = defineProps({
    name: {
        type: [Object, String] as PropType<any>,
        default: null
    },
    icon: {
        type: [Object, String] as PropType<any>,
        default: null
    }
})


const icon = computed(() => {
    let result = props.icon || props.name

    if (!result) {
        return null
    }

    if (typeof result === 'string' && result.includes(':')) {
        return props.name
    }

    if (typeof result === 'string' && !result.includes(':')) {
        return `lucide:${kebabCase(props.name)}`
    }

    return props.icon
})
</script>

<template>
    <i-icon :icon="icon" class="flex" ssr />
</template>
