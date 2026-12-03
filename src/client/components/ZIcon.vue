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
    },
    height: {
        type: String,
        default: null
    },
    width: {
        type: String,
        default: null
    },
    size: {
        type: String,
        default: null
    },
})

const icon = computed(() => {
    let result = props.icon || props.name

    if (!result) {
        return 'lucide:circle'
    }

    if (typeof result === 'string' && result.includes(':')) {
        return result
    }

    if (typeof result === 'string' && !result.includes(':')) {
        return `lucide:${kebabCase(result)}`
    }

    return result
})
</script>

<template>
    <i-icon :icon="icon" class="flex" ssr :height="height || size" :width="width || size" />
</template>
