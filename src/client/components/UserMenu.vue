<script setup lang="ts">
import { computed } from 'vue'
import auth from '#client/facades/auth.ts'

import $fetch from '#client/facades/fetcher.ts'
import {
    Avatar,
    AvatarFallback,
} from '#client/components/ui/avatar/index.ts'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '#client/components/ui/dropdown-menu/index.ts'
import {
    SidebarMenu,
    SidebarMenuItem,
    useSidebar,
} from '#client/components/ui/sidebar/index.ts'
import Icon from '#client/components/Icon.vue'
import toast from '#client/facades/toast.ts'
import { useDarkMode } from '#client/components.ts'

interface Link {
    label: string
    to: string
    icon?: string
}

defineProps({
    links: {
        type: Array as () => Link[],
        default: () => [],
    },
})

const { isMobile } = useSidebar()

const userName = computed(() => auth.user?.name || $t('User'))
const userEmail = computed(() => auth.user?.email || '')
const userInitials = computed(() => auth.user?.initials || 'U')

const darkMode = useDarkMode()

async function handleLogout() {
    const [error] = await $fetch.try('/auth/logout', { method: 'POST' })

    if (error) {
        return
    }

    toast.error($t('You have been logged out.'))

    window.location.href = '/'
}
</script>

<template>
    <SidebarMenu>
        <SidebarMenuItem>
            <DropdownMenu>
                <DropdownMenuTrigger as-child>
                    <div>
                        <slot name="trigger">
                            <div
                                class="data-[state=open]:bg-muted cursor-pointer rounded-lg hover:bg-muted/50 flex px-4 py-2 items-center gap-4"
                            >
                                <Avatar
                                    class="h-8 w-8 rounded-lg data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
                                    <AvatarFallback class="rounded-lg">
                                        {{ userInitials }}
                                    </AvatarFallback>
                                </Avatar>

                                <div class="grid flex-1 text-left text-sm leading-tight">
                                    <span class="truncate font-medium">{{ userName }}</span>
                                    <span class="truncate text-xs">{{ userEmail }}</span>
                                </div>
                                <Icon name="ChevronsUpDown" class="ml-auto size-4" />
                            </div>
                        </slot>
                    </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent class="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                    :side="isMobile ? 'bottom' : 'right'" align="start" :side-offset="4">
                    <DropdownMenuLabel class="p-0 font-normal">
                        <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                            <Avatar class="h-8 w-8 rounded-lg">
                                <AvatarFallback class="rounded-lg">
                                    {{ userInitials }}
                                </AvatarFallback>
                            </Avatar>
                            <div class="grid flex-1 text-left text-sm leading-tight">
                                <span class="truncate font-medium">{{ userName }}</span>
                                <span class="truncate text-xs">{{ userEmail }}</span>
                            </div>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                        <DropdownMenuItem @click="darkMode = !darkMode">
                            <Icon v-if="darkMode" name="Sun" />
                            <Icon v-else name="Moon" />
                            <span v-if="darkMode">{{ $t('Light mode') }}</span>
                            <span v-else>{{ $t('Dark mode') }}</span>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup v-for="link in links" :key="link.to">
                        <DropdownMenuItem as-child>
                            <RouterLink :to="link.to">
                                <Icon v-if="link.icon" :name="link.icon" />
                                {{ $t(link.label) }}
                            </RouterLink>
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem @click="handleLogout" v-if="auth.user">
                        <Icon name="LogOut" class="rotate-180" />
                        {{ $t('Logout') }}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </SidebarMenuItem>
    </SidebarMenu>

</template>
