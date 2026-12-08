<script setup lang="ts">
import Label from './ui/label/Label.vue'
import { Input } from '#client/components/ui/input'
import ZBtn from './ZBtn.vue';
import ZIcon from './ZIcon.vue';
import { cn } from '#client/lib/utils.ts';

defineProps({
    id: {
        type: String,
        default: '',
    },
    variant: {
        type: String,
        default: 'default',
    },
    type: {
        type: String,
        default: 'text',
    },
    size: {
        type: String,
        default: 'default',
    },
    label: {
        type: String,
        default: null,
    },
    hint: {
        type: String,
        default: '',
    },
    placeholder: {
        type: String,
        default: null,
    },
    disabled: {
        type: Boolean,
        default: false,
    },
    readonly: {
        type: Boolean,
        default: false,
    },
    clearable: {
        type: Boolean,
        default: false,
    },
    autocomplete: {
        type: String,
        default: 'off',
    },
    autofocus: {
        type: Boolean,
        default: false,
    },
    lazy: {
        type: Boolean,
        default: false,
    },
    labelClass: {
        type: String,
        default: 'min-w-[132px]',
    },
    inputClass: {
        type: String,
        default: '',
    },
})

const [model, modifiers] = defineModel<string | number | null>({
    default: '',
})
</script>
<template>
    <div :data-size="size" class="group/field">
        <Label
            v-if="label && variant !== 'horizontal'"
            class="mb-4"
            :class="labelClass"
        >
            {{ label }}
        </Label>
        <div class="flex relative">
            <Label
                v-if="label && variant === 'horizontal'"
                class="h-10 flex items-center border px-2 rounded-l bg-secondary text-xs"
                :class="labelClass"
            >
                {{ label }}
            </Label>
            
            <slot name="prepend" />

            <Input
                :id
                :model-value="model"
                :type
                :placeholder
                :disabled
                :autocomplete
                :readonly
                :autofocus
                :class="cn(
                    label && variant === 'horizontal' ? 'rounded-l-none flex-1' : '', inputClass,
                    'group-data-[size=default]/field:h-10',
                    'group-data-[size=sm]/field:h-9 group-data-[size=sm]/field:text-sm',
                    'read-only:bg-muted read-only:text-muted-foreground'
                )"
                @update:model-value="!modifiers.lazy && (model = $event)"
                @change="modifiers.lazy && (model = $event.target.value)"
            />

            <button
                v-if="clearable && model"
                class="absolute right-2 top-1/2 -translate-y-1/2"
                @click="model = ''"
             >

                <Z-icon name="x" />
            </button>

            <slot name="append" />
        </div>
        <p
            v-if="hint"
            class="text-sm text-muted-foreground"
        >
            {{ hint }}
        </p>
    </div>
</template>
