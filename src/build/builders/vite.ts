import { build, createLogger, UserConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import dts from 'vite-plugin-dts'


interface Config extends UserConfig {
    entry: string
    root?: string
    name?: string
    include?: string[]
    outDir: string
    tsconfig?: string
    externals?: string[]
    aliases?: Record<string, string>
}

const logger = createLogger()

export async function viteRaw(config: UserConfig) {
    return build(config)
}

export async function vite(config: Config) {
    const include = []

    if (config.include) {
        config.include.map(folder => `${folder}/**/*.ts`).forEach(pattern => include.push(pattern))
    }

    include.unshift(config.entry)

    return build({
        root: config.root,
        customLogger: logger,
        define: { 'process.env': { NODE_ENV: 'production', } },
        plugins: [
            vue(),
            tailwindcss(),
            dts({
                tsconfigPath: config.tsconfig,
                include,
            })
        ],
        build: {
            outDir: config.outDir,
            minify: true,
            lib: {
                name: config.name,
                entry: config.entry,
                formats: ['es'],
                fileName: () => `${config.name}.mjs`,
            },
            rolldownOptions: {
                external: [
                    /^vue\//,
                    /^vue-router\//,
                    /^vee-validate\//,
                    /^@sidekick-coder\/zenith-kit(?:\/|$)/,
                ],
            },
        },
    })
}


