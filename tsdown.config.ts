import { defineConfig, type UserConfig, globalLogger } from 'tsdown'
import { generateIndexFile } from './src/server/utils/generateIndexFile.ts'

const configs = [] as UserConfig[]

const sharedFolders = [
    'src/shared/services',
    'src/shared/utils',
    'src/shared/schemas',
    'src/shared/exceptions',
    'src/shared/facades',
    'src/shared/mixins',
    'src/shared/entities',
    'src/shared/loaders',
]

configs.push({
    entry: [
        'src/shared/index.ts',
        '!src/shared/**/*.test.ts',
        ...sharedFolders.map(folder => `${folder}/*`),
    ],
    outDir: 'dist/shared',
    tsconfig: 'tsconfig.shared.json',
    dts: true,
    minify: true,
    sourcemap: 'inline',
    treeshake: true,
    // deps: {
    //     neverBundle: [
    //         'valibot',
    //         'lodash-es'
    //     ]
    // },
    hooks(hooks) {
        hooks.hook('build:before', async () => {
            generateIndexFile({
                folders: sharedFolders,
                filename: 'src/shared/index.ts'
            })

            globalLogger.info('Generated index.ts for shared')
        })
    }
})

const serverFolders = [
    'src/server/services',
    'src/server/repositories',
    'src/server/gateways',
    'src/server/mixins',
    'src/server/facades',
    'src/server/contracts',
    'src/server/loaders',
    'src/server/entities',
    'src/server/queries',
    'src/server/relations',
    'src/server/middlewares',
    'src/server/utils',
]

configs.push({
    entry: [
        'src/server/index.ts',
        '!src/server/**/*.test.ts',
        'src/server/commands/*',
        ...serverFolders.map(folder => `${folder}/*`),
    ],
    outDir: 'dist/server',
    dts: true,
    minify: true,
    treeshake: true,
    sourcemap: 'inline',
    tsconfig: 'tsconfig.server.json',
    deps: {
        neverBundle: [
            // 'valibot',
            // 'lodash-es',
            'express',
            'kysely',
            'chalk',
            'commander',
            '@unhead/vue',
            'vite',
            'tsdown',
            '@vitejs/plugin-vue',
            '@tailwindcss/vite',
            '@aws-sdk/client-s3',
            '@sidekick-coder/zenith-kit/shared',
        ]
    },
    hooks(hooks) {
        hooks.hook('build:before', async () => {
            generateIndexFile({
                folders: serverFolders,
                filename: 'src/server/index.ts'
            })

            globalLogger.info('Generated index.ts for server')
        })
    }
})

// test folder
const testFolders = [
    'src/test/services',
]
configs.push({
    entry: [
        'src/test/index.ts',
        '!src/test/**/*.test.ts',
        ...testFolders.map(folder => `${folder}/*`),
    ],
    outDir: 'dist/test',
    dts: true,
    minify: true,
    treeshake: true,
    sourcemap: 'inline',
    tsconfig: 'tsconfig.server.json',
    deps: {
        neverBundle: [
            /^@sidekick-coder\/zenith-kit\/(server|shared)(\/.*)?$/,
            'express',
            'kysely',
            'chalk',
            'commander',
        ]
    },
    hooks(hooks) {
        hooks.hook('build:before', async () => {
            generateIndexFile({
                folders: testFolders,
                filename: 'src/test/index.ts'
            })

            globalLogger.info('Generated index.ts for test')
        })
    }
})

export default defineConfig(configs)
