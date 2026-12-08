<script setup lang="ts">
import { inject, type HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { X } from 'lucide-vue-next'
import {
    DialogClose,
    DialogContent,
    type DialogContentEmits,
    type DialogContentProps,
    DialogPortal,
    useForwardPropsEmits,
} from 'reka-ui'
import { cn } from '#client/lib/utils'
import DialogOverlay from './DialogOverlay.vue'

interface Props extends DialogContentProps {
    class?: HTMLAttributes['class']
    hideClose?: boolean
    size?: 'default' | 'sm' | 'lg' | 'xl'
}

const to = inject<string | undefined>('dialog:to', undefined)

const props = defineProps<Props>()
const emits = defineEmits<DialogContentEmits>()

const delegatedProps = reactiveOmit(props, 'class')

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
    <DialogPortal :to="to">
        <DialogOverlay />
        <DialogContent data-slot="dialog-content" :data-size="props.size || 'default'" v-bind="forwarded" :class="cn(
            'bg-background fixed top-[50%] left-[50%] z-50 grid w-full translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200',

            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',

            'data-[size=default]:max-w-[calc(100%-2rem)]  sm:data-[size=default]:max-w-lg',
            'data-[size=sm]:max-w-[calc(100%-2rem)] sm:data-[size=sm]:max-w-md',
            'data-[size=lg]:max-w-[calc(100%-2rem)] sm:data-[size=lg]:max-w-2xl',
            'data-[size=xl]:max-w-[calc(100%-2rem)] sm:data-[size=xl]:max-w-4xl',
            props.class,
        )">
            <slot />

            <DialogClose v-if="!props.hideClose"
                class="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
                <X />
                <span class="sr-only">Close</span>
            </DialogClose>
        </DialogContent>
    </DialogPortal>
</template>
