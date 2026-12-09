#!/usr/bin/env node
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import cp from 'node:child_process'

import { EnvService } from '@sidekick-coder/zenith-kit/server'
import { BaseException } from '@sidekick-coder/zenith-kit/shared'

const cwd = process.cwd()

EnvService.config({
    path: path.join(cwd, '.env'),
    quiet: true
})


let ZENITH_VERSION = 'v0.5.0'
let ZENITH_BASE_PATH = process.env.ZENITH_BASE_PATH
let ZENITH_KIT_DEBUG = process.env.ZENITH_KIT_DEBUG == 'true'

const cacheDir = path.resolve(os.homedir(), '.zenith-kit', 'core', `${ZENITH_VERSION}`)

function log(message) {
    if (ZENITH_KIT_DEBUG) {
        console.log(message)
    }
}

if (!ZENITH_BASE_PATH && !fs.existsSync(cacheDir)) {

    const stdio = ZENITH_KIT_DEBUG ? 'inherit' : 'ignore'
    const env = { ...process.env, NODE_ENV: 'development' }

    fs.mkdirSync(path.dirname(cacheDir), { recursive: true })

    log(`[kit] downloading core package v${ZENITH_VERSION} in ${cacheDir}...`)
    cp.execSync(`git clone --depth 1 --branch ${ZENITH_VERSION} https://github.com/sidekick-coder/zenith.git ${cacheDir}`, { stdio })

    log(`[kit] installing core dependencies...`)
    cp.execSync(`cd ${cacheDir} && npm install`, { stdio, env })

    log(`[kit] building core...`)
    cp.execSync(`cd ${cacheDir} && npm run build`, { stdio, env })

    log(`[kit] core package ready, subsequent runs will be faster!`)
}

if (!ZENITH_BASE_PATH && fs.existsSync(cacheDir)) {
    log(`[kit] using cached zenith ${ZENITH_VERSION} from ${cacheDir}...`)
    ZENITH_BASE_PATH = cacheDir
}

if (!ZENITH_BASE_PATH) {
    throw new BaseException('An eror happened while trying to set the ZENITH_BASE_PATH environment variable. Please set it manually and try again.')
}

const plugins = [cwd]
const dataPath = process.env.ZENITH_DATA_PATH || path.join(cwd, 'data')


if (process.env.ZENITH_PLUGIN) {
    const extraPlugins = process.env.ZENITH_PLUGIN.split(':')

    plugins.push(...extraPlugins)
}

const watchEntries = []

if (process.env.ZENITH_SERVER_WATCH) {
    const watchDirs = process.env.ZENITH_SERVER_WATCH.split(':')

    watchDirs
        .map(dir => dir.trim())
        .filter(dir => dir.length > 0)
        .forEach(dir => watchEntries.push(path.resolve(cwd, dir)))
}

async function main() {
    const filename = path.join(ZENITH_BASE_PATH, 'bin', 'server.js')

    const args = process.argv.slice(2)

    args.unshift(filename)

    // source map 
    args.push('--enable-source-maps')

    const node = cp.spawn(process.execPath, args, {
        stdio: 'inherit',
        env: {
            ...process.env,
            ZENITH_BASE_PATH,
            ZENITH_DATA_PATH: dataPath,
            ZENITH_PLUGIN: plugins.join(':'),
            ZENITH_KIT_PLUGIN_DIR: cwd,
            ZENITH_SERVER_WATCH: watchEntries.join(':')
        }
    })

    process.on('SIGINT', () => node.kill())
    process.on('SIGTERM', () => node.kill())
    process.on('exit', () => node.kill())
}

main().catch(err => {
    console.error(err)
    process.exit(1)
})


