<script setup lang="ts">
import logger from '#client/facades/logger.ts';
import services from '#client/facades/services.ts';
import type { ComponentEntry } from '#client/registries/ComponentRegistry.ts';
import { shallowRef, watch } from 'vue';

const props = defineProps({
    id: {
        type: String,
        default: null
    },
    area: {
        type: String,
        default: null
    },
    single: {
        type: Boolean,
        default: false
    }
})

const items = shallowRef<ComponentEntry[]>([])

function loadArea(area: string) {
    const result = [] as ComponentEntry[]

    for (const item of services.components.findManyByArea(area)) {
        result.push(item)
    }

    return result
}

function loadById(id: string) {
    const c = services.components.find(id)

    if (!c) {
        logger.warn('z-component', `No component found for id: ${id}`)
        return []
    }

    return [c]

}

function load() {
    const result = []

    if (props.area) {
        result.push(...loadArea(props.area))
    }

    if (props.id) {
        result.push(...loadById(props.id))
    }

    if (props.single && result.length > 1) {
        items.value = [result[0]]
        return
    }

    items.value = result
}

watch(() => props, load, { immediate: true, deep: true })
</script>

<template>
    <component v-for="item in items" :is="item.component" :key="item.id" v-bind="item.props" />

    <slot name="fallback" v-if="items.length === 0" />
</template>
