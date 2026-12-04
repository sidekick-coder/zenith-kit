<script setup lang="ts">
import { computed, type PropType, type ClassValue, watch } from 'vue'
import { kebabCase } from 'lodash-es'
import { iconLoaded, Icon as IIcon, loadIcons } from '@iconify/vue'

defineOptions({
    inheritAttrs: false,
})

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
    class: {
        type: [String, Object, Array] as PropType<ClassValue>,
        default: null
    }
})


const iconName = computed(() => {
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


async function loadIcon() {
    const loaded = iconLoaded(iconName.value)

    if (loaded) return
    return new Promise<void>((resolve) => {
        loadIcons([iconName.value], () => resolve())
    })
}

await loadIcon()

watch(iconName, loadIcon)
</script>

<template>
    <i-icon :icon="iconName" ssr :height="height || size" :width="width || size" :class="props.class" />
</template>
