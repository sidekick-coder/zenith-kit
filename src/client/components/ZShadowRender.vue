<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { PropType } from 'vue'
import ZShadowRenderContent from './ZShadowRenderContent.vue'

defineOptions({ inheritAttrs: false, })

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

const host = ref<HTMLElement>()
const container = ref<HTMLElement>()
const isHydrated = ref(false)

onMounted(() => {
    if (!host.value) {
        return
    }

    // Reuse Declarative Shadow DOM created by SSR when available
    const shadow =
        host.value.shadowRoot ?? host.value.attachShadow({ mode: 'open' })

    let target = shadow.querySelector('[data-shadow-container]') as HTMLElement | null

    if (!target) {
        target = document.createElement('div')
        target.setAttribute('data-shadow-container', '')
        shadow.appendChild(target)
    } else {
        // Clear static SSR slot snapshot right before Teleport mounts live nodes
        target.innerHTML = ''
    }

    container.value = target
    isHydrated.value = true
})
</script>

<template>
    <div
        ref="host"
        data-shadow-host
        data-allow-mismatch="children"
    >
        <html-template
            v-if="!isHydrated"
            shadowrootmode="open"
        >
            <div data-shadow-container>
                <z-shadow-render-content :link="props.link">
                    <slot />
                </z-shadow-render-content>
            </div>
        </html-template>

        <Teleport
            v-if="isHydrated"
            :to="container"
        >
            <z-shadow-render-content :link="props.link">
                <slot />
            </z-shadow-render-content>
        </Teleport>
    </div>
</template>
