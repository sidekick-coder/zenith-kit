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
    vue(),
]

plugins.push(dts({
    tsconfigPath: './tsconfig.client.json',
    // staticImport: true,
}))


// plugins.push(prefixer({
//     prefix: 'zkit',
//     include: ['**/*.vue', '**/*.ts', "**/*.css"],
//     classes: {
//         ignore: [".dark"]
//     }
// }))

plugins.push(tailwindcss())

export default defineConfig({
    customLogger: logger,
    plugins: plugins,
    resolve: {
        alias: [
            {
                // find: /^#shared\/(.*)$/,
                // replacement: '@sidekick-coder/zenith-kit/shared/$1',
                find: /^#shared\/(.*)\.ts$/,
                replacement: '@sidekick-coder/zenith-kit/shared/$1',
            }
        ]
    },
    build: {
        minify: process.env.NO_MINIFY ? false : true,
        rollupOptions: {
            external: externals,
        },
    },
})
