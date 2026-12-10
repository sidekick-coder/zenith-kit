<script setup lang="ts">
import logger from '#client/facades/logger.ts';
import services from '#client/facades/services.ts';
import { shallowRef, watch } from 'vue';

const area = defineModel('area', { type: String })

const renderer = shallowRef<any>(null)

function load() {
    renderer.value = null

    if (!area.value) {
        logger.warn('z-component', 'No area specified')
        return
    }

    const c = services.components.findByArea(area.value)

    if (!c) {
        logger.warn('z-component', `No component found for area: ${area.value}`)
        return
    }

    renderer.value = c.component
}

watch(area, load, { immediate: true })
</script>

<template>
    <component v-if="renderer" :is="renderer" />
</template>
