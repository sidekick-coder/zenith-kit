<script setup lang="ts">
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '#client/components/ui/alert-dialog'
import ZButton from '#client/components/ZButton.vue'
import type { PropType } from 'vue';
import ClientOnly from './ClientOnly.vue';

const props = defineProps({
    title: {
        type: String,
        default: () => $t('Are you sure?')
    },
    description: {
        type: String,
        default: () => $t('This action cannot be undone.')
    },
    handler: {
        type: Function as PropType<null | (() => void | Promise<void>)>,
        default: null,
    }
})

const emit = defineEmits<{
    confirm: []
}>()

const open = defineModel<boolean>('open', {
    type: Boolean,
    default: false,
})

const loading = defineModel<boolean>('loading', {
    type: Boolean,
    default: false,
})

async function execute() {
    loading.value = true

    const [error] = await $try(() => props.handler!())

    if (error) {
        console.error(error)
    }

    loading.value = false

}

async function onConfirm() {
    if (props.handler) {
        await execute()
    }

    if (!props.handler) {
        emit('confirm')
    }

    open.value = false
}

</script>

<template>
    <ClientOnly>

        <template #fallback>
            <slot />
        </template>

        <AlertDialog v-model:open="open">
            <AlertDialogTrigger>
                <slot />
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{{ title }}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {{ description }}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{{ $t('Cancel') }}</AlertDialogCancel>
                    <ZButton :loading="loading" @click="onConfirm">
                        {{ $t('Confirm') }}
                    </ZButton>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </ClientOnly>
</template>
