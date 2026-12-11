import { createLogger, defineConfig, UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'

export const logger = createLogger()

const externals = [
    'vue/server-renderer',
    '@vue/server-renderer',
    'vue',
    /^vue\//,

    'vue-router',
    /^vue-router\//,

    'vee-validate',
    /^vee-validate\//,

    '@sidekick-coder/zenith-kit/shared',
    /^@sidekick-coder\/zenith-kit\/shared\//,
    // '#shared',
    // /^#shared\//,

    // '@vueuse/core',
    // '@vueuse/router',
    // 'vee-validate',
    // '@vee-validate/valibot',
    // "@unhead/vue",
    // "vue-router",
    // "vue-sonner",
    // "vee-validate",
    // "reka-ui",
]

const plugins: UserConfig['plugins'] = [
    vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('html-template'), } } }),
]

plugins.push(dts({
    tsconfigPath: './tsconfig.client.json',
}))

plugins.push(tailwindcss())

export default defineConfig({
    customLogger: logger,
    plugins: plugins,
    build: {
        minify: process.env.NO_MINIFY ? false : true,
        rollupOptions: {
            external: externals,
        },
    },
})
