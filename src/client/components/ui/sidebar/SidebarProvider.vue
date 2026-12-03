<script setup lang="ts">
import { TooltipProvider } from 'reka-ui'
import { computed, type HTMLAttributes, ref } from 'vue'
import { cn } from '#client/lib/utils'
import { useBreakpoints } from '#client/composables/useBreakpoint.ts'
import { provideSidebarContext, SIDEBAR_WIDTH, SIDEBAR_WIDTH_ICON } from './utils'

const props = withDefaults(defineProps<{
    defaultOpen?: boolean
    open?: boolean
    class?: HTMLAttributes['class']
}>(), {
    defaultOpen: true,
    open: undefined,
})


const breakpoint = useBreakpoints()
const isMobile = breakpoint.smaller('md')

const openMobile = ref(false)

const open = defineModel('open', {
    type: Boolean,
    default: true,
})

function setOpen(value: boolean) {
    open.value = value // emits('update:open', value)
}

function setOpenMobile(value: boolean) {
    openMobile.value = value
}

// Helper to toggle the sidebar.
function toggleSidebar() {
    return isMobile.value ? setOpenMobile(!openMobile.value) : setOpen(!open.value)
}

// We add a state so that we can do data-state="expanded" or "collapsed".
// This makes it easier to style the sidebar with Tailwind classes.
const state = computed(() => open.value ? 'expanded' : 'collapsed')

provideSidebarContext({
    state,
    open,
    setOpen,
    isMobile,
    openMobile,
    setOpenMobile,
    toggleSidebar,
})
</script>

<template>
    <TooltipProvider :delay-duration="0">
        <div data-slot="sidebar-wrapper" :style="{
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
        }" :class="cn('group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full', props.class)"
            v-bind="$attrs">
            <slot />
        </div>
    </TooltipProvider>
</template>
